# Security Policy

## Supported versions

The `main` branch (`https://www.postcalendar.online`) receives security fixes. The legacy `old-main` branch (`v1-vanilla` tag) is archived for reference only.

## Security design

- **Read-only scope:** Requests only `https://www.googleapis.com/auth/youtube.readonly`.
- **No client secret or backend:** Static client-side app; all API calls go directly from your browser to Google.
- **Per-tab session tokens:** Short-lived OAuth access tokens live in memory and per-tab `sessionStorage` (`src/services/authService.js`) so **Refresh** works across reloads until expiry (~1 hour). They are never saved to `localStorage` or cookies, and are revoked and cleared on sign-out or tab close.
- **Strict CSP & security headers:** Enforced via HTTP headers in `vercel.json` (`default-src 'self'`, no `cdn.jsdelivr.net` or `unsafe-eval`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS).
- **Pre-paint theme script:** `public/theme-init.js` loads as a local file under `script-src 'self'` (no inline scripts).
- **Pinned CI workflow:** `.github/workflows/ci.yml` pins all GitHub Actions to full commit SHAs with read-only permissions (`contents: read`).
- **Safe rendering & validation:** No `dangerouslySetInnerHTML`, `innerHTML`, or `eval`. Restored `sessionStorage` data is validated against strict allowlists (`https://studio.youtube.com/video/<id>/edit` links and `https://*.ytimg.com` thumbnails).
- **No analytics or tracking.**

## Reporting a vulnerability

Please **do not** open a public issue with exploit details.

Report vulnerabilities privately via GitHub **Security Advisories** (**Security → Report a vulnerability**). Include a short description, steps to reproduce, and any suggested fix.
