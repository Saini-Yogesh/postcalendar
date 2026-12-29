# PostCalendar Setup & Deployment Guide

Deploy **PostCalendar** (`https://www.postcalendar.online`) from the `main` branch using React + Vite and Vercel. No backend server and no client secret are required.

> Branch layout: `main` hosts the React + Vite app deployed to Vercel. The legacy vanilla app is archived on `old-main` (`v1-vanilla` tag).

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- A Google account
- A Vercel account (for hosting `main`)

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
     - Production: `https://www.postcalendar.online`
5. Copy the **Client ID** (`YOUR_CLIENT_ID.apps.googleusercontent.com`). Never copy or use the client secret.

## 3. Run locally

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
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

## 4. Deploy to Vercel (`main` branch)

1. Import the repository into [Vercel](https://vercel.com/).
2. In **Project Settings → Git**, confirm **Production Branch** is `main`.
3. Confirm build settings (also defined in `vercel.json`):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (runs `vite build` and `node scripts/prerender.mjs` to prerender `privacy.html`, `help.html`, and `faq.html` from the single `index.html` source; Google sign-in script stays included and `/assets/` is cached as immutable in `vercel.json`)
   - **Output Directory:** `dist`
4. Add environment variable under **Settings → Environment Variables**:
   - **Name:** `VITE_GOOGLE_CLIENT_ID`
   - **Value:** `YOUR_CLIENT_ID.apps.googleusercontent.com`
   - Apply to **Production**, **Preview**, and **Development** as needed.
5. Deploy. Every push to `main` automatically builds and deploys to Vercel.

## 5. Custom domain & DNS (`www.postcalendar.online`)

1. In Vercel, go to **Settings → Domains** and add `www.postcalendar.online` (and `postcalendar.online` redirecting to `www.postcalendar.online`).
2. Add the DNS records shown by Vercel at your domain registrar (typically a `CNAME` record for `www` and an `A` record pointing `@` to Vercel's IP).
3. Wait for SSL issuance to complete.
4. Confirm `https://www.postcalendar.online` is listed under **Authorised JavaScript origins** in Google Cloud Console.

## 6. Environment variables

| Name | Where to set | Required | Purpose |
| --- | --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Local `.env`, Vercel Env Vars, GitHub Actions Secret (for CI) | Yes | Public Google OAuth 2.0 Web Client ID bundled by Vite. |

Never commit `.env`.

## 7. GitHub Actions CI

On the `main` branch, `.github/workflows/ci.yml` runs on pushes/PRs to `main` with read-only permissions (`contents: read`): `npm ci`, `npm run lint`, `npm test`, and `npm run build`.

## 8. Troubleshooting

For Google popup, permission, testing-mode, and daily API limit errors, see [`/help`](https://www.postcalendar.online/help) (or `http://localhost:5500/help` locally). Old `.html` URLs redirect automatically on Vercel (`cleanUrls: true`, `trailingSlash: false`).

| Problem | Fix |
| --- | --- |
| App says not configured with a Google Client ID | Set `VITE_GOOGLE_CLIENT_ID` in `.env` locally or in Vercel Environment Variables and rebuild. |
| `origin_mismatch` on sign-in | Confirm `http://localhost:5500` and `https://www.postcalendar.online` (no trailing slash) are listed in Google Cloud Console. |
| Refresh asks to sign in again | Google OAuth access tokens expire after about an hour or clear when you close the tab. Click **Sign in with Google** / **Add another channel**. |
| Theme does not persist | Ensure `localStorage` is allowed in your browser. |
