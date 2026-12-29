document.addEventListener('DOMContentLoaded', () => {
  // ---- Helpers ----
  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpUrl(raw) {
    try {
      const u = new URL(raw);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? u.toString() : null;
    } catch {
      return null;
    }
  }

  // ---- Tab switching ----
  const auditByUrlTab = document.getElementById('auditByUrlTab');
  const pasteHtmlTab = document.getElementById('pasteHtmlTab');
  const urlTab = document.getElementById('urlTab');
  const htmlTab = document.getElementById('htmlTab');

  if (auditByUrlTab && pasteHtmlTab) {
    auditByUrlTab.addEventListener('click', (e) => {
      e.preventDefault();
      urlTab.style.display = 'block';
      htmlTab.style.display = 'none';
      auditByUrlTab.classList.add('active');
      pasteHtmlTab.classList.remove('active');
    });
    pasteHtmlTab.addEventListener('click', (e) => {
      e.preventDefault();
      urlTab.style.display = 'none';
      htmlTab.style.display = 'block';
      pasteHtmlTab.classList.add('active');
      auditByUrlTab.classList.remove('active');
    });
  }

  const urlInput = document.getElementById('urlInput');
  const startAuditBtn = document.getElementById('startAuditBtn');
  const urlStatus = document.getElementById('urlStatus');
  const resultsDiv = document.getElementById('results');
  const loader = document.getElementById('loader');

  // ---- Render results safely (XSS-proof + fixes <title> swallowing bug) ----
  function showResults(data) {
    const checks = Array.isArray(data.checks) ? data.checks : [];
    const critical = Array.isArray(data.critical) ? data.critical : [];
    const brokenLinks = Array.isArray(data.brokenLinks) ? data.brokenLinks : [];

    const passed = checks.filter(c => c.status === 'pass').length;
    const computedScore = checks.length > 0 ? Math.round((passed / checks.length) * 100) : 0;
    const healthScore = (typeof data.healthScore === 'number' && !Number.isNaN(data.healthScore))
      ? Math.min(100, Math.max(0, Math.round(data.healthScore)))
      : computedScore;

    resultsDiv.innerHTML = '';

    const heading = document.createElement('h3');
    heading.textContent = 'SEO Audit Results';
    resultsDiv.appendChild(heading);

    const scoreP = document.createElement('p');
    scoreP.innerHTML = `Health Score: <strong>${escapeHtml(healthScore)}</strong>/100`;
    resultsDiv.appendChild(scoreP);

    const passedP = document.createElement('p');
    passedP.innerHTML = `Checks Passed: <strong>${escapeHtml(passed)}</strong> / ${escapeHtml(checks.length)}`;
    resultsDiv.appendChild(passedP);

    if (critical.length > 0) {
      const critTitle = document.createElement('h4');
      critTitle.style.marginTop = '1rem';
      critTitle.textContent = `Critical Issues (${critical.length})`;
      resultsDiv.appendChild(critTitle);

      const critList = document.createElement('ul');
      critList.style.marginTop = '0.5rem';
      critical.forEach(c => {
        const li = document.createElement('li');
        li.style.cssText = 'margin-bottom:0.5rem;padding:0.5rem;background:#fef3c7;border-radius:6px;color:#92400e;';
        const strong = document.createElement('strong');
        strong.textContent = (c.label || 'Issue') + ': ';
        li.appendChild(strong);
        li.appendChild(document.createTextNode(c.detail || c.fix || ''));
        critList.appendChild(li);
      });
      resultsDiv.appendChild(critList);
    }

    const checksUl = document.createElement('ul');
    checksUl.style.cssText = 'margin-top:1rem;padding-left:1.25rem;';
    checks.forEach(c => {
      const li = document.createElement('li');
      li.style.marginBottom = '0.65rem';

      const statusColor = c.status === 'pass' ? '#16a34a' : c.status === 'warn' ? '#d97706' : '#dc2626';

      const strong = document.createElement('strong');
      strong.textContent = (c.label || 'Check') + ': ';
      li.appendChild(strong);

      const badge = document.createElement('span');
      badge.style.color = statusColor;
      badge.style.fontWeight = '600';
      badge.textContent = `${c.status || 'info'}: ${c.value ?? ''}`;
      li.appendChild(badge);

      if (c.suggestion) {
        li.appendChild(document.createElement('br'));
        const small = document.createElement('small');
        small.style.cssText = 'color:#64748b;font-size:0.85rem;';
        small.textContent = c.suggestion;
        li.appendChild(small);
      }
      checksUl.appendChild(li);
    });
    resultsDiv.appendChild(checksUl);

    if (brokenLinks.length > 0) {
      const brokenWrap = document.createElement('div');
      brokenWrap.style.marginTop = '1rem';
      const bp = document.createElement('p');
      const bs = document.createElement('strong');
      bs.textContent = 'Broken internal links (sampled up to 10):';
      bp.appendChild(bs);
      brokenWrap.appendChild(bp);

      const ul = document.createElement('ul');
      ul.id = 'broken-list';
      brokenLinks.forEach(b => {
        const li = document.createElement('li');
        const safe = safeHttpUrl(b.url);
        if (safe) {
          const a = document.createElement('a');
          a.href = safe;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = b.url;
          li.appendChild(a);
        } else {
          li.textContent = String(b.url || '');
        }
        li.appendChild(document.createTextNode(` — status: ${b.status ?? b.error ?? 'error'}`));
        ul.appendChild(li);
      });
      brokenWrap.appendChild(ul);
      resultsDiv.appendChild(brokenWrap);
    }

    const printBtn = document.createElement('button');
    printBtn.style.cssText = 'margin-top:1rem;padding:0.5rem 1rem;background:#2e7d32;color:#fff;border:none;border-radius:6px;cursor:pointer;';
    printBtn.textContent = 'Print / Save as PDF';
    printBtn.onclick = () => window.print();
    resultsDiv.appendChild(printBtn);

    resultsDiv.style.display = 'block';
    loader.style.display = 'none';
  }

  // ---- Audit by URL ----
  if (startAuditBtn) {
    startAuditBtn.addEventListener('click', async () => {
      const target = urlInput.value.trim();
      if (!target) {
        urlStatus.textContent = 'Please enter a URL.';
        urlStatus.style.color = '#e53e3e';
        return;
      }

      urlStatus.textContent = 'Analyzing website…';
      urlStatus.style.color = '#64748b';
      loader.style.display = 'block';
      resultsDiv.style.display = 'none';

      let resp;
      try {
        resp = await fetch('/api/seo-audit?url=' + encodeURIComponent(target), {
          headers: { 'Accept': 'application/json' }
        });
      } catch (err) {
        loader.style.display = 'none';
        urlStatus.textContent = 'Network error: ' + (err.message || 'failed to reach server');
        urlStatus.style.color = '#e53e3e';
        return;
      }

      let data = null;
      const rawText = await resp.text();
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }

      loader.style.display = 'none';

      if (!resp.ok || !data) {
        urlStatus.textContent = (data && data.error)
          ? data.error
          : `Server error (HTTP ${resp.status}). Please try again.`;
        urlStatus.style.color = '#e53e3e';
        return;
      }

      if (data.error) {
        urlStatus.textContent = data.error;
        urlStatus.style.color = '#e53e3e';
        return;
      }

      if (!Array.isArray(data.checks)) {
        urlStatus.textContent = 'Unexpected response from audit API.';
        urlStatus.style.color = '#e53e3e';
        return;
      }

      urlStatus.textContent = 'Audit complete!';
      urlStatus.style.color = '#16a34a';
      showResults(data);
    });
  }

  // ---- Audit by HTML ----
  const htmlInput = document.getElementById('htmlInput');
  const runHtmlAuditBtn = document.getElementById('runHtmlAuditBtn');
  const htmlStatus = document.getElementById('htmlStatus');

  if (runHtmlAuditBtn) {
    runHtmlAuditBtn.addEventListener('click', () => {
      const html = htmlInput.value.trim();
      if (!html) {
        htmlStatus.textContent = 'Please paste HTML.';
        htmlStatus.style.color = '#e53e3e';
        return;
      }
      htmlStatus.textContent = 'Parsing…';
      htmlStatus.style.color = '#64748b';
      loader.style.display = 'block';
      resultsDiv.style.display = 'none';

      const checks = [];

      const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : null;
      if (title && title.length >= 10 && title.length <= 60) {
        checks.push({ id: 'title', label: 'Page Title (<title>)', status: 'pass', value: title, suggestion: 'Title length is within 10-60 chars.' });
      } else if (title) {
        checks.push({ id: 'title', label: 'Page Title (<title>)', status: 'warn', value: title, suggestion: `Length ${title.length} chars; aim for 10-60 chars.` });
      } else {
        checks.push({ id: 'title', label: 'Page Title (<title>)', status: 'fail', value: 'Missing', suggestion: 'Add a <title> tag (10-60 chars).' });
      }

      let metaDesc = null;
      const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
      for (const tag of metaTags) {
        if (/\bname\s*=\s*["']description["']/i.test(tag)) {
          const cm = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
          if (cm) { metaDesc = cm[1]; break; }
        }
      }
      if (metaDesc) {
        const dlen = metaDesc.length;
        if (dlen >= 50 && dlen <= 160) {
          checks.push({ id: 'description', label: 'Meta Description', status: 'pass', value: metaDesc, suggestion: 'Meta description length is within 50-160 chars.' });
        } else {
          checks.push({ id: 'description', label: 'Meta Description', status: 'warn', value: metaDesc, suggestion: `Length ${dlen} chars; aim for 50-160 chars.` });
        }
      } else {
        checks.push({ id: 'description', label: 'Meta Description', status: 'fail', value: 'Missing', suggestion: 'Add a meta description.' });
      }

      const canonMatch = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
      const canonical = canonMatch ? /href=["']([^"']+)["']/i.exec(canonMatch[0])?.[1] : null;
      checks.push({ id: 'canonical', label: 'Canonical URL', status: canonical ? 'pass' : 'fail', value: canonical || 'Missing', suggestion: canonical ? 'Canonical tag is set.' : 'Add <link rel="canonical">.' });

      const hasViewport = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(html);
      checks.push({ id: 'viewport', label: 'Viewport', status: hasViewport ? 'pass' : 'fail', value: hasViewport ? 'Present' : 'Missing', suggestion: hasViewport ? 'Viewport tag is set.' : 'Add <meta name="viewport">.' });

      const h1s = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || [];
      if (h1s.length === 1) {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'pass', value: h1s[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), suggestion: 'One H1 heading present.' });
      } else if (h1s.length === 0) {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'fail', value: 'Missing', suggestion: 'Add exactly one H1 heading.' });
      } else {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'warn', value: `${h1s.length} headings`, suggestion: 'Use exactly one H1 heading.' });
      }

      const passed = checks.filter(c => c.status === 'pass').length;
      const healthScore = Math.round((passed / checks.length) * 100);

      htmlStatus.textContent = 'HTML audit complete!';
      htmlStatus.style.color = '#16a34a';
      showResults({ checks, critical: [], brokenLinks: [], healthScore });
    });
  }

  // ---- Initial state ----
  if (urlStatus) urlStatus.textContent = 'Enter a URL above to begin.';
  if (resultsDiv) resultsDiv.style.display = 'none';
  if (loader) loader.style.display = 'none';
});
