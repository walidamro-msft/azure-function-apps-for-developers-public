# Azure Functions for Developers — Workshop Site

A self-contained, presentation-ready training website for delivering the **Azure Functions for
Developers** workshop. Use it instead of slides: open the home page and walk through the topics
live, then dive into a per-language swim lane.

Everything here is plain **HTML + CSS + JavaScript** — no build step, no framework, no server.
It works by opening the files directly or by publishing the folder to GitHub Pages.

## What's inside

```
docs/workshop/
├── index.html              # Awesome landing page — start the presentation here
├── assets/
│   ├── site.css            # Shared theme (dark/light), layout, and components
│   └── site.js             # Injects the nav + footer, theme toggle, Mermaid diagrams
├── topics/                 # Language-agnostic foundation
│   ├── fundamentals.html
│   ├── runtime-lifecycle.html
│   ├── hosting-plans.html
│   ├── architecture.html
│   ├── security.html
│   ├── monitoring.html
│   ├── deployment.html
│   └── best-practices.html
└── languages/              # Per-language swim lanes
    ├── dotnet.html
    ├── java.html
    ├── python.html
    ├── javascript.html
    ├── typescript.html
    ├── powershell.html
    └── go.html
```

### Features

- **Dark / light mode** with a toggle in the nav. The choice is remembered across pages
  (stored under the `af-runtime-theme` key) and falls back to your OS preference. An inline
  script applies the theme before first paint, so there is no flash.
- **Shared navigation and footer** injected by `assets/site.js`, so every page stays consistent.
- **Animated Mermaid diagrams** and hand-built SVGs that re-theme automatically.
- **Cross-linking** between topics and languages, with previous/next pagers for a guided flow.
- **Responsive** layout for projector, laptop, and tablet.

## Run it locally

Open `docs/workshop/index.html` directly in a browser, **or** serve the folder (recommended,
because the pages load `site.js` as an ES module):

```powershell
# From the repository root
python -m http.server 8080 --directory docs/workshop
# then browse to http://localhost:8080
```

## Publish to GitHub Pages

There are two supported options. **Option A (GitHub Actions) is recommended** and is already
wired up by [`.github/workflows/deploy-pages.yml`](../../.github/workflows/deploy-pages.yml).

### Option A — GitHub Actions (recommended)

1. Push this repository to GitHub (branch `main`).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The included workflow publishes everything in `docs/workshop` as the site root whenever you
   push changes to that folder (or run it manually from the **Actions** tab via *Run workflow*).
5. When it finishes, your site is live at
   `https://<your-username>.github.io/<your-repo>/`.

> The workflow uploads only `docs/workshop`, so the landing page (`index.html`) becomes the
> site root — no extra subpath needed.

### Option B — Deploy from a branch

If you prefer not to use Actions:

1. Go to **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Select branch `main` and folder **`/docs`**, then save.
4. Your site will be served from the `docs/` folder, so the workshop home page will be at
   `https://<your-username>.github.io/<your-repo>/workshop/`.

> With Option B the workshop lives under the `/workshop/` subpath. All links in the site are
> relative, so it works either way.

## Customizing

- **Content:** edit the relevant `topics/*.html` or `languages/*.html` file.
- **Look and feel:** all colors, spacing, and component styles live in `assets/site.css`
  (theme tokens are defined at the top under `:root` and the `html[data-theme=...]` blocks).
- **Navigation / topics / languages lists:** update the `TOPICS` and `LANGUAGES` arrays in
  `assets/site.js` — the nav menus and dropdowns are generated from them.

## Note on the original pages

The two original standalone deep-dive pages remain untouched in `docs/`
(`azure-functions-runtime-lifecycle-deep-dive.html` and
`choosing-the-correct-azure-functions-hosting-plan.html`). The workshop versions under
`docs/workshop/topics/` are the integrated copies used by the site.
