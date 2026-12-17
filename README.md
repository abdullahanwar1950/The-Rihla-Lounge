# The Rihla Lounge

## Vercel maintenance mode and POS bypass

This project uses a Vercel serverless gateway (`api/gateway.js`) for page requests. The gateway can return a branded `503 Service Unavailable` response, gate direct access to `pos.html`, and remove POS links from the public home page for visitors without the developer bypass.

### Configure Vercel

In the Vercel project, open **Settings → Environment Variables** and add:

- `MAINTENANCE_MODE` — set to `false` for normal operation or `true` to show the maintenance page to visitors without the bypass.
- `DEV_BYPASS_SECRET` — a long, random secret. Keep it in Vercel environment settings only; do not commit it.

PowerShell can generate a 256-bit secret:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
```

Changing a Vercel environment variable takes effect on a new deployment; it does not switch an already-deployed environment at runtime. Redeploy after changing `MAINTENANCE_MODE`.

### Test the developer bypass

Visit this URL once, replacing the domain and secret with your Vercel deployment domain and the exact `DEV_BYPASS_SECRET` value:

```text
https://YOUR-VERCEL-DOMAIN/?dev_access=YOUR-DEV_BYPASS_SECRET
```

The gateway validates the secret, sets an `HttpOnly`, `SameSite=Lax` session cookie (and `Secure` over HTTPS), then redirects to the same page without the secret in the address bar. With the cookie, the full site and POS are available. Without it, POS links are omitted from the home page and direct requests to `/pos.html` are denied, even when maintenance mode is off. This setup uses the agreed secret-cookie bypass; browser-only POS roles are not treated as server-side authorization.

The holding page's support link opens WhatsApp at `+880 1612-947726`.

To preview the exact holding-page design with VS Code Live Server, open `http://127.0.0.1:5500/maintenance.html`. Live Server is only a static preview: the main `/` page will remain the regular homepage there because Live Server does not run Vercel Functions. The deployed Vercel URL shows the holding screen at `/` when `MAINTENANCE_MODE=true`.

### Deployment check

This repository is a static site with no local Node.js or Vercel CLI installed. The gateway is configured for Vercel's Node.js Functions and includes the existing static files in its function bundle. After deploying, verify that a public request returns status `503` with `Retry-After: 3600` when maintenance is enabled, that the bypass redirects without the query secret and sets the cookie, and that `/pos.html` is denied without the cookie.
