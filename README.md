# Adrian — Portfolio

A responsive portfolio for Adrian with selected web projects, an About section, and an official Clairo music player. Built with plain HTML, CSS, and JavaScript—no build step or dependencies.

## What’s here

- Work and About navigation with a light, restrained visual design.
- Project cards populated from Adrian’s public GitHub repositories.
- Avatar image and Clairo’s official “How (demo)” YouTube player in About; autoplay is requested, with Spotify as a full-track fallback.
- Subtle entrance and hover transitions, with `prefers-reduced-motion` support.
- Keyboard-friendly navigation, visible focus styles, and responsive phone/desktop layouts.

## GitHub data and fallbacks

The page loads public profile, repository, and commit data through these sources:

1. **`/api/github`** — a server-side Vercel function cached at the CDN, when deployed.
2. **GitHub’s public API** — used directly by the browser if the proxy is unavailable.
3. **`data/github.json`** — a checked-in snapshot if GitHub is rate-limited or unreachable.
4. **Browser cache** — the last successful response saved in `localStorage`.

A GitHub Actions workflow refreshes the snapshot on pushes and every 30 minutes. Locally, the Vercel function is unavailable, so the page tries GitHub’s API and then the snapshot.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Serving over HTTP is recommended so the snapshot and local assets load consistently. No package installation is needed.

## Customise

| What | Where |
| --- | --- |
| GitHub account used for project data | `USER` in `app.js` and `lib/github-data.mjs` |
| Project descriptions, display order, and demo links | `PROJECT_COPY` and `PROJECT_ORDER` in `app.js` |
| Page title and copy | `index.html` |
| Profile image | `assets/adrian-pfp.jpg` |
| Music embed | YouTube video ID and player URL in `index.html` |
| Colours, spacing, responsive layout, and motion | CSS variables and rules in `style.css` |

## Music source

The About section embeds the [“How (demo)” Clairo - Topic audio](https://www.youtube.com/watch?v=zGrC5v8xtoE) and requests autoplay. The Spotify [“How - demo” track](https://open.spotify.com/track/6a0hPng5TKnof8jnjjCRRk) is linked as a full-track fallback. The site does not host or redistribute the audio. Browsers and platforms may block audible autoplay; visitors can press play if needed.

## Deploy to Vercel

The static site and existing `/api/github` function work with Vercel’s **Other** framework preset and no build command. An optional `GITHUB_TOKEN` environment variable raises the function’s GitHub API rate limit. Keep the token in Vercel’s secret environment-variable settings.
