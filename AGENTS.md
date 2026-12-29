# niDar Tools — AI Agent & Contributor Rules

This repository (`niDarPavankumar/nidartools`) is a static HTML/CSS/JS utility site deployed on Cloudflare Pages with serverless Functions under `functions/api/`.

## Core Rules (Follow for Gemini, Claude, Codex, and Human Edits)

1. **Never commit secrets:** Do not place `GEMINI_API_KEY` or any token in code, HTML, `.py`, or tracked files. Secrets live only in Cloudflare Pages environment variables.
2. **Preserve live routes & affiliate links:** Do not remove or alter `/go/*` affiliate redirects in `_redirects` or existing blog URLs without explicit approval.
3. **API security:**
   - Keep origin checks (CORS allowlist + `Vary: Origin`) on all `functions/api/*` endpoints.
   - Always `await` inside `try/finally` timeout wrappers (`AbortController`).
   - Validate input types, sizes, redirects (SSRF protection), and never leak raw internal `err.message` to clients.
4. **Shared CSS & assets:**
   - Link `/assets/css/common.min.css` (with `data-nidar-common-css="true"`), never duplicate unminified `common.css`.
   - Prefer optimized WebP/small PNG assets (`< 200 KB`); do not use the root `logo.png` as a favicon.
5. **No more one-off root scripts:** Do not add new `fix_*.py` files to the repository root. Old scripts are archived under `scripts/legacy/` (do not run them blindly).
6. **Branch & verify before committing:**
   - Work on a dedicated feature branch (never push unverified edits directly to `main`).
   - After HTML/CSS/SEO edits, run: `python3 scripts/audit_site.py`
   - After JS/API edits, run: `node --input-type=module --check < functions/api/<file>.js`
7. **Global-ready mindset:** Keep clean URLs, canonical tags, Open Graph tags, JSON-LD schema, and `sitemap.xml` synchronized as the site prepares for a future Option B (Astro + i18n) migration.
