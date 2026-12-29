# niDar Tools

A suite of fast, mobile-friendly online utility tools for images, PDFs, calculators, text, developer workflows, and career preparation — developed and maintained by **niDar Marketing And Services** (Govt. of India MSME Registered).

- **Website:** https://nidartools.com
- **Official Email:** nidarmarketingandservices@gmail.com

## Highlights
- **31+ Active Tools** across 6 category hubs: Image Tools, PDF & Document, Calculators, Text Tools, Developer Utilities, and AI & Career Tools.
- **Privacy First:** Image, PDF, calculator, text, and developer tools run directly in the browser without uploading files. Server-assisted tools (**ATS Resume Checker** via `/api/analyze` and **SEO Audit Tool** via `/api/seo-audit`) process only the submitted request data over HTTPS.
- **Fast & Global:** Hosted on Cloudflare Pages with optimized assets, clean URLs, and security headers.

## Maintenance & Quality Checks
Legacy one-off scripts are archived in `scripts/legacy/`. Use the unified scripts below instead:

    # Audit site health, SEO tags, sitemap sync, CSS loading, and large assets
    python3 scripts/audit_site.py

    # Sync missing canonical, Open Graph, Twitter Card, JSON-LD, sitemap.xml, llms.txt, and robots.txt
    python3 scripts/sync_site.py

    # Syntax-check Cloudflare Pages API functions
    node --input-type=module --check < functions/api/analyze.js
    node --input-type=module --check < functions/api/seo-audit.js

See `AGENTS.md` for repository and AI-agent coding rules.
