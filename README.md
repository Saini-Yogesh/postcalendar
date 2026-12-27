# YouTube Schedule Calendar

A static, browser-based calendar that shows your upcoming scheduled YouTube videos across multiple channels in one view. Click any event to open that video in YouTube Studio.

> Independent open-source project — not affiliated with, endorsed by, or sponsored by YouTube or Google.

![YouTube Schedule Calendar preview using sample data](assets/og-image.png)

## Features

- **Multi-channel Google Sign-In:** Add one or more YouTube channels using read-only OAuth (`youtube.readonly`).
- **Scheduled videos only:** Filters out already-published videos and displays only future `publishAt` entries.
- **Month, week, and list views:** Powered by FullCalendar (pinned with Subresource Integrity), AM/PM times, non-overlapping 30-minute slots, and hover/focus tooltips.
- **Light & dark theme:** Follows your system setting by default, toggles with 🌙 / ☀️, applies before first paint (`js/theme.js`), and saves your preference in `localStorage`.
- **Thumbnails & channel colors:** Consistent channel color borders and tints across all views; thumbnails load lazily from `ytimg.com`.
- **Session restore & Refresh:** Keeps fetched events in `sessionStorage` for the current tab, with a **Refresh** button for updated data.
- **Click to edit:** Opens each scheduled video directly in `studio.youtube.com`.
- **Privacy-first:** No backend server, no client secret, access tokens live in memory only, and **Sign out** revokes active tokens and clears session data.
- **Responsive & accessible:** Opens in list view below `768px`, uses `44px` touch targets on mobile/touch screens, keyboard focus indicators, and live status announcements.

## Quick start

Requires Node.js 20+ and a Google OAuth 2.0 Web Client ID (no client secret).

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
cp .env.example .env
# Set GOOGLE_CLIENT_ID in .env
npm run dev
```

Open `http://localhost:5500`.

For full Google Cloud, GitHub Pages, custom domain, and troubleshooting instructions, see [docs/SETUP.md](docs/SETUP.md).

## Folder structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages deployment workflow
├── assets/og-image.png            # 1200x630 social preview (sample data only)
├── css/style.css                  # Theme tokens & responsive styles
├── docs/SETUP.md                  # Full setup, deploy & troubleshooting guide
├── js/
│   ├── api.js                     # YouTube Data API v3 helpers & error mapping
│   ├── auth.js                    # Google Identity Services token handling
│   ├── calendar.js                # FullCalendar setup, tooltips & DOM rendering
│   ├── config.example.js          # Template for generated js/config.js
│   ├── dom.js                     # Shared DOM & UI state helpers
│   ├── main.js                    # App orchestration & UI state
│   ├── storage.js                 # Validated sessionStorage helpers
│   └── theme.js                   # Pre-paint light/dark theme switcher
├── scripts/build.mjs              # Builds dist/, SEO files & local dev server
├── .env.example                   # Example environment config
├── .gitignore
├── CONTRIBUTING.md
├── favicon.png
├── index.html
├── LICENSE                        # MIT License
├── package.json
├── privacy.html
├── README.md
└── SECURITY.md
```

## Documentation

- [Setup & deployment guide](docs/SETUP.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Privacy Policy](privacy.html)

## License

MIT — see [LICENSE](LICENSE).
