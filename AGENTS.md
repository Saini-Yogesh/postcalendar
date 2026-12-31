Read this first, then open only the files your task needs. If this file disagrees with the code, the code is right: fix this file.

# PostCalendar — Agent Context

Client-only calendar showing upcoming scheduled YouTube videos across multiple channels in rolling 5-week Month (`dayGridFiveWeek`, starting at the current week), rolling 7-day Week (3-day below `768px`, starting today), and List views. Clicking a real video opens it in YouTube Studio; signed-out visitors see future-only sample data.

- **Live URL:** `https://www.postcalendar.online`
- **Stack:** React 18, Vite 6, JavaScript (no TypeScript), CSS Modules + `src/styles/global.css`, `@fullcalendar/react` `6.1.15`, ESLint 9, Prettier 3, Vitest 5, Playwright. No backend, no router library.

## Commands

```bash
npm ci                 # Install exact dependencies from package-lock.json
npm run dev            # Vite dev server on http://localhost:5500 (clean URLs)
npm run format:check   # Check Prettier formatting in src/
npm run lint           # Run ESLint across src/, scripts/, tests/, configs
npm test               # Run Vitest unit tests (src/__tests__/**/*.test.js)
npm run test:e2e       # Run Playwright tests (mocked Google/YouTube APIs)
npm run build          # vite build && node scripts/prerender.mjs -> dist/
npm run preview        # Serve dist/ on http://localhost:5500 (clean URLs)
```

Requires Node.js `>=20`. Env variable: `VITE_GOOGLE_CLIENT_ID` (public Web Client ID in `.env`, Vercel, and CI secret fallback).

## Folder map

- `index.html` — Sole source HTML file (SEO tags, GSC verification, `theme-init.js`, Google GSI, `<noscript>` intro).
- `public/` — Static assets copied verbatim to `dist/`: `favicon.png` (512×512), `favicon-120.png` (120×120), `favicon-48.png` (48×48 header icon), `og-image.png` (1200×630), `robots.txt`, `sitemap.xml`, `theme-init.js`.
- `scripts/prerender.mjs` — Build-time SSR script writing `dist/about.html`, `privacy.html`, `terms.html`, `help.html`, `faq.html`, and `404.html` from built `dist/index.html`.
- `src/pages/main.jsx` — Browser entry mounting `<App />` via `createRoot`.
- `src/entry-prerender.jsx` — Node SSR entry exporting `renderPage(name)` for prerendering.
- `src/App.jsx` — Root app: History API routing, persistent mounted home view (`hidden`), `ThemeContext`.
- `src/pages/` — `AboutPage.jsx`, `PrivacyPage.jsx`, `TermsPage.jsx`, `HelpPage.jsx`, `FaqPage.jsx`, `NotFoundPage.jsx` (all share `PageLayout`).
- `src/components/` — `Header.jsx`, `Footer.jsx`, `PageLayout.jsx`, `StatusPill.jsx`, `EmptyState.jsx`, `ErrorBoundary.jsx`, `Icons.jsx`.
- `src/features/auth/AuthButtons.jsx` — Sign in / Add another channel, Refresh, Sign out buttons with `.btn-spinner`.
- `src/features/calendar/` — `CalendarView.jsx` (FullCalendar + lazy `EventModal`), `EventCard.jsx`, `EventModal.jsx`, `Tooltip.jsx`.
- `src/features/channels/channelUtils.js` — Channel color assignment, event counts, upsert helper.
- `src/features/theme/` — `ThemeContext.js`, `ThemeToggle.jsx`.
- `src/hooks/` — `useSchedule.js` (channels, sample mode, auth/refresh/sign-out, abort/focus recovery), `useTheme.js`.
- `src/services/` — `authService.js` (GIS token client, memory-only tokens), `youtubeApi.js` (YouTube Data API v3, timeout/backoff, minimal `fields`), `storageService.js` (validated `sessionStorage` events), `sampleData.js`.
- `src/constants/` — `app.js` (scope, keys, colors, breakpoint, time format), `errors.js`, `routes.js` (`ROUTE_META`, `PRERENDER_ROUTES`).
- `src/utils/` — `navigation.js`, `dates.js`, `validation.js` (Studio/ytimg URL allowlists), `icons.js`.
- `src/styles/global.css` — Theme CSS variables (`[data-theme="dark"]` / light), FullCalendar overrides, button/spinner & responsive rules.
- `src/__tests__/` — Vitest unit tests (`authService`, `dates`, `navigation`, `pages`, `sampleData`, `validation`, `youtubeApi`).
- `tests/e2e/app.spec.js` & `playwright.config.js` — Mocked Chromium E2E tests against `vite preview`.
- `vercel.json` — `cleanUrls: true`, `trailingSlash: false`, `/assets/` immutable cache, strict CSP & security headers.
- `vite.config.js` — Vite/Vitest config (`include: src/__tests__/**/*.test.js`) and `cleanUrlsPlugin()`.
- `.github/workflows/ci.yml` — Read-only CI on `main` (format, lint, test, build, Playwright E2E).
- `docs/` — `SETUP.md` (Google Cloud, Vercel, DNS), `RELEASE.md` (release & rollback checklist).
- `assets/youtube-calendar-demo.mp4` — README demo video only (excluded from `dist/`).

## How it works

- **Routing:** No router library. `App.jsx` manages `route` via `src/utils/navigation.js`, intercepts plain left clicks on same-origin `/`, `/about`, `/privacy`, `/terms`, `/help`, `/faq`, updates `history.pushState`, document meta, `body.app-body`, and scroll position. Calendar stays mounted in `<div className="home-view" hidden={!isHome}>`; `CalendarView` calls `api.updateSize()` when shown again.
- **Prerendering:** `App` and text pages bundle together (`EventModal` stays lazy-loaded). `scripts/prerender.mjs` injects SSR HTML from `src/entry-prerender.jsx` into `dist/index.html`, removes JSON-LD and `<noscript>`, keeps the Google GSI `<script>`, and emits clean-URL HTML files plus `404.html` (`noindex`).
- **State:** `useSchedule` owns channels, sample mode, status, and busy state (`channelsRef` keeps side effects outside React state updaters). `useTheme` + `ThemeContext` sync `data-theme` across all headers.
- **Auth & tokens:** `authService.js` wraps Google Identity Services `initTokenClient` with `latestOnToken`/`latestOnError` refs and `cancelPendingAuth()`. `useSchedule` adds a window-focus settle timer and `sessionGenRef` / `AbortController` guards so popup closes without callback never lock buttons and late callbacks/fetches after Sign out are ignored.
- **YouTube API:** `youtubeApi.js` calls `channels`, paginated `playlistItems`, and batched `videos` directly from the browser with `15s` timeout, minimal `fields`, and max 2 backoff retries for network/timeout/5xx only. Never retries `401`, `403`, quota, `4xx`, offline, or abort. Multi-channel Refresh breaks immediately on `quota_exceeded` and preserves loaded data.
- **Storage:** `sessionStorage` holds validated events only (`postcalendar_session_v1`); legacy `postcalendar_tokens_v1` is deleted on load. `localStorage` holds theme only (`postcalendar_theme`). Access tokens live strictly in memory (cleared on reload, revoked on Sign out).

## Quick edit map

| To change... | Edit... |
| --- | --- |
| Add a prerendered page | `src/pages/<Name>Page.jsx`, `src/entry-prerender.jsx`, `src/constants/routes.js`, `src/App.jsx`, `vite.config.js`, `public/sitemap.xml`, `src/components/Footer.jsx` |
| Page title, description, or canonical | `src/constants/routes.js` (shared by app and `scripts/prerender.mjs`) |
| Footer link | `src/components/Footer.jsx` |
| Error or status message | `src/constants/errors.js` and `src/hooks/useSchedule.js` |
| Theme color or spinner style | `src/styles/global.css` |
| Channel colors or time format | `src/constants/app.js` |
| CSP, cache, or security headers | `vercel.json` |
| API timeout, retries, or fields | `src/services/youtubeApi.js` |
| Sample preview data | `src/services/sampleData.js` |

## Rules that must not break

1. **Scope:** `https://www.googleapis.com/auth/youtube.readonly` only.
2. **Tokens:** Keep OAuth access tokens in memory only. Never write tokens to `sessionStorage`, `localStorage`, cookies, or logs; delete legacy `postcalendar_tokens_v1` on load.
3. **No secrets or real data:** Never commit `.env`, client secrets, API keys, personal emails (except user-approved public privacy contact), or real channel/video data. Client-side app only; no client secret is ever used.
4. **Safe DOM & strict CSP:** Never use `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or inline scripts. Keep `vercel.json` CSP and headers intact.
5. **Google verification freeze:** Do not change app name (`PostCalendar`), logo, domain (`https://www.postcalendar.online`), scope, or client ID config while Google OAuth verification is pending.
6. **Archives & git:** Leave `old-main` (`v1-vanilla` tag) untouched. Never force-push or push without explicit approval.
7. **Honesty:** Never mark an unexecuted check as PASS.

## Deploy & rollback

- **Live branch:** `main` deploys automatically to Vercel (`npm run build` → `dist/`). `old-main` is archived only.
- **Rollback:** Vercel → **Deployments** → last known-good deploy → **`⋮` → Promote to Production**, or `git revert <sha>` on `main` (see `docs/RELEASE.md`).

## Before commit

1. Run `npm run format:check`, `npm run lint`, `npm test`, and `npm run build` (and `npm run test:e2e` for UI/auth/routing changes).
2. Update related docs and tests, and update `AGENTS.md` if structure or behavior changed.
3. Ask the user before pushing.
