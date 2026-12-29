# Release & Rollback Checklist

Use this checklist before and after pushing a production release to `main` (`https://www.postcalendar.online`).

## 1. Pre-release checks

- [ ] `npm ci` succeeds on a clean copy.
- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes with zero errors.
- [ ] `npm test` passes (Vitest unit suites).
- [ ] `npm run build` succeeds and prerenders `dist/privacy.html`, `dist/help.html`, `dist/faq.html`, and `dist/404.html`.
- [ ] `npm audit` shows no critical or high production vulnerabilities.
- [ ] Git diff contains no `.env`, client secrets, API keys, tokens, or real channel/video data.

## 2. Deployment

- [ ] Push approved commits to `main`.
- [ ] Confirm **GitHub Actions CI** (`.github/workflows/ci.yml`) passes, including Playwright browser tests (`npm run test:e2e`).
- [ ] Confirm **Vercel** deployment succeeds and serves `https://www.postcalendar.online`.

## 3. Post-release smoke test

- [ ] Home page (`/`) loads signed-out sample data and intro bar with no console or CSP errors.
- [ ] Clean URLs (`/privacy`, `/help`, `/faq`, `/help#daily-limit`) open directly, reload cleanly, and navigate without full page reload.
- [ ] Legacy `.html` URLs (`/privacy.html`, `/help.html`, `/faq.html`) redirect to clean URLs.
- [ ] Unknown path (e.g. `/does-not-exist`) returns HTTP `404` with the custom `404.html` page.
- [ ] Light and dark themes work cleanly at `320px`, `375px`, `768px`, and `1440px` with no horizontal overflow.
- [ ] Google Sign-In, **Add another channel**, **Refresh**, **Sign out**, and post-reload **Refresh** prompt work as expected.
- [ ] Response headers include CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and `Cache-Control: immutable` on `/assets/*`.

## 4. Rollback procedure

If a production issue occurs:

1. **Instant rollback on Vercel (fastest, <1 minute):**
   - Open the project in **Vercel → Deployments**.
   - Find the last known-good production deployment, click **`⋮` → Promote to Production**.
2. **Revert in Git (permanent fix):**
   - Run `git revert <bad-commit-sha>` on `main` (never force-push).
   - Run `npm run format:check && npm run lint && npm test && npm run build`.
   - Push the revert commit after approval so CI and Vercel match.
3. **Reference archive:**
   - The legacy vanilla app remains archived on `old-main` (`v1-vanilla` tag) and must stay untouched.
