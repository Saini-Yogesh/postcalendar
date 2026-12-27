# Setup & Deployment Guide

This guide walks through setting up your own copy of **YouTube Schedule Calendar** from scratch using your own Google OAuth Client ID. No backend server and no client secret are required.

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- A Google account
- A GitHub account (for optional GitHub Pages hosting)

## 2. Create a Google Cloud project & OAuth Client ID

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project (or select an existing one).
3. Go to **APIs & Services → Library**, search for **YouTube Data API v3**, and click **Enable**.
4. Configure the consent screen (**Google Auth Platform → Overview** or **APIs & Services → OAuth consent screen**):
   - Choose **External** (or **Internal** for Google Workspace only).
   - Enter an app name, user support email, and developer contact email.
   - Add the scope:
     ```text
     https://www.googleapis.com/auth/youtube.readonly
     ```
   - While the app is in **Testing** mode, add the Google account(s) you want to test with under **Audience → Test users**.
5. Create an OAuth Client ID (**APIs & Services → Credentials → Create credentials → OAuth client ID**):
   - **Application type:** Web application
   - **Authorised JavaScript origins** (exact origin, **no trailing slash** and **no path**):
     - Local development: `http://localhost:5500`
     - GitHub Pages: `https://YOUR-USERNAME.github.io`
     - Custom domain (if used): `https://calendar.example.com`
6. Click **Create** and copy the **Client ID** (`YOUR_CLIENT_ID.apps.googleusercontent.com`).
   - Do **not** copy, commit, or use the client secret anywhere in this project.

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
   (On Windows PowerShell: `Copy-Item .env.example .env`)
3. Edit `.env` and set your Client ID (and optional `SITE_URL`):
   ```env
   GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
   SITE_URL=http://localhost:5500
   ```
4. Build and start the local dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5500`.

To build production files into `dist/` without starting the server:

```bash
npm run build
```

## 4. Deploy to GitHub Pages

1. Push the repository to GitHub (default branch `main`).
2. Add the required secret:
   - Go to **Settings → Secrets and variables → Actions → Secrets**.
   - Click **New repository secret**.
   - Name: `GOOGLE_CLIENT_ID`
   - Value: `YOUR_CLIENT_ID.apps.googleusercontent.com`
3. Add the site URL variable:
   - Go to **Settings → Secrets and variables → Actions → Variables**.
   - Click **New repository variable**.
   - Name: `SITE_URL`
   - Value (no trailing slash):
     - Project site: `https://YOUR-USERNAME.github.io/YOUR-REPO`
     - User/org root site: `https://YOUR-USERNAME.github.io`
     - Custom domain: `https://calendar.example.com`
4. Enable GitHub Pages:
   - Go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
5. Trigger deployment:
   - Push to `main`, **or** go to **Actions → Deploy to GitHub Pages → Run workflow**.
6. Confirm `https://YOUR-USERNAME.github.io` (or your custom domain origin) is listed under **Authorised JavaScript origins** in Google Cloud Console.

## 5. Custom domain (optional)

1. In GitHub, go to **Settings → Pages → Custom domain** and enter your domain (e.g. `calendar.example.com`).
2. Configure DNS at your domain provider according to [GitHub's custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
3. Update the GitHub Actions variable `SITE_URL` to `https://calendar.example.com` (no trailing slash).
4. Add `https://calendar.example.com` to **Authorised JavaScript origins** in Google Cloud Console.
5. Re-run the **Deploy to GitHub Pages** workflow so `index.html`, `privacy.html`, `sitemap.xml`, and `robots.txt` use the new domain.

> **Important about `robots.txt`:** Search engine crawlers only read `robots.txt` at the **domain root** (for example `https://calendar.example.com/robots.txt`). On a GitHub Pages project subpath (`https://YOUR-USERNAME.github.io/YOUR-REPO/`), `robots.txt` inside `/YOUR-REPO/` is ignored by crawlers unless you use a custom domain or user/org root site.

## 6. Secrets and variables reference

| Name | Where to set | Required | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_CLIENT_ID` | Local `.env` / GitHub Actions **Secret** | Yes | OAuth 2.0 Web Client ID written into `dist/js/config.js` at build time. Build fails if missing. |
| `SITE_URL` | Local `.env` / GitHub Actions **Variable** | Optional (defaults to `http://localhost:5500`) | Absolute base URL (no trailing slash) used for canonical links, Open Graph/Twitter tags, JSON-LD, `sitemap.xml`, and `robots.txt`. |

Never commit `.env` or `js/config.js`; both are listed in `.gitignore`.

## 7. Making and redeploying changes later

1. Edit files locally and preview with `npm run dev` at `http://localhost:5500`.
2. Run `npm run build` to confirm there are no build errors.
3. Verify no secret or `.env` file is staged:
   ```bash
   git status
   ```
4. Commit and push to `main`:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push origin main
   ```
5. GitHub Actions automatically rebuilds `dist/` and deploys it to GitHub Pages. You can watch progress under the repository's **Actions** tab.
6. If you changed only `GOOGLE_CLIENT_ID` or `SITE_URL` in GitHub Settings, re-run the workflow manually via **Actions → Deploy to GitHub Pages → Run workflow**.

## 8. Troubleshooting

- **Build fails with `GOOGLE_CLIENT_ID is missing`:** Create `.env` locally from `.env.example` or add the `GOOGLE_CLIENT_ID` secret in GitHub Actions.
- **Build fails with `Invalid SITE_URL value`:** Use a full `http://` or `https://` URL without quotes or extra spaces.
- **Sign-in popup blocked or closed:** Allow popups for `http://localhost:5500` or your deployed origin and retry.
- **Origin mismatch / OAuth error:** Confirm the exact origin (`http://localhost:5500` or `https://YOUR-USERNAME.github.io`, with no trailing slash or path) is listed under **Authorised JavaScript origins** in Google Cloud Console.
- **Access blocked (Testing mode):** Add the Google account under **Test users** on your OAuth consent screen.
- **Refresh says session was restored:** For security, access tokens are kept in memory only and cleared on reload. Click **Sign in with Google** / **Add another channel** to fetch fresh data.
- **YouTube API daily quota exceeded:** Wait for the quota to reset (midnight Pacific Time) or request a higher quota in Google Cloud Console.
- **No YouTube channel found:** Make sure the signed-in account has a YouTube channel (or pick the right Brand Account).
- **Theme does not persist:** Ensure your browser allows `localStorage` for this site (strict private browsing modes can block it).
