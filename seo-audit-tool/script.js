// Strict mode + DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  // ---- Tab switching ----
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

  // ---- showResults: renders the SEO audit dashboard from a data object ----
  // Accepts either the API response shape or a client-side parsed shape.
  function showResults(data) {
    const resultsDiv = document.getElementById('results');
    const loader = document.getElementById('loader');

    // Build health score from checks
    let score = 0;
    data.checks.forEach(c => { if (c.status === 'pass') score++; });
    const healthScore = Math.min(100, Math.max(0, Math.round((score / data.checks.length) * 100)));

    // Critical issues list
    const criticalList = document.createElement('ul');
    criticalList.style.marginTop = '1rem';
    data.critical.forEach(c => {
      const li = document.createElement('li');
      li.style.marginBottom = '0.5rem';
      li.style.padding = '0.5rem';
      li.style.background = '#fef3c7';
      li.style.borderRadius = '6px';
      li.style.color = '#92400e';
      li.innerHTML = `<strong>${c.label}:</strong> ${c.detail || c.fix || ''}`;
      criticalList.appendChild(li);
    });

    // Check-by-check table
    const checksDiv = document.createElement('div');
    checksDiv.style.marginTop = '1rem';
    checksDiv.innerHTML = data.checks.map(c => {
      const statusColor = c.status === 'pass' ? 'green' : c.status === 'warn' ? 'orange' : 'red';
      return `<li style="margin-bottom: 0.5rem;">
                <strong>${c.label}:</strong> <span style="color:${statusColor}">${c.status}: ${c.value}</span>
                ${c.suggestion ? `<br><small style="color:#64748b;font-size:0.8rem">${c.suggestion}</small>` : ''}
              </li>`;
    }).join('');

    // Broken links subsection
    const brokenSection = document.createElement('div');
    brokenSection.style.marginTop = '1rem';
    brokenSection.innerHTML = data.brokenLinks && data.brokenLinks.length > 0
      ? `<p><strong>Broken internal links (sampled up to 10):</strong></p>` +
        `<ul id="broken-list">${data.brokenLinks.map(b => `<li><a href="${b.url}" target="_blank">${b.url}</a> — status: ${b.status}</li>`).join('')}</ul>`
      : '';

    // Print button
    const printBtn = document.createElement('button');
    printBtn.style.marginTop = '1rem';
    printBtn.style.padding = '0.5rem 1rem';
    printBtn.style.background = '#2e7d32';
    printBtn.style.color = '#fff';
    printBtn.style.border = 'none';
    printBtn.style.borderRadius = '6px';
    printBtn.style.cursor = 'pointer';
    printBtn.textContent = 'Print / Save as PDF';
    printBtn.onclick = () => {
      window.print();
    };

    // Assemble UI
    resultsDiv.innerHTML = `
      <h3>SEO Audit Results</h3>
      <p>Health Score: <strong>${healthScore}</strong>/100</p>
      <p>Checks Passed: <strong>${score}</strong> / ${data.checks.length}</p>
      ${criticalList.outerHTML}
      ${checksDiv.innerHTML}
      ${brokenSection.innerHTML}
    `;
    resultsDiv.appendChild(printBtn);
    resultsDiv.style.display = 'block';
    loader.style.display = 'none';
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

        // Build a checks-only subset for the HTML-rendering path,
        // but keep the full data object for showResults.
        const clientChecks = data.checks.map(c => ({
          id: c.id,
          label: c.label,
          status: c.status,
          value: c.value,
          suggestion: c.suggestion
        }));

        // Also pull brokenLinks from the API response if present
        const clientBroken = data.brokenLinks || [];

        // Show results using the shared showResults helper
        showResults({
          checks: clientChecks,
          critical: data.critical,
          brokenLinks: clientBroken,
          healthScore: data.healthScore
        });
      } catch (err) {
        // Network / fetch error — distinguish from rendering errors
        loader.style.display = 'none';
        urlStatus.textContent = 'Network error: ' + (err.message || 'failed to fetch');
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

      // Client-side regex parsing (fallback when fetch blocked)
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

      // Build a compatible data object for showResults
      const clientBroken = html.match(/<a[^>]+href="[^"]+"[^>]*>/) ? [] : []; // no network checks client-side

      showResults({
        checks,
        critical: [],
        brokenLinks: clientBroken,
        healthScore
      });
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