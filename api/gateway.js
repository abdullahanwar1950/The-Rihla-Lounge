const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const COOKIE_NAME = "rihla_dev_access";
const RETRY_AFTER_SECONDS = "3600";
const STATIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/maintenance.html", "maintenance.html"],
  ["/menu.html", "menu.html"],
  ["/pos.html", "pos.html"],
  ["/styles.css", "styles.css"],
  ["/main.js", "main.js"],
  ["/pos.js", "pos.js"],
  ["/reports-ui.js", "reports-ui.js"],
  ["/essential-reports.js", "essential-reports.js"],
  ["/api/reports-service.js", "api/reports-service.js"]
]);
const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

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
    const maintenanceFile = findStaticFile("maintenance.html");
    if (!maintenanceFile) {
      console.error("Maintenance page was not included in the Vercel function bundle.");
      return sendText(res, 500, "The maintenance page is unavailable.");
    }
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Retry-After", RETRY_AFTER_SECONDS);
    return res.end(fs.readFileSync(maintenanceFile));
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
