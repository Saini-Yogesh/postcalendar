# Security Policy

## Supported versions

Only the latest commit on the `main` branch is actively maintained.

## Security design

- **Read-only scope:** Requests only `https://www.googleapis.com/auth/youtube.readonly`.
- **No client secret or backend:** Static client-side application; all API calls go directly from the browser to Google.
- **In-memory tokens:** OAuth access tokens are never written to `sessionStorage`, `localStorage`, or cookies, and are revoked when signing out.
- **Strict CSP & SRI:** Disallows inline scripts; pins FullCalendar `6.1.15` with a verified SHA-384 Subresource Integrity hash.
- **Safe rendering & validation:** No API/user data is passed to `innerHTML`. Restored `sessionStorage` data is validated against strict allowlists (`https://studio.youtube.com/video/<id>/edit` links and `https://*.ytimg.com` thumbnails).

## Reporting a vulnerability

If you discover a security issue, please **do not** open a public issue with exploit details.

Instead, report it privately via GitHub's **Security Advisories** feature on the repository (**Security → Report a vulnerability**). Include:

- A brief description of the vulnerability and its impact.
- Steps to reproduce or a proof of concept.
- Any suggested fix, if you have one.

Reports are reviewed as promptly as possible, and confirmed fixes will be applied directly to `main`.
