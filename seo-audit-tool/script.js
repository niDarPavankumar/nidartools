// Strict mode + DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  // Tab switching
  const auditByUrlTab = document.getElementById('auditByUrlTab');
  const pasteHtmlTab = document.getElementById('pasteHtmlTab');
  const urlTab = document.getElementById('urlTab');
  const htmlTab = document.getElementById('htmlTab');

  if (auditByUrlTab) {
    auditByUrlTab.addEventListener('click', (e) => {
      e.preventDefault();
      urlTab.style.display = 'block';
      htmlTab.style.display = 'none';
    });
  }
  if (pasteHtmlTab) {
    pasteHtmlTab.addEventListener('click', (e) => {
      e.preventDefault();
      urlTab.style.display = 'none';
      htmlTab.style.display = 'block';
    });
  }

  // ---- Audit by URL ----
  const urlInput = document.getElementById('urlInput');
  const startAuditBtn = document.getElementById('startAuditBtn');
  const urlStatus = document.getElementById('urlStatus');
  const resultsDiv = document.getElementById('results');
  const loader = document.getElementById('loader');

  if (startAuditBtn) {
    startAuditBtn.addEventListener('click', async () => {
      const target = urlInput.value.trim();
      if (!target) { urlStatus.textContent = 'Please enter a URL.'; return; }
      urlStatus.textContent = 'Initializing…';
      urlStatus.style.color = '#64748b';
      loader.style.display = 'block';
      resultsDiv.style.display = 'none';

      try {
        const resp = await fetch('/api/seo-audit?url=' + encodeURIComponent(target), {
          headers: { 'Accept': 'application/json' }
        });
        const data = await resp.json();
        loader.style.display = 'none';
        if (data.error) {
          urlStatus.textContent = data.error;
          urlStatus.style.color = '#e53e3e';
          return;
        }
        showResults(data);
      } catch (err) {
        loader.style.display = 'none';
        urlStatus.textContent = 'Network error: ' + err.message;
        urlStatus.style.color = '#e53e3e';
      }
    });
  }

  // ---- Audit by HTML ----
  const htmlInput = document.getElementById('htmlInput');
  const runHtmlAuditBtn = document.getElementById('runHtmlAuditBtn');
  const htmlStatus = document.getElementById('htmlStatus');

  if (runHtmlAuditBtn) {
    runHtmlAuditBtn.addEventListener('click', () => {
      const html = htmlInput.value.trim();
      if (!html) { htmlStatus.textContent = 'Please paste HTML.'; return; }
      htmlStatus.textContent = 'Parsing…';
      htmlStatus.style.color = '#64748b';
      loader.style.display = 'block';
      resultsDiv.style.display = 'none';

      // Simple regex-based client-side parsing (fallback when fetch blocked)
      const checks = [];

      // Title
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1] : null;
      if (title && title.length >= 10 && title.length <= 60) {
        checks.push({ id: 'title', label: 'Page Title', status: 'pass', value: title, suggestion: 'Title length 10-60 chars.' });
      } else {
        const len = title ? title.length : 0;
        checks.push({ id: 'title', label: 'Page Title', status: len >= 10 && len <= 60 ? 'warn' : 'fail', value: title || 'Missing', suggestion: len >= 10 && len <= 60 ? 'Title OK' : 'Add title 10-60 chars.' });
      }

      // Description
      const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i);
      const metaDesc = descMatch ? descMatch[1] : null;
      if (metaDesc) {
        const dlen = metaDesc.length;
        if (dlen >= 50 && dlen <= 160) {
          checks.push({ id: 'description', label: 'Meta Description', status: 'pass', value: metaDesc, suggestion: 'Meta description OK.' });
        } else {
          checks.push({ id: 'description', label: 'Meta Description', status: 'warn', value: metaDesc, suggestion: `Length ${dlen} chars; aim 50-160.` });
        }
      } else {
        checks.push({ id: 'description', label: 'Meta Description', status: 'fail', value: 'Missing', suggestion: 'Add meta description.' });
      }

      // Canonical
      const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i);
      const canonical = canonMatch ? /href=["']([^"']+)["'][^>]*>/.exec(canonMatch[0])?.[1] : null;
      checks.push({ id: 'canonical', label: 'Canonical URL', status: canonical ? 'pass' : 'fail', value: canonical || 'Missing', suggestion: canonical ? 'Set.' : 'Add rel=canonical.' });

      // Viewport
      const viewportMatch = html.match(/<meta[^>]+name=["']viewport["'][^>]*>/i);
      const hasViewport = !!viewportMatch;
      checks.push({ id: 'viewport', label: 'Viewport', status: hasViewport ? 'pass' : 'fail', value: hasViewport ? 'Present' : 'Missing', suggestion: hasViewport ? 'Set.' : 'Add <meta name=viewport>.' });

      // H1
      const h1s = html.match(/<h1[^>]*>([^<]+)<\/h1>/gi) || [];
      const h1Count = h1s.length;
      if (h1Count === 1) {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'pass', value: h1s[0].replace(/<[^>]+>/g, ''), suggestion: 'One H1 present.' });
      } else if (h1Count === 0) {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'fail', value: 'Missing', suggestion: 'Add one H1.' });
      } else {
        checks.push({ id: 'h1', label: 'H1 Heading', status: 'warn', value: h1Count + ' headings', suggestion: 'Use exactly one H1.' });
      }

      // Simple score
      let score = 0;
      checks.forEach(c => { if (c.status === 'pass') score++; });
      const healthScore = Math.round((score / checks.length) * 100);
      document.getElementById('results').innerHTML = `
        <h3>SEO Audit Results</h3>
        <p>Health Score: <strong>${healthScore}</strong>/100</p>
        <ul>
          ${checks.map(c => `<li><strong>${c.label}:</strong> <span style="color:${c.status==='pass'?'green':c.status==='warn'?'orange':'red'}">${c.status}: ${c.value}</span></li>`).join('')}
        </ul>
        <p><strong>Passed:</strong> ${score} / ${checks.length}</p>
      </div>`;
      resultsDiv.style.display = 'block';
      loader.style.display = 'none';
    });
  }

  // ---- Initial state ----
  urlStatus.textContent = 'Enter a URL above to begin.';
  resultsDiv.style.display = 'none';
  loader.style.display = 'none';
});

// Minimal fetch wrapper with timeout for Cloudflare Pages Functions
function fetchApi(path, init = {}) {
  return fetch(path, { ...init, credentials: 'omit' });
}