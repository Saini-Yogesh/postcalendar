# Contributing

Thanks for helping improve **YouTube Schedule Calendar**!

## Development setup

1. Fork and clone the repository.
2. Follow [docs/SETUP.md](docs/SETUP.md) to configure your own local `.env` with your Google OAuth Web Client ID.
3. Run `npm run dev` and open `http://localhost:5500`.

## Guidelines

- Keep the project **vanilla HTML, CSS, and ES modules** — no frameworks, bundlers, or runtime dependencies.
- **No inline scripts or inline event handlers.** Keep the strict Content Security Policy intact.
- **Never pass API or user data to `innerHTML`.** Use DOM helpers in `js/dom.js`.
- **Keep colors in CSS variables** inside `:root` / `[data-theme="light"]` and `[data-theme="dark"]` in `css/style.css`.
- **Privacy & security:** Never commit `.env`, `js/config.js`, client secrets, real channel names, video titles, personal emails, or real screenshots. Use placeholders such as `YOUR_CLIENT_ID` and `YOUR-USERNAME`.
- Keep changes focused, small, and accessible (keyboard focus states, ARIA labels, readable contrast in both themes).

## Before opening a pull request

1. Run `npm run build` and verify it completes cleanly.
2. Check syntax on modified JS files (`node --check js/<file>.js`).
3. Confirm there are no console or CSP errors in browser DevTools across light and dark themes and mobile/desktop widths (`375px`, `768px`, `1440px`).
4. Run `git status` to verify no `.env`, `dist/`, or sensitive files are staged.
