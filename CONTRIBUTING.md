# Contributing

Thanks for helping improve **PostCalendar** (`https://www.postcalendar.online`).

## Local setup

Follow [docs/SETUP.md](docs/SETUP.md) to configure `.env` (`VITE_GOOGLE_CLIENT_ID`), run `npm ci`, and start `npm run dev` (`http://localhost:5500`).

## Guidelines

- Work on `main`. Keep `old-main` (`v1-vanilla`) untouched as an archive.
- Keep the app **React + Vite (JavaScript only)** with **CSS Modules** (`*.module.css`) and shared theme variables in `src/styles/global.css`. No backend, no TypeScript, no unnecessary dependencies.
- Keep `index.html` as the only source HTML file. Prerender `/privacy`, `/help`, and `/faq` via `scripts/prerender.mjs` (clean URLs in `vercel.json` and `vite.config.js`), and keep the home no-JS intro inside `<noscript>`.
- Keep `App` and the text pages (`/privacy`, `/help`, `/faq`) bundled together with History API navigation (`src/utils/navigation.js`) so switching routes does not reload or unmount the calendar. Keep `EventModal` lazy-loaded.
- Keep API calls inside `src/services/`, shared state in `src/hooks/`, and small single-purpose UI components in `src/components/` and `src/features/`.
- **Never use `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or inline scripts.** Keep the strict CSP in `vercel.json` intact.
- **Privacy & security:** Never commit `.env`, client secrets, real channel names, video titles, personal emails, or real screenshots. Use placeholders such as `YOUR_CLIENT_ID` and `YOUR-USERNAME`.
- Keep changes accessible (keyboard focus, ARIA labels, contrast in both themes, `44px` touch targets).

## Before committing / opening a pull request

1. Update related docs and Vitest tests for every code change.
2. Run `npm run lint`, `npm test`, and `npm run build` — all must pass.
3. Run `npm run format:check` when formatting files you changed.
4. Check `git status` to confirm no `.env`, `dist/`, `node_modules/`, or sensitive files are staged.
