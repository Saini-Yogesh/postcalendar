# PostCalendar Setup & Deployment Guide

Deploy **PostCalendar** (`https://postcalendar.online`) from the `production` branch using React + Vite and Vercel. No backend server and no client secret are required.

> Branch layout: `main` (`v1-vanilla` tag) stays on GitHub Pages. `production` hosts the React + Vite app deployed to Vercel.

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- A Google account
- A Vercel account (for hosting `production`)

## 2. Google Cloud setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → Library**, search for **YouTube Data API v3**, and click **Enable**.
3. Configure **Google Auth Platform → Overview** *(or **OAuth consent screen**)*:
   - Choose **External** (or **Internal** for Google Workspace only).
   - Add the scope: `https://www.googleapis.com/auth/youtube.readonly`.
   - While in **Testing** mode, add every Google account you want to sign in with under **Audience → Test users**.
4. Create an OAuth Client ID (**APIs & Services → Credentials → Create credentials → OAuth client ID**):
   - **Application type:** Web application
   - **Authorised JavaScript origins** (no trailing slash, no path):
     - Local dev: `http://localhost:5500`
     - Production: `https://postcalendar.online`
5. Copy the **Client ID** (`YOUR_CLIENT_ID.apps.googleusercontent.com`). Never copy or use the client secret.

## 3. Run locally

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
git checkout production
cp .env.example .env
# Edit .env and set: VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
npm ci
npm run dev
```

Open `http://localhost:5500`.

Check quality locally:

```bash
npm run lint
npm test
npm run build
npm run preview
```

## 4. Deploy to Vercel (`production` branch)

1. Import the repository into [Vercel](https://vercel.com/).
2. In **Project Settings → Git**, set **Production Branch** to `production`.
3. Confirm build settings (also defined in `vercel.json`):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (runs `vite build` and `node scripts/prerender.mjs` to prerender `privacy.html`, `help.html`, and `faq.html` from the single `index.html` source)
   - **Output Directory:** `dist`
4. Add environment variable under **Settings → Environment Variables**:
   - **Name:** `VITE_GOOGLE_CLIENT_ID`
   - **Value:** `YOUR_CLIENT_ID.apps.googleusercontent.com`
   - Apply to **Production**, **Preview**, and **Development** as needed.
5. Deploy. Every push to `production` automatically builds and deploys to Vercel.

## 5. Custom domain & DNS (`postcalendar.online`)

1. In Vercel, go to **Settings → Domains** and add `postcalendar.online` (and optionally `www.postcalendar.online` redirecting to the apex domain).
2. Add the DNS records shown by Vercel at your domain registrar (typically an `A` record pointing `@` to Vercel's IP and a `CNAME` record for `www`).
3. Wait for SSL issuance to complete.
4. Confirm `https://postcalendar.online` is listed under **Authorised JavaScript origins** in Google Cloud Console.

## 6. Environment variables

| Name | Where to set | Required | Purpose |
| --- | --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Local `.env`, Vercel Env Vars, GitHub Actions Secret (for CI) | Yes | Public Google OAuth 2.0 Web Client ID bundled by Vite. |

Never commit `.env`.

## 7. GitHub Actions CI

On the `production` branch, `.github/workflows/ci.yml` runs on pushes/PRs to `production` with read-only permissions (`contents: read`): `npm ci`, `npm run lint`, `npm test`, and `npm run build`.

GitHub Pages deployment remains exclusively on `main`.

## 8. Troubleshooting

For Google popup, permission, testing-mode, and daily API limit errors, see [`/help`](https://postcalendar.online/help) (or `http://localhost:5500/help` locally). Old `.html` URLs redirect automatically on Vercel (`cleanUrls: true`, `trailingSlash: false`).

| Problem | Fix |
| --- | --- |
| App says not configured with a Google Client ID | Set `VITE_GOOGLE_CLIENT_ID` in `.env` locally or in Vercel Environment Variables and rebuild. |
| `origin_mismatch` on sign-in | Confirm `http://localhost:5500` and `https://postcalendar.online` (no trailing slash) are listed in Google Cloud Console. |
| Refresh asks to sign in again | Access tokens stay in memory only and clear on reload. Click **Sign in with Google** / **Add another channel**. |
| Theme does not persist | Ensure `localStorage` is allowed in your browser. |
