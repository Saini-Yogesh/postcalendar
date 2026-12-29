# Repository Rules for Agents

1. **Every code change must update the related docs and tests, and pass `npm run lint`, `npm test`, and `npm run build` before commit.**
2. Never commit `.env`, client secrets, API keys, personal emails, or real channel/video data. Use placeholders only.
3. Never use `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or inline scripts. Keep the strict CSP in `vercel.json` intact.
4. Keep `old-main` (`v1-vanilla`) untouched as an archive, and never force-push or push without explicit approval.
5. Never mark an unexecuted check as PASS.
6. On `main`, keep `index.html` as the only source HTML file; `privacy.html`, `help.html`, and `faq.html` are React components prerendered at build time via `scripts/prerender.mjs` and served at clean URLs (`/privacy`, `/help`, `/faq`). Keep the home no-JS intro inside `<noscript>`, keep `App` and text pages bundled together with History API navigation (no router library), keep the calendar mounted while viewing text pages, and keep `EventModal` lazy-loaded.
