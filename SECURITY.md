# Security Policy

## Supported versions

Only the latest commit on `main` is actively maintained.

## Security design

- **Read-only scope:** Requests only `https://www.googleapis.com/auth/youtube.readonly`.
- **No client secret or backend:** Static client-side app; all API calls go directly from your browser to Google.
- **In-memory tokens:** OAuth access tokens are never saved to `sessionStorage`, `localStorage`, or cookies, and are revoked on sign-out.
- **Strict CSP & SRI:** Disallows inline scripts (`js/theme.js` loads under `script-src 'self'`); pins FullCalendar `6.1.15` with a verified SHA-384 Subresource Integrity hash.
- **Pinned CI actions:** All GitHub Actions in `.github/workflows/deploy.yml` are pinned to full commit SHAs with minimal permissions.
- **Safe rendering & validation:** No API or user data is passed to `innerHTML`. Restored `sessionStorage` entries are validated against strict allowlists (`https://studio.youtube.com/video/<id>/edit` links and `https://*.ytimg.com` thumbnails).

## Reporting a vulnerability

Please **do not** open a public issue with exploit details.

Report vulnerabilities privately via GitHub **Security Advisories** (**Security → Report a vulnerability**). Include a short description, steps to reproduce, and any suggested fix.
