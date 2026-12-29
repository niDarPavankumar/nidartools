const ALLOWED_ORIGINS = new Set([
  "https://nidartools.com",
  "https://www.nidartools.com",
  "http://localhost:8788",
  "http://127.0.0.1:8788"
]);
const TIMEOUT_MS = 15000;
const MAX_HTML_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 5;

function getCorsHeaders(request) {
  const origin = request.headers.get("Origin");
  const headers = {
    "Content-Type": "application/json",
    "Vary": "Origin"
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return headers;
}

function isBlockedHostname(rawHost) {
  const h = rawHost.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!h) return true;
  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal")
  ) {
    return true;
  }

  // IPv6 loopback, unspecified, private, link-local, mapped IPv4
  if (h.includes(":")) {
    if (
      h === "::" ||
      h === "::1" ||
      h.startsWith("fc") ||
      h.startsWith("fd") ||
      /^fe[89ab]/.test(h) ||
      h.startsWith("::ffff:")
    ) {
      return true;
    }
    return false;
  }

  // Block hex/octal/integer IPv4 obfuscation (e.g. 2130706433, 0x7f000001, 0177.0.0.1)
  if (/^(0x[0-9a-f]+|\d+)(\.(0x[0-9a-f]+|\d+)){0,3}$/i.test(h)) {
    const parts = h.split(".");
    if (parts.length !== 4 || parts.some(p => p.startsWith("0x") || (p.length > 1 && p.startsWith("0")))) {
      return true;
    }
    const nums = parts.map(Number);
    if (nums.some(n => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = nums;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    ) {
      return true;
    }
  }
  return false;
}

function validateTargetUrl(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    return { error: "Invalid URL format." };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return { error: "Only http:// or https:// URLs are supported." };
  }
  if (isBlockedHostname(u.hostname)) {
    return { error: "Local, private, or reserved addresses are not allowed." };
  }
  return { url: u };
}

async function fetchWithTimeout(input, opts = {}, ms = TIMEOUT_MS) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(input, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function safeFetch(rawUrl, opts = {}, ms = TIMEOUT_MS, maxRedirects = MAX_REDIRECTS) {
  let current = rawUrl;
  for (let i = 0; i <= maxRedirects; i++) {
    const check = validateTargetUrl(current);
    if (check.error) throw new Error(check.error);

    const res = await fetchWithTimeout(check.url.toString(), { ...opts, redirect: "manual" }, ms);
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return { res, finalUrl: check.url.toString() };
      current = new URL(loc, check.url).toString();
      continue;
    }
    return { res, finalUrl: check.url.toString() };
  }
  throw new Error("Too many redirects.");
}

async function readTextWithLimit(res, maxBytes = MAX_HTML_BYTES) {
  const contentLength = Number(res.headers.get("content-length") || 0);
  if (contentLength > maxBytes) {
    throw new Error("Page exceeds maximum allowed size (2 MB).");
  }
  if (!res.body || !res.body.getReader) {
    const text = await res.text();
    const bytes = new TextEncoder().encode(text).length;
    if (bytes > maxBytes) throw new Error("Page exceeds maximum allowed size (2 MB).");
    return { text, bytes };
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let bytes = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new Error("Page exceeds maximum allowed size (2 MB).");
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  return { text, bytes };
}

function stripTags(htmlStr) {
  return htmlStr.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function extractTitle(htmlStr) {
  const m = htmlStr.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripTags(m[1]) : null;
}
function extractMeta(htmlStr, name) {
  const re = /<meta\b[^>]*>/gi;
  let m;
  while ((m = re.exec(htmlStr)) !== null) {
    const tag = m[0];
    const nameMatch = tag.match(/\bname\s*=\s*["']([^"']*)["']/i);
    if (nameMatch && nameMatch[1].toLowerCase() === name.toLowerCase()) {
      const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
      return content ? content[1] : null;
    }
  }
  return null;
}
function extractCanonical(htmlStr) {
  const m = htmlStr.match(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/i);
  if (!m) return null;
  const href = m[0].match(/\bhref\s*=\s*["']([^"']*)["']/i);
  return href ? href[1] : null;
}
function extractOg(htmlStr, prop) {
  const m = htmlStr.match(new RegExp(`<meta\\b[^>]*\\bproperty\\s*=\\s*["']og:${prop}["'][^>]*>`, "i"));
  if (!m) return null;
  const content = m[0].match(/\bcontent\s*=\s*["']([^"']*)["']/i);
  return content ? content[1] : null;
}
function countTags(htmlStr, tag) {
  return (htmlStr.match(new RegExp(`<${tag}\\b[^>]*>`, "gi")) || []).length;
}
function extractHeadingText(htmlStr, tag) {
  const tags = htmlStr.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi")) || [];
  return tags.map(t => stripTags(t)).filter(Boolean);
}
function countImgsAndMissingAlt(htmlStr) {
  const imgs = htmlStr.match(/<img\b[^>]*>/gi) || [];
  let missingAlt = 0;
  for (const img of imgs) {
    if (!/\balt\s*=/i.test(img)) missingAlt++;
  }
  return { count: imgs.length, missingAlt };
}

export async function onRequestGet(context) {
  const headers = getCorsHeaders(context.request);
  const origin = context.request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response(JSON.stringify({ error: "Origin not allowed." }), { status: 403, headers });
  }

  const url = new URL(context.request.url);
  const target = url.searchParams.get("url");
  if (!target) {
    return new Response(JSON.stringify({ error: "Missing required query parameter: url" }), { status: 400, headers });
  }

  const validated = validateTargetUrl(target);
  if (validated.error) {
    return new Response(JSON.stringify({ error: validated.error }), { status: 400, headers });
  }
  const targetUrl = validated.url;
  const baseUrl = targetUrl.origin;

  function resolveLinks(htmlStr, baseHost) {
    const matches = htmlStr.match(/<a\b[^>]*\bhref\s*=\s*["']([^"']*)["'][^>]*>/gi) || [];
    let internal = 0;
    let external = 0;
    const internalUrls = [];
    for (const m of matches) {
      const hrefMatch = m.match(/\bhref\s*=\s*["']([^"']*)["']/i);
      if (!hrefMatch) continue;
      try {
        const u = new URL(hrefMatch[1], baseUrl);
        if (!/^https?:$/i.test(u.protocol)) continue;
        if (u.hostname === baseHost) {
          internal++;
          if (internalUrls.length < 10 && !internalUrls.includes(u.toString())) {
            internalUrls.push(u.toString());
          }
        } else {
          external++;
        }
      } catch {}
    }
    return { internal, external, internalUrls };
  }

  let statusCode = null;
  let finalUrl = targetUrl.toString();
  let isHttps = targetUrl.protocol === "https:";
  let responseTimeMs = null;
  let htmlSize = 0;
  let html = "";
  let fetchError = null;
  let fetched = false;

  const start = Date.now();
  try {
    const result = await safeFetch(targetUrl.toString(), {
      headers: {
        "User-Agent": "niDar SEO Audit Bot/1.0",
        "Accept": "text/html,application/xhtml+xml"
      }
    }, TIMEOUT_MS);
    const res = result.res;
    statusCode = res.status;
    finalUrl = result.finalUrl;
    isHttps = new URL(finalUrl).protocol === "https:";
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      fetchError = "Target URL did not return an HTML document.";
    } else {
      const bodyData = await readTextWithLimit(res, MAX_HTML_BYTES);
      html = bodyData.text;
      htmlSize = bodyData.bytes;
      fetched = true;
    }
  } catch (err) {
    fetchError = err?.name === "AbortError" ? "Request timed out." : (err?.message || "Failed to fetch page.");
  }
  responseTimeMs = Date.now() - start;

  async function checkPath(path) {
    try {
      const { res } = await safeFetch(`${baseUrl}${path}`, { method: "HEAD" }, 8000, 3);
      return res.status;
    } catch {
      return null;
    }
  }
  const [robotsStatus, sitemapStatus] = await Promise.all([
    checkPath("/robots.txt"),
    checkPath("/sitemap.xml")
  ]);

  const title = html ? extractTitle(html) : null;
  const metaDesc = html ? extractMeta(html, "description") : null;
  const canonical = html ? extractCanonical(html) : null;
  const metaRobots = html ? extractMeta(html, "robots") : null;
  const ogTitle = html ? extractOg(html, "title") : null;
  const ogDesc = html ? extractOg(html, "description") : null;
  const ogImage = html ? extractOg(html, "image") : null;
  const h1List = html ? extractHeadingText(html, "h1") : [];
  const h1Count = h1List.length;
  const h2Count = countTags(html, "h2");
  const h3Count = countTags(html, "h3");
  const { count: imgCount, missingAlt: imgMissingAlt } = countImgsAndMissingAlt(html);
  const hasViewport = html ? /<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(html) : false;
  const hasJsonLd = html ? /<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["']/i.test(html) : false;
  const { internal: internalLinks, external: externalLinks, internalUrls } = resolveLinks(html, targetUrl.hostname);

  const brokenLinks = [];
  for (const u of internalUrls) {
    try {
      const { res } = await safeFetch(u, { method: "HEAD" }, 5000, 3);
      if (!res.ok || res.status >= 400) {
        brokenLinks.push({ url: u, status: res.status, error: null });
      }
    } catch (e) {
      brokenLinks.push({ url: u, status: null, error: e?.name === "AbortError" ? "Timeout" : "Unreachable" });
    }
  }

  const checks = [];
  let score = 0;

  let titleStatus = "fail";
  let titleSuggestion = "Add a unique, descriptive <title> tag to your page.";
  if (title) {
    const len = title.length;
    if (len >= 10 && len <= 60) {
      titleStatus = "pass";
      score += 15;
      titleSuggestion = "Title tag is present and within the recommended length (10-60 chars).";
    } else {
      titleStatus = "warn";
      score += 8;
      titleSuggestion = `Title tag length is ${len} chars; aim for 10-60 characters.`;
    }
  }
  checks.push({ id: "title", label: "Page Title (<title>)", status: titleStatus, value: title || "Missing", suggestion: titleSuggestion, points: 15 });

  let descStatus = "fail";
  let descSuggestion = "Add a <meta name='description'> tag summarizing the page.";
  if (metaDesc) {
    const len = metaDesc.length;
    if (len >= 50 && len <= 160) {
      descStatus = "pass";
      score += 10;
      descSuggestion = "Meta description is present and within the recommended length (50-160 chars).";
    } else {
      descStatus = "warn";
      score += 5;
      descSuggestion = `Meta description length is ${len} chars; aim for 50-160 characters.`;
    }
  }
  checks.push({ id: "description", label: "Meta Description", status: descStatus, value: metaDesc || "Missing", suggestion: descSuggestion, points: 10 });

  const canonStatus = canonical ? "pass" : "warn";
  score += canonical ? 5 : 0;
  checks.push({ id: "canonical", label: "Canonical URL", status: canonStatus, value: canonical || "Missing", suggestion: canonical ? "Canonical tag is set." : "Add <link rel='canonical'> to avoid duplicate content issues.", points: 5 });

  let metaRobotsStatus = "pass";
  let robotsSuggestion = "Meta robots allows indexing and following.";
  if (metaRobots && /noindex/i.test(metaRobots)) {
    metaRobotsStatus = "fail";
    robotsSuggestion = "Page has noindex — it will not appear in search results. Remove it if you want the page indexed.";
  } else if (metaRobots && /nofollow/i.test(metaRobots)) {
    metaRobotsStatus = "warn";
    score += 5;
    robotsSuggestion = "Page has nofollow — links on this page won't be followed by crawlers.";
  } else {
    score += 10;
  }
  checks.push({ id: "robots", label: "Meta Robots", status: metaRobotsStatus, value: metaRobots || "index, follow (default)", suggestion: robotsSuggestion, points: 10 });

  const httpsStatus = isHttps ? "pass" : "fail";
  score += isHttps ? 10 : 0;
  checks.push({ id: "https", label: "HTTPS", status: httpsStatus, value: isHttps ? "Yes" : "No", suggestion: isHttps ? "Site is served over HTTPS." : "Serve your site over HTTPS (SSL/TLS).", points: 10 });

  const viewportStatus = hasViewport ? "pass" : "fail";
  score += hasViewport ? 5 : 0;
  checks.push({ id: "viewport", label: "Viewport Meta Tag", status: viewportStatus, value: hasViewport ? "Present" : "Missing", suggestion: hasViewport ? "Viewport tag is set for mobile readiness." : "Add <meta name='viewport' content='width=device-width, initial-scale=1'>.", points: 5 });

  let h1Status = "fail";
  let h1Suggestion = "Add exactly one <h1> heading to the page.";
  if (h1Count === 1) {
    h1Status = "pass";
    score += 10;
    h1Suggestion = "Exactly one <h1> heading is present.";
  } else if (h1Count === 0) {
    h1Status = "fail";
    h1Suggestion = "No <h1> heading found. Add one main heading.";
  } else {
    h1Status = "warn";
    score += 5;
    h1Suggestion = `Found ${h1Count} <h1> headings; use exactly one per page.`;
  }
  checks.push({ id: "h1", label: "H1 Heading", status: h1Status, value: h1Count === 0 ? "Missing" : h1Count === 1 ? `1: "${h1List[0]}"` : `${h1Count} headings`, suggestion: h1Suggestion, points: 10 });

  const robotsTxtStatus = robotsStatus === 200 ? "pass" : "warn";
  score += robotsTxtStatus === "pass" ? 5 : 0;
  checks.push({ id: "robotstxt", label: "/robots.txt", status: robotsTxtStatus, value: robotsStatus === null ? "Unreachable" : String(robotsStatus), suggestion: robotsTxtStatus === "pass" ? "robots.txt is accessible." : "Make /robots.txt accessible so crawlers can read crawling rules.", points: 5 });

  const sitemapStatus2 = sitemapStatus === 200 ? "pass" : "warn";
  score += sitemapStatus2 === "pass" ? 5 : 0;
  checks.push({ id: "sitemap", label: "/sitemap.xml", status: sitemapStatus2, value: sitemapStatus === null ? "Unreachable" : String(sitemapStatus), suggestion: sitemapStatus2 === "pass" ? "sitemap.xml is accessible." : "Publish an accessible /sitemap.xml to help crawlers discover pages.", points: 5 });

  const jsonLdStatus = hasJsonLd ? "pass" : "warn";
  score += hasJsonLd ? 5 : 0;
  checks.push({ id: "jsonld", label: "Structured Data (JSON-LD)", status: jsonLdStatus, value: hasJsonLd ? "Present" : "Missing", suggestion: hasJsonLd ? "Application/ld+json structured data detected." : "Add JSON-LD structured data for rich results.", points: 5 });

  const brokenStatus = brokenLinks.length === 0 ? "pass" : "fail";
  score += brokenLinks.length === 0 ? 10 : 0;
  checks.push({ id: "brokenlinks", label: "Internal Links (sample up to 10)", status: brokenStatus, value: brokenLinks.length === 0 ? "No broken links" : `${brokenLinks.length} broken link(s)`, suggestion: brokenStatus === "pass" ? "Sampled internal links all returned OK." : "Fix or remove broken internal links returning 404/errors.", points: 10, brokenLinks });

  let imgStatus = "pass";
  let imgSuggestion = "All images have alt attributes (or no images present).";
  if (imgCount > 0 && imgMissingAlt > 0) {
    imgStatus = "warn";
    score += 2;
    imgSuggestion = `${imgMissingAlt} of ${imgCount} image(s) are missing an alt attribute. Add descriptive alt text.`;
  } else if (imgCount === 0) {
    score += 5;
    imgSuggestion = "No images on the page.";
  } else {
    score += 5;
  }
  checks.push({ id: "images", label: "Image Alt Text", status: imgStatus, value: imgCount === 0 ? "No images" : `${imgCount - imgMissingAlt}/${imgCount} with alt`, suggestion: imgSuggestion, points: 5 });

  const ogStatus = (ogTitle && ogDesc) ? "pass" : "warn";
  score += ogStatus === "pass" ? 5 : 0;
  checks.push({ id: "og", label: "Open Graph Tags", status: ogStatus, value: ogStatus === "pass" ? "Present" : "Incomplete", suggestion: ogStatus === "pass" ? "og:title and og:description are set." : "Add og:title and og:description meta tags for social sharing.", points: 5 });

  let rtStatus = "pass";
  let rtSuggestion = "Server responded quickly.";
  if (!fetched) {
    rtStatus = "fail";
    rtSuggestion = `Failed to fetch page: ${fetchError || "unknown error"}`;
  } else if (responseTimeMs < 3000) {
    score += 5;
    rtSuggestion = `Response time ${responseTimeMs}ms is good.`;
  } else if (responseTimeMs < 6000) {
    rtStatus = "warn";
    score += 2;
    rtSuggestion = `Response time ${responseTimeMs}ms is slow; consider optimizing.`;
  } else {
    rtStatus = "fail";
    rtSuggestion = `Response time ${responseTimeMs}ms is too slow.`;
  }
  checks.push({ id: "responsetime", label: "Response Time", status: rtStatus, value: fetched ? `${responseTimeMs}ms` : "Failed", suggestion: rtSuggestion, points: 5 });

  const healthScore = Math.min(100, Math.max(0, score));

  const critical = [];
  if (metaRobots && /noindex/i.test(metaRobots)) critical.push({ id: "noindex", label: "Page is noindexed", detail: "Meta robots contains noindex, so search engines won't index this page.", fix: "Remove the noindex directive from <meta name='robots'> if you want the page to appear in search results." });
  if (h1Count === 0) critical.push({ id: "no-h1", label: "Missing H1 heading", detail: "No <h1> heading found on the page.", fix: "Add one descriptive <h1> heading that summarizes the page content." });
  if (!title) critical.push({ id: "no-title", label: "Missing page title", detail: "No <title> tag found.", fix: "Add a unique <title> tag to every page." });
  if (!metaDesc) critical.push({ id: "no-desc", label: "Missing meta description", detail: "No <meta name='description'> tag found.", fix: "Add a compelling meta description (50-160 chars)." });
  if (!isHttps) critical.push({ id: "no-https", label: "Not served over HTTPS", detail: "The page is not using HTTPS.", fix: "Enable SSL/TLS and serve your site over HTTPS." });
  if (!hasViewport) critical.push({ id: "no-viewport", label: "Missing viewport meta tag", detail: "Page may not render correctly on mobile devices.", fix: "Add <meta name='viewport' content='width=device-width, initial-scale=1'>." });
  if (brokenLinks.length > 0) critical.push({ id: "broken-links", label: "Broken internal links", detail: `${brokenLinks.length} sampled internal link(s) returned 404 or an error.`, fix: "Fix or remove the broken links listed below." });
  if (!canonical) critical.push({ id: "no-canonical", label: "Missing canonical URL", detail: "No <link rel='canonical'> tag found.", fix: "Add a canonical tag to specify the preferred URL." });
  if (robotsStatus === null && sitemapStatus === null) critical.push({ id: "no-crawl-files", label: "robots.txt and sitemap.xml unreachable", detail: "Neither /robots.txt nor /sitemap.xml could be fetched.", fix: "Make /robots.txt and /sitemap.xml accessible so crawlers can discover and index your site." });

  const result = {
    target: targetUrl.toString(),
    finalUrl,
    fetched,
    statusCode,
    isHttps,
    responseTimeMs,
    htmlSize,
    fetchError,
    robotsStatus,
    sitemapStatus,
    title,
    metaDesc,
    canonical,
    metaRobots,
    ogTitle,
    ogDesc,
    ogImage,
    h1Count,
    h1Text: h1List.join(" | "),
    h2Count,
    h3Count,
    imgCount,
    imgMissingAlt,
    hasViewport,
    hasJsonLd,
    internalLinks,
    externalLinks,
    brokenLinks,
    checks,
    healthScore,
    critical
  };

  return new Response(JSON.stringify(result), { status: 200, headers });
}

export async function onRequestOptions(context) {
  return new Response(null, { status: 204, headers: getCorsHeaders(context.request) });
}
