# PostCalendar

See upcoming scheduled YouTube videos across multiple channels in one client-side calendar. Click any scheduled video to open it in YouTube Studio.

**Live site:** [www.postcalendar.online](https://www.postcalendar.online)

![PostCalendar preview using sample data](public/og-image.png)

## Demo

[Watch the demo video](assets/youtube-calendar-demo.mp4)

## Features

- **Multi-channel Google Sign-In:** Read-only OAuth (`youtube.readonly`) with **Add another channel**.
- **Scheduled videos only:** Filters to future `publishAt` timestamps with pagination support.
- **Month, week, and list views:** Powered by `@fullcalendar/react` with a rolling 5-week Month view starting at the current week (`dayGridFiveWeek`), rolling 7-day planner starting today (3-day view on phones), clean Prev/Next/Today navigation, AM/PM times, red current-time indicator, relative time badges in List view, and hover/focus tooltips.
- **Automatic sample preview:** Shows future-only sample videos across two placeholder channels when signed out (no API calls, no storage, no Studio redirects). Signing in replaces sample data with your real schedule.
- **Light & dark theme:** Follows system preference by default, applies before first paint, toggles with inline SVG icons, and saves preference in `localStorage`.
- **Session restore & Refresh:** Restores real events from `sessionStorage` per tab; **Refresh** preserves existing events on error.
- **Prerendered static pages & instant navigation:** `index.html` is the only source HTML file. [About](https://www.postcalendar.online/about), [FAQ](https://www.postcalendar.online/faq), [Sign-in help](https://www.postcalendar.online/help) (including `#daily-limit`), and [Privacy Policy](https://www.postcalendar.online/privacy) are React pages sharing `PageLayout` (`Header` and `Footer`), prerendered into `dist/` at build time so their full text is readable without JavaScript. Clean URLs (`/about`, `/faq`, `/help`, `/privacy`) are served in dev, preview, and Vercel (`cleanUrls: true`, redirecting old `.html` addresses). App and text pages bundle together with History API navigation so switching pages does not reload or reset the calendar (`EventModal` stays lazy-loaded), and `/assets/` is cached as immutable in `vercel.json`.
- **Security:** Access tokens in memory only (never `sessionStorage`, `localStorage`, or cookies; revoked on sign-out; legacy `postcalendar_tokens_v1` deleted on load), no client secret, no backend, no analytics, strict CSP & security headers in `vercel.json`.

## Quick start

Requires Node.js 20+ and a Google OAuth 2.0 Web Client ID (no client secret).

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
cp .env.example .env
# Set VITE_GOOGLE_CLIENT_ID in .env
npm ci
npm run dev
```

Open `http://localhost:5500`.

## Scripts

- `npm run dev` — Start Vite dev server on `http://localhost:5500`
- `npm run build` — Build production bundle and prerender `about.html`, `privacy.html`, `help.html`, `faq.html`, and `404.html` into `dist/`
- `npm run preview` — Preview `dist/` locally on `http://localhost:5500`
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright browser tests (mocked Google/YouTube APIs)
- `npm run format:check` — Check Prettier formatting

## Links

- [Live app](https://www.postcalendar.online)
- [About](https://www.postcalendar.online/about)
- [Setup, Vercel & DNS guide](docs/SETUP.md)
- [Release & rollback checklist](docs/RELEASE.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [FAQ](https://www.postcalendar.online/faq)
- [Sign-in help](https://www.postcalendar.online/help)
- [Privacy Policy](https://www.postcalendar.online/privacy)

## License

MIT — see [LICENSE](LICENSE).
