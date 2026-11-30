# EE 363 Interactive

Interactive 3D lectures and worked examples for **EE 363 Electromagnetic Field Theory**
(Boğaziçi University), following D. K. Cheng, *Field and Wave Electromagnetics* (2nd ed.).

Built for teaching on an iPad: touch to rotate/zoom, Apple Pencil to write on the scene,
step-by-step solutions that mirror the lecture slides, and a presentation mode for the projector.
Works offline once opened (installable from Safari → Share → *Add to Home Screen*).

## Use

* **Home** → pick a chapter → a section (lecture) or one of its examples.
* **Go to** box: type `6-16`, `3-9`, `toroid`, … to jump directly.
* In a page: **Next / Back** (or ← → keys, or a presenter remote) step through the solution;
  sliders change the geometry and the live values; ✎ writes on the scene; ▯ hides the side panel.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # → dist/
```

Content lives in `src/content/ch*/` — one file per lecture page or example.
See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for the format.
Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).
