# Rao-Sanaullah.github.io

Personal website of Sanaullah: https://rao-sanaullah.github.io

| Page | File |
|---|---|
| Home | `index.html` |
| Research projects | `research.html` |
| Publications | `publications.html` (data in `data/`) |
| Experience | `experience.html` |
| CV (HTML, printable) | `cv.html` |

## Publications
- **Under review** (manual): edit `data/under_review.json`.
- **Published** (automatic): `.github/workflows/scholar-sync.yml` runs every Monday, fetches Google Scholar
  profile `g1ERx2cAAAAJ` through SerpAPI and rewrites `data/publications.json`. Needs the repository secret `SERPAPI_KEY`.
  Run it by hand from **Actions → Sync Google Scholar publications → Run workflow**.

## Images
- `image.png` in the repo root: front-page research image (replaces the three panels).
- `photo.jpg` (square): profile photo.
