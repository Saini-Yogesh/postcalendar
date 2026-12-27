# Contributing

Thanks for helping improve **YouTube Schedule Calendar**.

## Local setup

Follow [docs/SETUP.md](docs/SETUP.md) to configure your own `.env` and start `npm run dev`.

## Guidelines

- Keep the app **vanilla HTML, CSS, and ES modules** — no frameworks, bundlers, or runtime dependencies.
- **No inline scripts or inline event handlers.** Keep the strict Content Security Policy intact.
- **Never pass API or user data to `innerHTML`.** Use DOM helpers in `js/dom.js`.
- **Keep colors in CSS variables** inside `:root` / `[data-theme="light"]` and `[data-theme="dark"]` in `css/style.css`.
- **Use inline SVG icons** created with `createElementNS` (no emojis for toolbar or theme controls).
- **Privacy & security:** Never commit `.env`, `js/config.js`, client secrets, real channel names, video titles, personal emails, or real screenshots. Use placeholders like `YOUR_CLIENT_ID` and `YOUR-USERNAME`.
- Keep changes small, responsive, and accessible (keyboard focus states, ARIA labels, readable contrast in both themes).

## Before opening a pull request

1. Run `npm run build` and verify it completes cleanly.
2. Check syntax on modified JS files (`node --check js/<file>.js`).
3. Confirm zero console or CSP errors in DevTools in both themes at `375px`, `768px`, and `1440px`.
4. Run `git status` to confirm no `.env`, `dist/`, or sensitive files are staged.
