# Tree of Life

Personal task app. Everything is encrypted in the browser before it is stored; this repository holds only the app code.

- `index.html`, `sw.js`, `manifest.webmanifest`: the published app (GitHub Pages serves this branch).
- `src/`: the parts `index.html` is built from. Run `sh src/assemble.sh .` from the repository root after editing `app.css` or `app.body.html`.
- `src/test.js`: browser test (Playwright) against a local server on port 8765.
- `prototype/`: the earlier touch prototype with example cards.
