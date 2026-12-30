(function(){'use strict';
const presets={
 custom:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 ssc:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 upsc:{photo:[350,350,20,300],signature:[350,150,20,300],thumb:[350,350,20,300],declaration:[350,350,20,300]},
 bank:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 railway:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 neet:{photo:[200,230,10,200],signature:[140,60,4,30],thumb:[200,230,10,200],declaration:[800,600,10,200]},
 jee:{photo:[200,230,10,200],signature:[140,60,4,30],thumb:[200,230,10,200],declaration:[800,600,10,200]},
 cuet:{photo:[200,230,10,200],signature:[140,60,4,30],thumb:[200,230,10,200],declaration:[800,600,10,200]},
 ctet:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 defence:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 mpsc:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]},
 police:{photo:[200,230,20,50],signature:[140,60,10,20],thumb:[200,230,20,50],declaration:[800,600,20,100]}
};
let kind='photo', image=null, objectUrl=null, outputUrl=null, timer=0;
const $=id=>document.getElementById(id), file=$('file'), preset=$('preset'), result=$('result'), status=$('status');
function setStatus(t,error){status.textContent=t;status.classList.toggle('error',!!error)}
function applyPreset(){const a=presets[preset.value][kind];$('width').value=a[0];$('height').value=a[1];$('minKb').value=a[2];$('maxKb').value=a[3];render()}
function kb(bytes){return (bytes/1024).toFixed(1)}
function canvasBlob(canvas,q){return new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q))}
async function render(){clearTimeout(timer); if(!image)return;timer=setTimeout(async()=>{const w=Number($('width').value),h=Number($('height').value),min=Number($('minKb').value),max=Number($('maxKb').value);if(!w||!h||!min||!max||min>max){setStatus('Enter valid dimensions and a minimum size no greater than the maximum.',true);return}if(w>6000||h>6000){setStatus('Use dimensions of 6000 px or less.',true);return}
const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(image,0,0,w,h);
if(kind==='photo'&&$('stamp').checked){const strip=Math.max(26,Math.round(h*.13));ctx.fillStyle='#fff';ctx.fillRect(0,h-strip,w,strip);const font=Math.max(12,Math.round(w*.035));ctx.fillStyle='#222';ctx.font=`${font}px sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText($('nameText').value||'Name',Math.max(6,w*.025),h-strip/2-font*.28,w*.62);ctx.textAlign='right';ctx.fillText($('dateText').value||'Date',w-Math.max(6,w*.025),h-strip/2-font*.28,w*.3)}
let lo=.05,hi=.95,best=null;for(let i=0;i<10;i++){const q=(lo+hi)/2;const blob=await canvasBlob(canvas,q);if(!blob)break;best=blob;if(blob.size/1024>max)hi=q;else lo=q;if(blob.size/1024>=min&&blob.size/1024<=max)break}if(!best){setStatus('Could not create the JPEG in this browser.',true);return}if(outputUrl)URL.revokeObjectURL(outputUrl);outputUrl=URL.createObjectURL(best);$('preview').src=outputUrl;$('resultDimensions').textContent=`${w} × ${h} px`;$('resultSize').textContent=`${kb(best.size)} KB`;$('download').href=outputUrl;$('download').download=`exam-${kind}.jpg`;result.hidden=false;const size=best.size/1024;$('sizeNote').textContent=size<min?`Below ${min} KB minimum; the image content and dimensions limit further compression tuning.`:size>max?`Still above ${max} KB. Try smaller dimensions or a less detailed image.`:'Within your selected file size range.';setStatus('Preview updated. Download when it matches your application requirements.');},120)}
function useFile(f){if(!f)return;if(!/^image\/(jpeg|png|webp)$/.test(f.type)){setStatus('Choose a JPG, PNG or WebP image.',true);return}if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(f);const img=new Image();img.onload=()=>{image=img;$('filePrompt').textContent=f.name;render()};img.onerror=()=>setStatus('This image could not be opened.',true);img.src=objectUrl}
file.addEventListener('change',()=>useFile(file.files[0]));$('preset').addEventListener('change',applyPreset);document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{kind=btn.dataset.kind;document.querySelectorAll('.tab').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});$('filePrompt').textContent=image?'Image selected':`Choose or drop your ${kind==='thumb'?'thumb impression':kind}`;applyPreset()}));['width','height','minKb','maxKb','nameText','dateText'].forEach(id=>$(id).addEventListener('input',render));$('stamp').addEventListener('change',()=>{$('stampFields').hidden=!$('stamp').checked;render()});const drop=document.querySelector('.drop');['dragover','dragenter'].forEach(e=>drop.addEventListener(e,event=>{event.preventDefault();drop.style.background='#eaf6ec'}));['dragleave','drop'].forEach(e=>drop.addEventListener(e,event=>{event.preventDefault();drop.style.background=''}));drop.addEventListener('drop',event=>useFile(event.dataTransfer.files[0]));
})();
(function(){
  const p = document.getElementById('preset');
  const dp = document.body.dataset.defaultPreset;
  const dk = document.body.dataset.defaultKind;
  if (dp && p && p.querySelector(`option[value="${dp}"]`)) {
    p.value = dp;
    p.dispatchEvent(new Event('change'));
  }
  if (dk) {
    const t = document.querySelector(`.tab[data-kind="${dk}"]`);
    if (t) t.click();
  }
})();
