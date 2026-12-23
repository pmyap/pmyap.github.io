# Yap Poh Ming — Personal Resume & Portfolio

A clean, editorial minimalist static website designed to run directly on **GitHub Pages** at `https://pmyap.github.io` with zero build step and zero external runtime dependencies.

## Features
- **Single-page editorial layout** with sticky section navigation and mobile drawer.
- **Light-first design** with a Deep Slate / Ink Blue accent and persistent **Light / Dark mode toggle**.
- **Dedicated PDF download slot** (`assets/resume.pdf`) plus a tailored **`@media print` CV stylesheet** for clean browser printing.
- **Graceful portrait fallback** — displays a clean `PM` monogram until you add `assets/profile.jpg`.
- **Interactive project domain filters** and **one-click email copy** in the Contact section.

---

## Before Publishing (Optional 1-Minute Setup)
1. **Add your PDF Resume:** Copy your resume PDF into `assets/resume.pdf`.
2. **Add a Headshot (Optional):** Copy a portrait photo into `assets/profile.jpg` (if omitted, the monogram stays visible).
3. **Preview Locally:** Open `index.html` directly in any browser, or run a quick local server:
   ```powershell
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---

## Publish to GitHub Pages (`https://pmyap.github.io`)

This folder is already initialized as a local Git repository on the `main` branch.

1. **Create the repository on GitHub:**
   - Sign in to [github.com/pmyap](https://github.com/pmyap) and click **New repository**.
   - Name it **`pmyap.github.io`** (must match your exact GitHub username).
   - Set visibility to **Public**.
   - Leave **"Add a README file"**, `.gitignore`, and license **unchecked** (since this repo already has them).
   - Click **Create repository**.

2. **Push your local repository to GitHub:**
   Open a terminal in this folder and run:
   ```powershell
   git remote add origin https://github.com/pmyap/pmyap.github.io.git
   git push -u origin main
   ```

3. **Verify GitHub Pages Settings:**
   - Go to **Settings → Pages** in your `pmyap.github.io` repository.
   - Under **Build and deployment**, ensure **Source** is set to **Deploy from a branch**, branch **`main`**, folder **`/ (root)`**.
   - Within 1–2 minutes, your site will be live at **`https://pmyap.github.io/`**.

---

## Updating Content Later
Because there is no build pipeline, you can edit `index.html` directly inside GitHub's web editor (press `.` or click the pencil icon on `index.html`), commit your changes, and GitHub Pages will redeploy automatically within a minute.
