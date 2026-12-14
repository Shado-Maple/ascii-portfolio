# Adrian — Portfolio

A responsive portfolio for Adrian with selected web projects, an About section, and an official Clairo music player. Built with plain HTML, CSS, and JavaScript—no build step or dependencies.

## What’s here

- Work and About navigation with a light, restrained visual design.
- Project cards populated from Adrian’s public GitHub repositories.
- The supplied avatar in the header and hero, plus Clairo’s Spotify player and official YouTube audio as a fallback. The hero vinyl spins only while the Spotify player is playing (`player.js`).
- Animations in `animations.js`: letter-by-letter hero title, typing word cycle, drifting hero glow, scroll progress bar, scrolling marquee, staggered project-card reveals with 3D tilt and spotlight, magnetic buttons, and a turntable (tonearm, equalizer, floating notes) that comes alive while the Spotify player is playing. All motion is disabled under `prefers-reduced-motion`.
- Keyboard-friendly navigation, visible focus styles, and responsive phone/desktop layouts.

## GitHub data and fallbacks

The page loads public profile and repository data through these sources:

1. **`/api/github`** — a server-side Vercel function cached at the CDN, when deployed.
2. **GitHub’s public API** — used directly by the browser if the proxy is unavailable.
3. **`data/github.json`** — a checked-in snapshot if GitHub is rate-limited or unreachable.
4. **Browser cache** — the last successful response saved in `localStorage`.

A GitHub Actions workflow refreshes the snapshot on pushes and every 30 minutes, and commits only when the data changed (ignoring this repo’s own push time, so snapshot commits don’t trigger more snapshot commits). Locally, the Vercel function is unavailable, so the page tries GitHub’s API and then the snapshot.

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
| Profile image | `assets/adrian-pfp.jpg` (share image) and `assets/adrian-pfp-256.webp` (on-page) |
| Music player and fallback | Spotify track embed and official YouTube link in `index.html` |
| Colours, spacing, responsive layout, and motion | CSS variables and rules in `style.css` |

## Music source

The hero embeds Spotify’s [“How - demo” player by Clairo](https://open.spotify.com/track/6a0hPng5TKnof8jnjjCRRk). It does not autoplay; visitors press play, and the vinyl spins while the track plays. The [official YouTube audio](https://www.youtube.com/watch?v=zGrC5v8xtoE) is linked for the full track. The site does not host or redistribute the audio.

## Deploy to Vercel

The static site and existing `/api/github` function work with Vercel’s **Other** framework preset and no build command. An optional `GITHUB_TOKEN` environment variable raises the function’s GitHub API rate limit. Keep the token in Vercel’s secret environment-variable settings.
