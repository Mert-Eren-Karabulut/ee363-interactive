# Writing lecture pages and examples

The app is used **live in class on an iPad** (projected) by an instructor who teaches in a traditional,
slide-by-slide way, and later by students at home. Every page must be readable on a projector,
operable with fingers, and faithful to the lecture slides and to Cheng's textbook.

## Files

```
src/content/ch<N>/lec-<section>.js   lecture page for a section, e.g. ch3/lec-3-9.js, ch6/lec-6-13.1.js
src/content/ch<N>/ex-<id>.js         worked example / problem, e.g. ch6/ex-6-16.js, ch4/ex-P4-28.js
src/content/ch<N>/_*.js              shared helpers for that chapter (ignored by the registry)
```

Files are discovered automatically (`src/content/index.js`); nothing else needs editing.
Section ids must exist in `src/curriculum.js`. Reference implementations:
`ch6/ex-6-16.js` (example) and `ch6/lec-6-11.js` (lecture).

## Module format

```js
export default {
  id: '6-16',                // examples only: Cheng's example number; problems 'P4-28'
  section: '6-11',           // section the item belongs to
  title: 'Inductance of an air coaxial line',
  source: 'slides',          // 'slides' if solved in the lecture slides, else 'book'
  statement: `…`,            // problem text (examples) / overview (lectures). Rich text.
  keyEquations: [{ tex, note }],   // lectures: the boxed formulas of the section
  params: [{ id, label, min, max, step, value, unit?, hint?, format? },
           { id, type: 'toggle', label, value },
           { id, type: 'select', title?, options: [{ value, label }], value }],
  camera: { position: [x,y,z], target: [x,y,z] },   // home view (z is up)
  build(k, p) { … return { layerName: Object3D, … } },
  steps: [{ title, text?, math?, show?|add?|hide?, view?, onEnter? }],
  results(p) { return [{ label: tex, value: tex }] },  // live values panel (optional)
  answer: 'rich text',       // final result box (examples)
  bookPage: 266,             // optional override of the section's page
};
```

*Rich text* supports `$inline$`, `$$display$$`, `**bold**`, `*italic*`, blank-line paragraphs and
`- ` bullet lists. Remember to double the backslashes in JS strings (`'\\mathbf{E}'`), or use
`String.raw`. A single backslash is silently eaten by JavaScript: `'\;'` becomes `;`,
`'\theta'` becomes a tab + `heta`. `node scripts/texcheck.mjs` finds these.

### Layers and steps

`build(k, p)` creates the whole scene for the current parameter values and returns named layers.
It is called again (from scratch) whenever a slider moves, so keep it fast (≲ 50 ms).

Steps reveal layers:

* `show: [...]` sets the visible set exactly (`'*'` = all). The **first step should use `show`**.
* `add: [...]` / `hide: [...]` modify the previous step's set (cumulative reveal).
* Layers whose name starts with `_` are always visible.
* `view`: `'home' | 'top' | 'front' | 'side'` or `{ position, target }` — camera flies there.
  `front` looks along +y (sees the xz-plane), `side` looks along −x (yz-plane), `top` looks down z.
* `onEnter({ layers, k, p, viewer, animate })` runs when the step is shown and after every rebuild
  (`animate` is false after a rebuild — then jump straight to the final state). Use `k.tween` for
  animations (e.g. growing a sphere, rotating a loop) and `k.tick` for continuous motion.
* `examples: ['6-23']` (lecture steps) puts a big "Example 6-23 →" button in that step, in the panel
  and in the presentation caption. Place it at the step where the book (or the slides) solves the
  example, so the instructor can jump there at the right moment. The example page then shows
  "Back to lecture …, step N" automatically. Every example of a section should be called out once.
* `extra: true` marks a step that is not in the source the page follows (the slides, or for
  Chapter 7 — prepared from the book before it is taught — not in the book). The UI tags it.
* `math` is one display equation (shown big); `text` is a short explanation. Keep each step to
  one idea, like one slide: 4–9 steps per example is typical.

Without steps a page is just a scene + text (fine for lectures with a single concept scene).

### Emphasis per step (dim / focus / style) and fades

Layers fade in when they appear and fade out when they are hidden (≈0.4 s). On top of the
visible set, each step can change how strongly layers are drawn — **per step, not inherited**:

* `focus: ['newThing', …]` — every other visible layer is dimmed to 20 % (except `axes` and the
  layers in `keep: [...]`). Use it when a step introduces something that sits inside or behind
  existing objects (a Gaussian surface inside a charge cloud, field lines inside a conductor).
* `dim: ['conductors', …]` — dim only these layers.
* `style: { conductors: { opacity: 0.35 } }` — any opacity factor (multiplies the built opacity).
* Item-level `dimOpacity: 0.15` changes the dim level for a page; `fade: false` disables fades.

### Making 3D read well (checklist for every step)

Look at every step from the home view **and** from at least two other angles (the instructor will
rotate the scene): `"#/example/6-16/3@60,15"` orbits 60° around z and 15° upward before the shot.

* **Occlusion.** Nothing important may be hidden behind or inside something else in the step that
  is about it. Either dim the container (`focus`/`dim`), cut it open (`k.section`), move the
  camera (`view`), or hide what the step doesn't need.
* **Solid bodies look solid.** Conductors, cores, magnets, dielectric blocks are opaque with real
  volume. To show the inside, cut them with `k.section(obj, { remove: [{ normal, point }] })` —
  the cut faces are drawn filled. Sections are drawn before other translucent objects, so a
  translucent overlay on a cut face (strip, colour map) shows on top without special `order`.
  Planes are world-space: position the object first. For cylindrical/annular cut-aways, closed
  `k.shell` sectors give exact faces and need no stencil at all. Never use open half-surfaces (`thetaLength`/`phiLength` spheres,
  open cylinders) for solids: they look hollow. `k.shell` sectors are closed solids already.
* **Translucent only when it helps.** A translucent body is for "something inside matters but the
  body still matters too". Keep opacity ≈ 0.25–0.4, and dim it further in steps about the inside.
  Lines/arrows inside a translucent body should be thick and saturated.
* **Labels.** CSS labels are drawn on top of everything; give labels that sit on or behind solids
  `occlude: true` (charge signs do this by default). Labels must not overlap each other or the
  toolbar at the top-left of the canvas.
* **Coplanar surfaces** flicker (z-fighting): offset them slightly or use `polygonOffset: 1` on
  the one behind. Transparent surfaces that overlap can use `order` (renderOrder) to fix sorting.
* **Clutter.** Prefer fewer, thicker field lines; remove what the step doesn't talk about; keep
  arrowheads proportionate to the scene.

### The kit `k`

See the header of `src/engine/kit.js` for the full list: arrows, vector fields, traced field lines,
fat lines, circles/curves, tubes and wires with animated current, spheres/cylinders/boxes/shells/
disks/rectangles, charges, KaTeX labels, axes, unit-vector triads, surface plots, colour-mapped
planes with contour lines, colouring meshes by a scalar, dimension lines, angle arcs, legends,
tweens. `src/engine/math.js` has vector helpers, coordinate conversions (`cyl`, `sph`, `fromCyl`,
`fromSph`, unit vectors), ready fields (`pointChargesE/V`, `lineCurrentB`, `biotSavartPolyline`,
`dipoleField`), `integrate`, `fmt`, `fmtSI`, `EPS0`, `MU0`. `k.THREE` is not exposed; import
`three` directly if you need raw Three.js (`import * as THREE from 'three'`).

## Conventions

* **Colours** — always from `COLORS` (`src/engine/colors.js`): E orange, D dark orange, P crimson,
  B blue, H teal, M violet, current amber, + charge red, − charge indigo, Gaussian surfaces green,
  Ampèrian paths purple (dashed), differential elements pink, conductors grey metal.
* **Coordinates** — physics coordinates, z up, θ from +z, φ from +x. Use scene units of order 1
  (a typical object is 0.5–2 units). Normalise constants (k = 1, μ0/2π = 1, …) for drawing;
  use real SI values only in `results`.
* **Notation** — match Cheng and the slides: $\mathbf{a}_x$, $\mathbf{a}_r$, $\mathbf{a}_\phi$,
  $\mathbf{a}_R$, $\mathbf{a}_\theta$ unit vectors; $\rho_s$, $\rho_\ell$, $\mathbf{J}_s$;
  $d\boldsymbol{\ell}$, $d\mathbf{s}$, $dv$; $\epsilon$, $\mu$, $\sigma$; primes for source points.
* **Language** — English. Short sentences. Problem statements paraphrased (do not paste the book
  verbatim at length; never embed scanned figures).
* **Clarity on a projector** — few, thick, labelled things beat many thin ones. Hide what is not
  needed in a step. Labels must not overlap the main object. Field lines: ≲ 60 per layer;
  vector fields ≲ 1500 arrows; `width` 2–4 px.
* **Touch** — no hover-only information. Sliders only for quantities that are meaningful to vary;
  each slider must visibly change the scene and/or the live values.
* **Correctness first** — every formula must agree with Cheng / the slides. When the book uses a
  numerical value, use it as the default parameter. Draw field shapes from the actual solution
  (closed-form or numerical), not from guesses.

## Checking your work

A dev server runs on `http://localhost:5199/` (start one with `npx vite --port 5199` if not).
Screenshots (headless Chromium, iPad landscape 1180×820 by default):

```
OUT=shots/ch4 node scripts/shots.mjs "#/example/4-10/1" "#/example/4-10/2" "#/lecture/4-7"
W=820 H=1180 OUT=shots/ch4p node scripts/shots.mjs "#/example/4-10/3"    # portrait
```

The script prints console errors and any scene error. Look at every step's screenshot: is the
picture correct, uncluttered, and does it show what the step text says? Add `@az,el` to a route
for rotated views. `node scripts/sweep.mjs` visits every page and step and reports errors.
