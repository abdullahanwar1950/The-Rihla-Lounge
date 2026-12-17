const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const COOKIE_NAME = "rihla_dev_access";
const RETRY_AFTER_SECONDS = "3600";
const STATIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/menu.html", "menu.html"],
  ["/pos.html", "pos.html"],
  ["/styles.css", "styles.css"],
  ["/main.js", "main.js"],
  ["/pos.js", "pos.js"]
]);
const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

const maintenancePage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Something new is loading | The Rihla Lounge</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@500;600&display=swap" rel="stylesheet">
  <style>
    :root { color-scheme: dark; font-family: "DM Sans", Arial, sans-serif; background: #080808; color: #f3f4f6; }
    * { box-sizing: border-box; }
    body { min-height: 100vh; margin: 0; display: grid; place-items: center; padding: 2rem; background: radial-gradient(ellipse at 50% 32%, rgba(200,169,81,.12), transparent 55%), #080808; }
    main { width: min(100%, 38rem); text-align: center; }
    .brand { display: inline-flex; align-items: center; gap: .75rem; margin-bottom: 3rem; text-align: left; }
    .brand-logo { width: 3rem; height: 3rem; object-fit: contain; }
    .brand-name { font: 600 1.1rem "Playfair Display", Georgia, serif; }
    .brand-subtitle { margin-top: .2rem; color: #c8a951; font-size: .65rem; letter-spacing: .22em; text-transform: uppercase; }
    .eyebrow { margin-bottom: 1rem; color: #c8a951; font-size: .75rem; letter-spacing: .24em; text-transform: uppercase; }
    h1 { margin: 0 auto 1rem; color: #f0d98a; font: 500 clamp(2.2rem, 7vw, 3.5rem)/1.12 "Playfair Display", Georgia, serif; }
    p { margin: 0 auto; max-width: 32rem; color: #aaa; font-size: 1rem; line-height: 1.75; }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .85rem; margin-top: 2rem; }
    .actions a { min-height: 2.8rem; display: inline-flex; align-items: center; justify-content: center; padding: .7rem 1.2rem; border: 1px solid rgba(200,169,81,.55); border-radius: 999px; color: #d4af37; text-decoration: none; }
    .actions a:first-child { border-color: #c8a951; background: #c8a951; color: #0a0a0a; font-weight: 600; }
    .actions a:hover { filter: brightness(1.12); }
  </style>
</head>
<body>
  <main>
    <div class="brand" aria-label="The Rihla Lounge">
      <img class="brand-logo" src="https://i.ibb.co/4nXE5pjM/Rihla-Logo-no-BG.png" alt="">
      <span><span class="brand-name">The Rihla</span><span class="brand-subtitle">Lounge</span></span>
    </div>
    <div class="eyebrow">A little more time, a better experience</div>
    <h1>Something new is loading…</h1>
    <p>We’re putting the finishing touches on a fresh update. Refresh in a little while to see what’s changed.</p>
    <div class="actions">
      <a href="/">Check again</a>
      <a href="https://wa.me/8801612947726" target="_blank" rel="noopener noreferrer">Contact us on WhatsApp</a>
    </div>
  </main>
</body>
</html>`;

function setCommonHeaders(res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Vary", "Cookie");
}

function sendText(res, status, message) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end(message);
}

function getRequestPath(req) {
  const forwardedPath = req.query && req.query.__maintenance_path;
  const value = Array.isArray(forwardedPath) ? forwardedPath[0] : forwardedPath;
  if (typeof value !== "string" || value.length === 0) return "/";
  return value.startsWith("/") ? value : `/${value}`;
}

function getCookie(req, name) {
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader.split(";").map(value => value.trim()).find(value => value.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : "";
}

function constantTimeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function isBypassed(req, secret) {
  if (!secret) return false;
  const expectedCookie = crypto.createHmac("sha256", secret).update("rihla-dev-access-v1").digest("hex");
  return constantTimeEqual(getCookie(req, COOKIE_NAME), expectedCookie);
}

function getCleanRedirect(req, requestPath) {
  const url = new URL(req.url, `https://${req.headers.host || "localhost"}`);
  url.searchParams.delete("__maintenance_path");
  url.searchParams.delete("dev_access");
  const query = url.searchParams.toString();
  return query ? `${requestPath}?${query}` : requestPath;
}

function findStaticFile(fileName) {
  const candidates = [
    path.join(process.cwd(), fileName),
    path.join(__dirname, "..", fileName)
  ];
  return candidates.find(candidate => fs.existsSync(candidate));
}

module.exports = function gateway(req, res) {
  setCommonHeaders(res);

  const requestPath = getRequestPath(req);
  const secret = process.env.DEV_BYPASS_SECRET || "";
  const mode = process.env.MAINTENANCE_MODE;

  if (mode && mode !== "true" && mode !== "false") {
    console.error("MAINTENANCE_MODE must be set to 'true' or 'false'.");
    return sendText(res, 500, "Site maintenance configuration is invalid.");
  }

  const url = new URL(req.url, `https://${req.headers.host || "localhost"}`);
  const suppliedSecret = url.searchParams.get("dev_access");
  if (secret && suppliedSecret && constantTimeEqual(suppliedSecret, secret)) {
    const cookie = crypto.createHmac("sha256", secret).update("rihla-dev-access-v1").digest("hex");
    const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
    res.setHeader("Set-Cookie", `${COOKIE_NAME}=${cookie}; Path=/; HttpOnly; SameSite=Lax${secure}`);
    res.statusCode = 302;
    res.setHeader("Location", getCleanRedirect(req, requestPath));
    return res.end();
  }

  const bypassed = isBypassed(req, secret);
  if (mode === "true" && !bypassed) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Retry-After", RETRY_AFTER_SECONDS);
    return res.end(maintenancePage);
  }

  if (requestPath === "/pos.html" && !bypassed) {
    if (!secret) console.error("DEV_BYPASS_SECRET is not configured; POS access is denied.");
    return sendText(res, secret ? 403 : 503, secret
      ? "POS access requires the developer bypass."
      : "POS access is unavailable because the developer bypass is not configured.");
  }

  const fileName = STATIC_FILES.get(requestPath);
  if (!fileName) return sendText(res, 404, "Not found.");

  const filePath = findStaticFile(fileName);
  if (!filePath) {
    console.error(`Static file was not included in the Vercel function bundle: ${fileName}`);
    return sendText(res, 500, "A required site file is unavailable.");
  }

  let content = fs.readFileSync(filePath);
  if (requestPath === "/" || requestPath === "/index.html") {
    content = Buffer.from(content.toString("utf8").replace(/<a\b(?=[^>]*\bdata-pos-link\b)[^>]*>[\s\S]*?<\/a>/gi, match => bypassed ? match : ""));
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", CONTENT_TYPES[path.extname(fileName)] || "application/octet-stream");
  if (req.method === "HEAD") return res.end();
  return res.end(content);
};
