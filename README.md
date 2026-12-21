# Kuddle Kids Website

Static marketing and legal website for **Kuddle Kids** (`https://kuddlekids.vercel.app/`).

Zero build step and zero npm dependencies — ready to upload directly to GitHub and deploy instantly on **Vercel**.

## Pages Included

- `/` — Marketing landing page ([index.html](index.html))
- `/privacy` — Privacy Policy ([privacy/index.html](privacy/index.html))
- `/support` — Support Hub, Quick Start, FAQ & Troubleshooting ([support/index.html](support/index.html))
- `/contact` — Contact Form & Support Channels ([contact/index.html](contact/index.html))

## Before Deploying (Optional Customizations)

1. **Microsoft Store link:** Once your Partner Center listing is approved, update the download buttons in `index.html` (search for `data-store-link`) to point to your `https://apps.microsoft.com/detail/...` URL.
2. **Contact email:** On `/contact`, update `SUPPORT_EMAIL` in `app.js` (and the displayed email placeholder in `contact/index.html` if you want to show your public email address).

## Deploy to Vercel via GitHub

### Option 1 — Separate GitHub Repository (Recommended if uploading this folder alone)
1. Create a new GitHub repository (e.g. `kuddle-website`).
2. Upload the **contents** of this `website/` folder to the repo root (or run `git init && git add . && git commit -m "Initial Kuddle Kids website" && git push`).
3. In [Vercel](https://vercel.com/new), import the repository:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** *(leave empty / `.`)*
   - **Project Name:** `kuddlekids` (gives you `https://kuddlekids.vercel.app/`)
4. Click **Deploy**.

### Option 2 — Deploy Directly From the Main `Kuddle` Repo
1. In Vercel, import `CodeShowOff/Kuddle`.
2. Set **Root Directory** to `website`.
3. Leave **Framework Preset** as `Other`, **Build Command** empty, and click **Deploy**.

Clean URLs (`/privacy`, `/support`, `/contact`), security headers, and static asset caching are pre-configured in [vercel.json](vercel.json).
