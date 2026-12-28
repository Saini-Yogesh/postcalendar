# YouTube Schedule Calendar

> **Archived:** This branch preserves the original v1 vanilla app (`v1-vanilla`) for reference only. Active development moved to [`main`](../../tree/main) (**PostCalendar** — https://www.postcalendar.online).

A static, browser-based calendar that shows your upcoming scheduled YouTube videos across multiple channels in one view. Click any event to open that video in YouTube Studio.

> Independent open-source project — not affiliated with, endorsed by, or sponsored by YouTube or Google.

![YouTube Schedule Calendar preview using sample data](assets/og-image.png)

## Features

- **Multi-channel Google Sign-In:** Add one or more YouTube channels with read-only OAuth (`youtube.readonly`).
- **Scheduled videos only:** Shows only videos with a future `publishAt` date.
- **Sample preview mode:** When signed out, displays future-only sample videos across two placeholder channels (all four 6-hour time blocks) with a centered preview modal and no API calls. Signing in replaces sample data with your real schedule.
- **Month, week, and list views:** Rolling 7-day planner starting today (3-day view on phones) powered by FullCalendar (pinned with Subresource Integrity), AM/PM times, non-overlapping 30-minute slots, red current-time indicator, and hover/focus tooltips.
- **Light & dark theme:** Follows your system setting by default, toggles with crisp SVG moon/sun icons (`js/theme.js`) before first paint, and saves your choice in `localStorage`.
- **Thumbnails & channel colors:** Distinct colored left border and soft tint per channel across all views; thumbnails load lazily from `ytimg.com`.
- **Session restore & Refresh:** Keeps fetched events in this tab's `sessionStorage`, with a **Refresh** button to pull fresh data.
- **Click to edit:** Opens each video directly in `studio.youtube.com`.
- **Privacy-first:** No backend server, no client secret, access tokens in memory only, and **Sign out** revokes tokens and clears session data.
- **Responsive & accessible:** Opens in List view below `768px`, uses `44px` touch targets, keyboard focus indicators, and live status messages.
- **Built-in help pages:** Dedicated [FAQ](faq.html), [Sign-in help](help.html), and [Privacy Policy](privacy.html) pages.

## Demo

[Watch the demo video](assets/youtube-calendar-demo.mp4)

## Screenshots

### Week view
![YouTube Schedule Calendar week view showing sample scheduled videos with thumbnails and channel colors](assets/screenshot-week.png)

### Month view
![YouTube Schedule Calendar month view showing sample scheduled videos across multiple days](assets/screenshot-month.png)

### List view
![YouTube Schedule Calendar list view showing sample upcoming uploads ordered by date and time](assets/screenshot-list.png)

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

## Folder structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages deployment workflow
├── assets/
│   ├── og-image.png               # 1200x630 social preview (sample data only)
│   ├── screenshot-list.png        # List view screenshot (sample data)
│   ├── screenshot-month.png       # Month view screenshot (sample data)
│   └── screenshot-week.png        # Week view screenshot (sample data)
├── css/style.css                  # Theme tokens & responsive styles
├── docs/SETUP.md                  # Full setup, deploy & troubleshooting guide
├── js/
│   ├── api.js                     # YouTube Data API v3 helpers & error mapping
│   ├── auth.js                    # Google Identity Services token handling
│   ├── calendar.js                # FullCalendar setup, SVG chevrons & tooltips
│   ├── config.example.js          # Template for generated js/config.js
│   ├── dom.js                     # Shared DOM & UI state helpers
│   ├── main.js                    # App orchestration & UI state
│   ├── sample.js                  # Future-only sample channels when signed out
│   ├── storage.js                 # Validated sessionStorage helpers
│   └── theme.js                   # Pre-paint light/dark theme & SVG icon toggle
├── scripts/build.mjs              # Builds dist/, SEO files & local dev server
├── .env.example                   # Example environment config
├── .gitignore
├── CONTRIBUTING.md
├── faq.html                       # Grouped collapsible FAQ page
├── favicon.png
├── help.html                      # Sign-in error help table
├── index.html                     # Main calendar app
├── LICENSE                        # MIT License
├── package.json
├── privacy.html                   # Privacy policy
├── README.md
└── SECURITY.md
```

## Links

- [Setup & deployment guide](docs/SETUP.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [FAQ](faq.html)
- [Sign-in help](help.html)
- [Privacy Policy](privacy.html)

## License

MIT — see [LICENSE](LICENSE).
