# Setup & Deployment Guide

Set up your own copy of **YouTube Schedule Calendar** using your own Google OAuth Client ID. No backend server and no client secret are required.

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- A Google account
- A GitHub account (for GitHub Pages hosting)

## 2. Google Cloud setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Go to **APIs & Services → Library**, search for **YouTube Data API v3**, and click **Enable**.
3. Open **Google Auth Platform → Overview** *(or **APIs & Services → OAuth consent screen**)*:
   - Choose **External** (or **Internal** for Google Workspace only).
   - Fill in app name, user support email, and developer contact email.
   - Add the scope:
     ```text
     https://www.googleapis.com/auth/youtube.readonly
     ```
   - While in **Testing** mode, add every Google account you want to use under **Audience → Test users**.
4. Open **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - **Application type:** Web application
   - **Authorised JavaScript origins** (no trailing slash, no path):
     - Local dev: `http://localhost:5500`
     - GitHub Pages: `https://YOUR-USERNAME.github.io`
     - Custom domain: `https://calendar.example.com`
5. Click **Create** and copy the **Client ID** (`YOUR_CLIENT_ID.apps.googleusercontent.com`). Do **not** copy or use the client secret.

## 3. Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
   cd YOUR-REPO
   ```
2. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell: `Copy-Item .env.example .env`.
3. Set your values in `.env`:
   ```env
   GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
   SITE_URL=http://localhost:5500
   ```
4. Build and start the local server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5500`.

To build into `dist/` without starting the server:

```bash
npm run build
```

## 4. Deploy to GitHub Pages

1. Push the repository to GitHub (branch `main`).
2. Add the required secret under **Settings → Secrets and variables → Actions → Secrets → Repository secrets**:
   - Name: `GOOGLE_CLIENT_ID`
   - Value: `YOUR_CLIENT_ID.apps.googleusercontent.com`
3. Add the site URL variable under **Settings → Secrets and variables → Actions → Variables → Repository variables**:
   - Name: `SITE_URL`
   - Value (no trailing slash):
     - Project site: `https://YOUR-USERNAME.github.io/YOUR-REPO`
     - User/org root site: `https://YOUR-USERNAME.github.io`
     - Custom domain: `https://calendar.example.com`
4. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
5. Push to `main`, or run **Actions → Deploy to GitHub Pages → Run workflow**.
6. Verify your deployed origin (`https://YOUR-USERNAME.github.io` or custom domain) is listed under **Authorised JavaScript origins** in Google Cloud Console.

## 5. Custom domain (optional)

1. Set your domain under **Settings → Pages → Custom domain** (for example `calendar.example.com`).
2. Configure DNS using [GitHub's custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
3. Update the `SITE_URL` repository variable to `https://calendar.example.com` (no trailing slash).
4. Add `https://calendar.example.com` to **Authorised JavaScript origins** in Google Cloud Console.
5. Re-run **Deploy to GitHub Pages** so `index.html`, `privacy.html`, `help.html`, `faq.html`, `sitemap.xml`, and `robots.txt` use the new domain.

> Crawlers only read `robots.txt` at a domain root (for example `https://calendar.example.com/robots.txt`), not under a GitHub Pages `/YOUR-REPO/` subpath.

## 6. Secrets and variables

| Name | Where to set | Required | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_CLIENT_ID` | Local `.env` / GitHub **Repository secret** | Yes | OAuth 2.0 Web Client ID written into `dist/js/config.js`. Build fails if missing. |
| `SITE_URL` | Local `.env` / GitHub **Repository variable** | Optional (defaults to `http://localhost:5500`) | Base URL (no trailing slash) used for canonical links, Open Graph, Twitter Card, JSON-LD, `sitemap.xml`, and `robots.txt`. **Always set this in CI**, otherwise the build silently uses `http://localhost:5500`. |

Never commit `.env` or `js/config.js`. Both are in `.gitignore`.

## 7. Redeploy after changes

1. Test edits locally with `npm run dev` at `http://localhost:5500`.
2. Run `npm run build` and check `git status` to confirm no `.env` or secret is staged.
3. Commit and push to `main`:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push origin main
   ```
4. GitHub Actions rebuilds `dist/` and deploys automatically.
5. If you changed only `GOOGLE_CLIENT_ID` or `SITE_URL`, re-run **Actions → Deploy to GitHub Pages → Run workflow**.

## 8. Troubleshooting

For Google popup, permission, testing-mode, and API errors, see [help.html](../help.html).

| Problem | Fix |
| --- | --- |
| `GOOGLE_CLIENT_ID is missing` during build | Create `.env` locally (see `.env.example`) or add `GOOGLE_CLIENT_ID` under **Repository secrets** (not Variables or Environment secrets). |
| `Invalid SITE_URL value` during build | Use a full `http://` or `https://` URL with no quotes or trailing spaces. |
| `Get Pages site failed` (`Not Found`) | Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**, then re-run the workflow. |
| Refresh asks to sign in again | Access tokens stay in memory only and clear on reload. Click **Sign in with Google** or **Add another channel**. |
| Theme does not persist | Make sure your browser allows `localStorage` for this site. |
