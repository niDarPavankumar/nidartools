/**
 * niDar Tools — PRO Background Remover Studio Engine
 * Runs 100% in the browser using MediaPipe SelfieSegmentation.
 * Features:
 * - Instant live re-composition (no re-running AI when changing BG/effects)
 * - Transparent, Solid colors, Custom color picker, 6 Gradients, Portrait Bokeh, Custom BG photo
 * - Edge Feather, Soft Drop Shadow, Sticker/White Outline
 * - Interactive Before / After comparison slider (mouse + touch)
 * - Manual Erase / Restore touch-up brush with Undo & Reset Mask
 * - Smart Aspect Ratio presets (Original, 1:1, 4:5, 16:9, Passport 35x45)
 * - Export as PNG, WebP, or JPG with live dimensions & file size preview
 */
(function () {
  "use strict";

  var MAX_DIM = 1800;
  var MAX_FILE_BYTES = 15 * 1024 * 1024;
  var MAX_UNDO = 10;

  /* Elements */
  var imageInput = document.getElementById("imageInput");
  var bgImageInput = document.getElementById("bgImageInput");
  var selectImageBtn = document.getElementById("selectImageBtn");
  var uploadZone = document.getElementById("uploadZone");
  var uploadSection = document.getElementById("uploadSection");
  var studioSection = document.getElementById("studioSection");
  var progressCard = document.getElementById("progressCard");
  var progressBar = document.getElementById("progressBar");
  var progressPercent = document.getElementById("progressPercent");
  var progressMessage = document.getElementById("progressMessage");

  var stageEl = document.getElementById("brStage");
  var resultCanvas = document.getElementById("resultCanvas");
  var compareClip = document.getElementById("compareClip");
  var compareBefore = document.getElementById("compareBefore");
  var compareHandle = document.getElementById("compareHandle");
  var lblBefore = document.getElementById("lblBefore");
  var lblAfter = document.getElementById("lblAfter");
  var metaDims = document.getElementById("metaDims");
  var metaSize = document.getElementById("metaSize");
  var metaStatus = document.getElementById("metaStatus");

  var removeBgBtn = document.getElementById("removeBgBtn");
  var downloadBtn = document.getElementById("downloadBtn");
  var changePhotoBtn = document.getElementById("changePhotoBtn");
  var resetAllBtn = document.getElementById("resetAllBtn");

  var viewResultBtn = document.getElementById("viewResultBtn");
  var viewCompareBtn = document.getElementById("viewCompareBtn");
  var viewBrushBtn = document.getElementById("viewBrushBtn");

  var brushBar = document.getElementById("brushBar");
  var brushEraseBtn = document.getElementById("brushEraseBtn");
  var brushRestoreBtn = document.getElementById("brushRestoreBtn");
  var brushSizeInput = document.getElementById("brushSizeInput");
  var brushSizeVal = document.getElementById("brushSizeVal");
  var undoBrushBtn = document.getElementById("undoBrushBtn");
  var resetMaskBtn = document.getElementById("resetMaskBtn");

  var customColorPicker = document.getElementById("customColorPicker");
  var uploadBgBtn = document.getElementById("uploadBgBtn");
  var blurRow = document.getElementById("blurRow");
  var bgBlurInput = document.getElementById("bgBlurInput");
  var bgBlurVal = document.getElementById("bgBlurVal");
  var featherInput = document.getElementById("featherInput");
  var featherVal = document.getElementById("featherVal");
  var shadowInput = document.getElementById("shadowInput");
  var shadowVal = document.getElementById("shadowVal");
  var outlineInput = document.getElementById("outlineInput");
  var outlineVal = document.getElementById("outlineVal");
  var formatSelect = document.getElementById("outputFormat");
  var qualitySelect = document.getElementById("outputQuality");

  /* State */
  var segmenterInstance = null;
  var originalFile = null;
  var originalImage = null;
  var originalDataUrl = "";
  var customBgImage = null;
  var workW = 0;
  var workH = 0;

  var maskReady = false;
  var baseMaskCanvas = null; // raw AI mask
  var editMaskCanvas = null; // editable mask (after brush)
  var undoStack = [];
  var fgCanvas = null; // cutout subject canvas

  var state = {
    view: "result", // result | compare | brush
    brushMode: "erase", // erase | restore
    brushSize: 28,
    bgType: "transparent", // transparent | solid | gradient | blur | image
    bgColor: "#ffffff",
    bgGrad: "ocean",
    bgBlur: 12,
    feather: 1.5,
    shadow: 0,
    outline: 0,
    ratio: "original",
    comparePos: 50
  };

  var GRADIENTS = {
    ocean: ["#0f766e", "#0284c7"],
    sunset: ["#f97316", "#e11d48"],
    slate: ["#0f172a", "#334155"],
    mint: ["#14b8a6", "#bae6fd"],
    gold: ["#f59e0b", "#fef3c7"],
    rose: ["#fb7185", "#fae8ff"]
  };

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function setProgress(pct, msg) {
    if (progressBar) progressBar.style.width = pct + "%";
    if (progressPercent) progressPercent.textContent = pct + "%";
    if (progressMessage) progressMessage.textContent = msg;
  }

  function getScaled(w, h, maxDim) {
    if (w <= maxDim && h <= maxDim) return { w: w, h: h };
    var scale = maxDim / Math.max(w, h);
    return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
  }

  /* Load MediaPipe lazily */
  function getSegmenter() {
    if (segmenterInstance) return segmenterInstance;
    if (typeof SelfieSegmentation === "undefined") {
      throw new Error("AI model failed to load. Please check internet connection and retry.");
    }
    segmenterInstance = new SelfieSegmentation({
      locateFile: function (file) {
        return "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/" + file;
      }
    });
    segmenterInstance.setOptions({ modelSelection: 1 });
    return segmenterInstance;
  }

  function runSegmentation(img) {
    return new Promise(function (resolve, reject) {
      try {
        var seg = getSegmenter();
        seg.onResults(function (res) {
          resolve(res.segmentationMask);
        });
        seg.send({ image: img }).catch(reject);
      } catch (err) {
        reject(err);
      }
    });
  }

  /* Load uploaded photo */
  function handleFile(file) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) {
      alert("Please select a valid JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      alert("Please choose an image smaller than 15 MB.");
      return;
    }
    originalFile = file;
    var reader = new FileReader();
    reader.onload = function (ev) {
      originalDataUrl = ev.target.result;
      var img = new Image();
      img.onload = function () {
        originalImage = img;
        var scaled = getScaled(img.naturalWidth, img.naturalHeight, MAX_DIM);
        workW = scaled.w;
        workH = scaled.h;
        maskReady = false;
        undoStack = [];
        baseMaskCanvas = null;
        editMaskCanvas = null;
        fgCanvas = null;

        uploadSection.hidden = true;
        studioSection.hidden = false;
        compareBefore.src = originalDataUrl;
        metaDims.textContent = workW + " × " + workH + " px";
        metaSize.textContent = formatBytes(file.size);
        metaStatus.textContent = "Ready — click Remove Background";

        setView("result");
        renderOriginalPreview();
        studioSection.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      img.onerror = function () {
        alert("Unable to read this image file.");
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  }

  function renderOriginalPreview() {
    resultCanvas.width = workW;
    resultCanvas.height = workH;
    var ctx = resultCanvas.getContext("2d");
    ctx.clearRect(0, 0, workW, workH);
    ctx.drawImage(originalImage, 0, 0, workW, workH);
  }

  /* Run AI Background Removal */
  async function processAI() {
    if (!originalImage) {
      imageInput.click();
      return;
    }
    progressCard.hidden = false;
    removeBgBtn.disabled = true;
    setProgress(10, "Preparing image...");

    try {
      await new Promise(function (r) { setTimeout(r, 80); });
      setProgress(35, "Loading AI cutout model...");
      var mask = await runSegmentation(originalImage);
      setProgress(75, "Refining subject edges...");

      baseMaskCanvas = document.createElement("canvas");
      baseMaskCanvas.width = workW;
      baseMaskCanvas.height = workH;
      baseMaskCanvas.getContext("2d").drawImage(mask, 0, 0, workW, workH);

      editMaskCanvas = document.createElement("canvas");
      editMaskCanvas.width = workW;
      editMaskCanvas.height = workH;
      editMaskCanvas.getContext("2d").drawImage(baseMaskCanvas, 0, 0);

      fgCanvas = document.createElement("canvas");
      fgCanvas.width = workW;
      fgCanvas.height = workH;

      undoStack = [];
      maskReady = true;
      updateUndoBtn();
      renderComposite();
      setProgress(100, "Done! Customize background, edges, or touch up.");
      metaStatus.textContent = "Cutout ready ✓";
      setView("compare");
    } catch (err) {
      console.error(err);
      alert(err.message || "Background removal failed. Please try again.");
      metaStatus.textContent = "Failed — try again";
    } finally {
      removeBgBtn.disabled = false;
      setTimeout(function () { progressCard.hidden = true; }, 900);
    }
  }

  /* Build foreground cutout canvas from editable mask + feather */
  function rebuildForeground() {
    if (!maskReady || !fgCanvas) return;
    var ctx = fgCanvas.getContext("2d");
    ctx.clearRect(0, 0, workW, workH);
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.drawImage(originalImage, 0, 0, workW, workH);

    ctx.globalCompositeOperation = "destination-in";
    ctx.filter = state.feather > 0 ? "blur(" + state.feather + "px)" : "none";
    ctx.drawImage(editMaskCanvas, 0, 0, workW, workH);
    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-over";
  }

  function getOutputDimensions() {
    if (state.ratio === "1:1") {
      var s = Math.max(workW, workH);
      return { w: s, h: s };
    }
    if (state.ratio === "4:5") {
      var w45 = Math.max(workW, Math.round(workH * 0.8));
      return { w: w45, h: Math.round(w45 * 1.25) };
    }
    if (state.ratio === "16:9") {
      var h169 = Math.max(workH, Math.round(workW * 9 / 16));
      return { w: Math.round(h169 * 16 / 9), h: h169 };
    }
    if (state.ratio === "passport") {
      var hp = Math.max(workH, Math.round(workW * 45 / 35));
      return { w: Math.round(hp * 35 / 45), h: hp };
    }
    return { w: workW, h: workH };
  }

  var sizeTimer = null;

  function renderComposite() {
    if (!originalImage) return;
    if (!maskReady) {
      renderOriginalPreview();
      return;
    }

    rebuildForeground();
    var out = getOutputDimensions();
    resultCanvas.width = out.w;
    resultCanvas.height = out.h;
    var ctx = resultCanvas.getContext("2d");
    ctx.clearRect(0, 0, out.w, out.h);

    var isJpg = formatSelect.value === "jpeg";
    var bgType = (isJpg && state.bgType === "transparent") ? "solid" : state.bgType;
    var solidColor = (isJpg && state.bgType === "transparent") ? "#ffffff" : state.bgColor;

    /* 1. Background layer */
    if (bgType === "solid") {
      ctx.fillStyle = solidColor;
      ctx.fillRect(0, 0, out.w, out.h);
    } else if (bgType === "gradient") {
      var pair = GRADIENTS[state.bgGrad] || GRADIENTS.ocean;
      var grad = ctx.createLinearGradient(0, 0, out.w, out.h);
      grad.addColorStop(0, pair[0]);
      grad.addColorStop(1, pair[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, out.w, out.h);
    } else if (bgType === "blur") {
      ctx.save();
      ctx.filter = "blur(" + state.bgBlur + "px)";
      var scaleCover = Math.max(out.w / workW, out.h / workH) * 1.08;
      var bw = workW * scaleCover;
      var bh = workH * scaleCover;
      ctx.drawImage(originalImage, (out.w - bw) / 2, (out.h - bh) / 2, bw, bh);
      ctx.restore();
    } else if (bgType === "image" && customBgImage) {
      var sc = Math.max(out.w / customBgImage.naturalWidth, out.h / customBgImage.naturalHeight);
      var iw = customBgImage.naturalWidth * sc;
      var ih = customBgImage.naturalHeight * sc;
      ctx.drawImage(customBgImage, (out.w - iw) / 2, (out.h - ih) / 2, iw, ih);
    }

    /* 2. Center subject (preserve aspect ratio, fit cleanly) */
    var fit = Math.min(out.w / workW, out.h / workH);
    var dw = workW * fit;
    var dh = workH * fit;
    var dx = (out.w - dw) / 2;
    var dy = out.h - dh; // ground portrait nicely at bottom

    /* 3. Optional Sticker / White Outline */
    if (state.outline > 0) {
      var off = document.createElement("canvas");
      off.width = out.w;
      off.height = out.h;
      var octx = off.getContext("2d");
      octx.drawImage(fgCanvas, dx, dy, dw, dh);
      octx.globalCompositeOperation = "source-in";
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, out.w, out.h);
      octx.globalCompositeOperation = "source-over";

      var r = state.outline;
      var steps = 12;
      for (var i = 0; i < steps; i++) {
        var ang = (Math.PI * 2 * i) / steps;
        ctx.drawImage(off, Math.cos(ang) * r, Math.sin(ang) * r);
      }
    }

    /* 4. Optional Drop Shadow + Foreground Subject */
    ctx.save();
    if (state.shadow > 0) {
      ctx.shadowColor = "rgba(15, 23, 42, 0.42)";
      ctx.shadowBlur = state.shadow;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.round(state.shadow * 0.25);
    }
    ctx.drawImage(fgCanvas, dx, dy, dw, dh);
    ctx.restore();

    metaDims.textContent = out.w + " × " + out.h + " px";

    /* Update Before/After layer size cleanly */
    updateCompareUI();

    /* Debounced live blob size estimate */
    if (sizeTimer) clearTimeout(sizeTimer);
    sizeTimer = setTimeout(estimateFileSize, 180);
  }

  function estimateFileSize() {
    if (!maskReady) return;
    var mime = getMime();
    var q = parseFloat(qualitySelect.value);
    resultCanvas.toBlob(function (blob) {
      if (blob) metaSize.textContent = formatBytes(blob.size);
    }, mime, q);
  }

  function getMime() {
    if (formatSelect.value === "webp") return "image/webp";
    if (formatSelect.value === "jpeg") return "image/jpeg";
    return "image/png";
  }

  function getExt() {
    if (formatSelect.value === "webp") return "webp";
    if (formatSelect.value === "jpeg") return "jpg";
    return "png";
  }

  /* View Mode Switching (Result / Before-After / Brush Touch-Up) */
  function setView(mode) {
    state.view = mode;
    [
      [viewResultBtn, "result"],
      [viewCompareBtn, "compare"],
      [viewBrushBtn, "brush"]
    ].forEach(function (pair) {
      if (pair[0]) pair[0].classList.toggle("is-active", pair[1] === mode);
    });

    var isCompare = mode === "compare" && maskReady;
    compareClip.style.display = isCompare ? "block" : "none";
    compareHandle.style.display = isCompare ? "block" : "none";
    lblBefore.style.display = isCompare ? "block" : "none";
    lblAfter.style.display = isCompare ? "block" : "none";

    var isBrush = mode === "brush" && maskReady;
    brushBar.hidden = !isBrush;
    stageEl.classList.toggle("is-brush-mode", isBrush);

    if (isCompare) updateCompareUI();
  }

  function updateCompareUI() {
    var pct = Math.max(0, Math.min(100, state.comparePos));
    compareClip.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
    compareHandle.style.left = pct + "%";
  }

  /* Compare Slider Drag */
  var draggingCompare = false;
  function moveCompareFromEvent(e) {
    var rect = resultCanvas.getBoundingClientRect();
    if (!rect.width) return;
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    state.comparePos = ((clientX - rect.left) / rect.width) * 100;
    updateCompareUI();
  }
  compareHandle.addEventListener("pointerdown", function (e) {
    if (state.view !== "compare") return;
    draggingCompare = true;
    compareHandle.setPointerCapture(e.pointerId);
    moveCompareFromEvent(e);
  });
  compareHandle.addEventListener("pointermove", function (e) {
    if (!draggingCompare) return;
    moveCompareFromEvent(e);
  });
  compareHandle.addEventListener("pointerup", function () { draggingCompare = false; });
  compareHandle.addEventListener("pointercancel", function () { draggingCompare = false; });

  /* Manual Erase / Restore Touch-Up Brush */
  var painting = false;
  function pushUndo() {
    if (!editMaskCanvas) return;
    var snap = document.createElement("canvas");
    snap.width = workW;
    snap.height = workH;
    snap.getContext("2d").drawImage(editMaskCanvas, 0, 0);
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    updateUndoBtn();
  }

  function updateUndoBtn() {
    if (undoBrushBtn) undoBrushBtn.disabled = undoStack.length === 0;
  }

  function paintAt(e) {
    if (!maskReady || !editMaskCanvas) return;
    var rect = resultCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var x = ((e.clientX - rect.left) / rect.width) * workW;
    var y = ((e.clientY - rect.top) / rect.height) * workH;
    var r = (state.brushSize / rect.width) * workW;

    var mctx = editMaskCanvas.getContext("2d");
    mctx.save();
    mctx.beginPath();
    mctx.arc(x, y, Math.max(2, r), 0, Math.PI * 2);
    if (state.brushMode === "erase") {
      mctx.globalCompositeOperation = "destination-out";
      mctx.fillStyle = "rgba(0,0,0,1)";
      mctx.fill();
    } else {
      mctx.globalCompositeOperation = "source-over";
      mctx.fillStyle = "rgba(255,255,255,1)";
      mctx.fill();
    }
    mctx.restore();
    renderComposite();
  }

  resultCanvas.addEventListener("pointerdown", function (e) {
    if (state.view !== "brush" || !maskReady) return;
    painting = true;
    pushUndo();
    resultCanvas.setPointerCapture(e.pointerId);
    paintAt(e);
  });
  resultCanvas.addEventListener("pointermove", function (e) {
    if (!painting || state.view !== "brush") return;
    paintAt(e);
  });
  resultCanvas.addEventListener("pointerup", function () { painting = false; });
  resultCanvas.addEventListener("pointercancel", function () { painting = false; });

  /* Upload Events */
  selectImageBtn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    imageInput.click();
  });
  uploadZone.addEventListener("click", function (e) {
    if (e.target === selectImageBtn) return;
    imageInput.click();
  });
  uploadZone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      imageInput.click();
    }
  });
  imageInput.addEventListener("change", function (e) {
    if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
  });
  ["dragover", "dragenter"].forEach(function (ev) {
    uploadZone.addEventListener(ev, function (e) {
      e.preventDefault();
      uploadZone.classList.add("drag-over");
    });
  });
  uploadZone.addEventListener("dragleave", function () {
    uploadZone.classList.remove("drag-over");
  });
  uploadZone.addEventListener("drop", function (e) {
    e.preventDefault();
    uploadZone.classList.remove("drag-over");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });

  /* Controls Binding */
  removeBgBtn.addEventListener("click", processAI);
  changePhotoBtn.addEventListener("click", function () { imageInput.click(); });
  resetAllBtn.addEventListener("click", function () {
    originalFile = null;
    originalImage = null;
    customBgImage = null;
    maskReady = false;
    undoStack = [];
    imageInput.value = "";
    studioSection.hidden = true;
    uploadSection.hidden = false;
  });

  downloadBtn.addEventListener("click", function () {
    if (!originalImage) return;
    if (!maskReady) {
      alert("Click Remove Background first to generate your cutout.");
      return;
    }
    var mime = getMime();
    var q = parseFloat(qualitySelect.value);
    var ext = getExt();
    resultCanvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "nidar-bg-removed-pro." + ext;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }, mime, q);
  });

  viewResultBtn.addEventListener("click", function () { setView("result"); });
  viewCompareBtn.addEventListener("click", function () {
    if (!maskReady) return;
    setView("compare");
  });
  viewBrushBtn.addEventListener("click", function () {
    if (!maskReady) return;
    setView("brush");
  });

  brushEraseBtn.addEventListener("click", function () {
    state.brushMode = "erase";
    brushEraseBtn.classList.add("is-active");
    brushRestoreBtn.classList.remove("is-active");
  });
  brushRestoreBtn.addEventListener("click", function () {
    state.brushMode = "restore";
    brushRestoreBtn.classList.add("is-active");
    brushEraseBtn.classList.remove("is-active");
  });
  brushSizeInput.addEventListener("input", function () {
    state.brushSize = parseInt(brushSizeInput.value, 10);
    brushSizeVal.textContent = state.brushSize + " px";
  });
  undoBrushBtn.addEventListener("click", function () {
    if (!undoStack.length) return;
    var prev = undoStack.pop();
    editMaskCanvas.getContext("2d").clearRect(0, 0, workW, workH);
    editMaskCanvas.getContext("2d").drawImage(prev, 0, 0);
    updateUndoBtn();
    renderComposite();
  });
  resetMaskBtn.addEventListener("click", function () {
    if (!baseMaskCanvas) return;
    pushUndo();
    editMaskCanvas.getContext("2d").clearRect(0, 0, workW, workH);
    editMaskCanvas.getContext("2d").drawImage(baseMaskCanvas, 0, 0);
    renderComposite();
  });

  /* Background swatches */
  var allSwatches = document.querySelectorAll(".br-swatch");
  function clearActiveSwatches() {
    allSwatches.forEach(function (s) { s.classList.remove("is-active"); });
  }
  allSwatches.forEach(function (sw) {
    sw.addEventListener("click", function () {
      clearActiveSwatches();
      sw.classList.add("is-active");
      var t = sw.getAttribute("data-bg-type");
      state.bgType = t;
      if (t === "solid") state.bgColor = sw.getAttribute("data-color");
      if (t === "gradient") state.bgGrad = sw.getAttribute("data-grad");
      blurRow.style.display = t === "blur" ? "block" : "none";
      renderComposite();
    });
  });

  customColorPicker.addEventListener("input", function () {
    clearActiveSwatches();
    state.bgType = "solid";
    state.bgColor = customColorPicker.value;
    blurRow.style.display = "none";
    renderComposite();
  });

  uploadBgBtn.addEventListener("click", function () {
    bgImageInput.click();
  });
  bgImageInput.addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        customBgImage = img;
        clearActiveSwatches();
        state.bgType = "image";
        blurRow.style.display = "none";
        renderComposite();
      };
      img.src = ev.target.result;
    };
    rd.readAsDataURL(f);
  });

  /* Studio sliders */
  bgBlurInput.addEventListener("input", function () {
    state.bgBlur = parseInt(bgBlurInput.value, 10);
    bgBlurVal.textContent = state.bgBlur + " px";
    renderComposite();
  });
  featherInput.addEventListener("input", function () {
    state.feather = parseFloat(featherInput.value);
    featherVal.textContent = state.feather.toFixed(1) + " px";
    renderComposite();
  });
  shadowInput.addEventListener("input", function () {
    state.shadow = parseInt(shadowInput.value, 10);
    shadowVal.textContent = state.shadow + " px";
    renderComposite();
  });
  outlineInput.addEventListener("input", function () {
    state.outline = parseInt(outlineInput.value, 10);
    outlineVal.textContent = state.outline + " px";
    renderComposite();
  });

  /* Ratio chips */
  var ratioChips = document.querySelectorAll(".br-ratio-chip");
  ratioChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      ratioChips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      state.ratio = chip.getAttribute("data-ratio");
      renderComposite();
    });
  });

  formatSelect.addEventListener("change", renderComposite);
  qualitySelect.addEventListener("change", estimateFileSize);
})();
