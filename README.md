# ascii-portfolio

A playful, portfolio-first home for Shado-Maple’s web experiments, with live GitHub details and a small ASCII playground tucked out of the way. Built with plain HTML, CSS, and JavaScript—no build step or dependencies.

## What’s here

- A responsive portfolio layout with selected project cards, profile stats, and recent GitHub activity.
- A restrained ASCII signature that changes occasionally, plus an optional command playground; neither is required to browse the site.
- Light and dark themes, with the visitor’s choice remembered in `localStorage`.
- Keyboard-friendly navigation, visible focus styles, semantic sections, and support for `prefers-reduced-motion`.
- A dependency-free implementation designed to work at phone and desktop widths.

## GitHub data and fallbacks

The page loads public profile, repository, and commit data through these sources:

1. **`/api/github`** — a server-side Vercel function cached at the CDN, when running on the deployed site.
2. **GitHub’s public API** — used directly by the browser if the proxy is unavailable.
3. **`data/github.json`** — a checked-in snapshot if GitHub is rate-limited or unreachable.
4. **Browser cache** — the last successful response saved in `localStorage`.

A scheduled GitHub Actions workflow refreshes the snapshot. Locally, the Vercel function is not available, so the page tries GitHub’s API and then the snapshot.
The workflow in [`.github/workflows/refresh-snapshot.yml`](.github/workflows/refresh-snapshot.yml) runs on pushes and every 30 minutes. It commits only when the snapshot changes. The commit list uses the default branches of the three most recently pushed repositories, up to 100 commits per repository.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Serving over HTTP is recommended so the snapshot and local assets load consistently. No package installation is needed.

## Optional terminal playground

Open **Playground** and expand the disclosure to use commands such as `help`, `projects`, `git`, `log`, `skills`, `contrib`, `theme dark`, and `morph`. The terminal is optional; all portfolio and GitHub information is available without it.

## Customise

| What | Where |
| --- | --- |
| GitHub username | `USER` in `lib/github-data.mjs` and `app.js` |
| Project descriptions/order and known demos | `PROJECT_COPY` and `PROJECT_ORDER` in `app.js` |
| Repo used for the “This site” label | `SELF_REPO` in `app.js` |
| Rotating ASCII words and taglines | `WORDS` and `TAGLINES` in `app.js` |
| About text and page copy | `index.html` |
| Colours, spacing, responsive layout | CSS variables and media queries in `style.css` |

## Deploy to Vercel

The static site and existing `/api/github` function work with Vercel’s **Other** framework preset and no build command. An optional `GITHUB_TOKEN` environment variable raises the function’s GitHub API rate limit. Keep the token in Vercel’s secret environment-variable settings.

## Design references

These sources informed the direction and implementation choices; this project does not copy another portfolio wholesale:

- [Brittany Chiang’s open-source portfolio](https://github.com/bchiang7/v4) — clear portfolio hierarchy and restrained presentation.
- [GitHits responsive portfolio CSS example](https://github.com/l-muroni/l-muroni/blob/709e28faa227b5912d935224cd3d6466c548e2a0/portfolio/styles.css) — a reference for responsive CSS patterns; the linked source is MIT-licensed.
- [MDN: `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) — guidance for honoring reduced-motion preferences.
- [GitHub portfolio website topic](https://github.com/topics/portfolio-website) — a broad set of public portfolio examples.

## Credits

- [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (self-hosted in `fonts/`, SIL Open Font License).
