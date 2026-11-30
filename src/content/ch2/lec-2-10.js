// Lecture 2-10 — Stokes's theorem: any open surface with the same rim carries the same flux of curl A.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface, pathArrows, lineIntegral } from './_helpers.js';

// A = a_x(−y + z²) + a_y x + a_z xy  →  ∇×A = a_x x + a_y(2z − y) + a_z 2
const A = (q) => V(-q.y + q.z * q.z, q.x, q.x * q.y);
const curlA = (q) => V(q.x, 2 * q.z - q.y, 2);

// dome over the unit circle: p(θ,φ) = (sinθ cosφ, sinθ sinφ, h cosθ), θ ∈ [0, π/2]
const S = (h, t, f) => V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), h * Math.cos(t));
const Nrm = (h, t, f) => V(h * Math.sin(t) ** 2 * Math.cos(f), h * Math.sin(t) ** 2 * Math.sin(f), Math.sin(t) * Math.cos(t)); // ∂p/∂θ × ∂p/∂φ

function surfaceFlux(h, nt = 60, nf = 120) {
  let s = 0;
  const dt = Math.PI / 2 / nt, df = (2 * Math.PI) / nf;
  for (let i = 0; i < nt; i++) for (let j = 0; j < nf; j++) {
    const t = (i + 0.5) * dt, f = (j + 0.5) * df;
    s += curlA(S(h, t, f)).dot(Nrm(h, t, f)) * dt * df;
  }
  return s;
}

export default {
  section: '2-10',
  title: "Stokes's Theorem",
  statement: `The surface integral of the curl of a vector field over an **open** surface equals the closed line integral of the vector along the contour bounding the surface:

$$\\int_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}.$$

Here $C$ is the unit circle in the $xy$-plane and $\\mathbf{A}=\\mathbf{a}_x(z^2-y)+\\mathbf{a}_yx+\\mathbf{a}_zxy$, so $\\nabla\\times\\mathbf{A}=\\mathbf{a}_xx+\\mathbf{a}_y(2z-y)+\\mathbf{a}_z2$. The slider $h$ changes the surface — from a flat disk ($h=0$) through a hemisphere ($h=1$) to a tall dome — while its rim stays $C$.`,
  keyEquations: [
    { tex: '\\int_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', note: "Stokes's theorem (2-143); $d\\boldsymbol{\\ell}$ and $d\\mathbf{s}$ follow the right-hand rule" },
    { tex: '(\\nabla\\times\\mathbf{A})_j\\cdot(\\Delta\\mathbf{s}_j)=\\oint_{C_j}\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', note: 'one small cell (2-140)' },
    { tex: '\\oint_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=0', note: 'closed surface: no rim (2-144)' },
  ],
  params: [
    { id: 'h', label: 'h', min: 0, max: 1.6, step: 0.01, value: 1.0, hint: 'height of the surface' },
  ],
  camera: { position: [3.6, -3.8, 2.8], target: [0, 0, 0.4] },

  build(k, p) {
    const h = p.h;
    const rim = k.circle([0, 0, 0], 1, [0, 0, 1], 120);
    const contour = k.group(
      k.line(rim, { color: COLORS.amp, width: 5 }),
      pathArrows(k, rim, [0.06, 0.31, 0.56, 0.81], { color: COLORS.amp, size: 0.16 }),
      k.label(V(0.72, -0.85, 0), 'C', { color: COLORS.amp }),
    );
    // A along C
    const Aon = [];
    for (let i = 0; i < 12; i++) {
      const f = (2 * Math.PI * i) / 12 + 0.13;
      const q = V(Math.cos(f), Math.sin(f), 0);
      Aon.push(k.arrow(q, A(q).multiplyScalar(0.38), { color: COLORS.H, shaft: 0.02, head: 0.1 }));
    }
    const Aalong = k.group(...Aon, k.label(V(1.25, 0.6, 0), '\\mathbf{A}', { color: COLORS.H }));

    // the surface coloured by (∇×A)·a_n
    const surf = paramSurface(k, (t, f) => S(h, t, f), [0.001, Math.PI / 2], [0, 2 * Math.PI], [24, 72], {
      opacity: 0.72, depthWrite: false, map: 'diverging', range: [-2.6, 2.6],
      colorFn: (q, t, f) => { const n = Nrm(h, t, f); const L = n.length(); return L < 1e-9 ? 2 : curlA(q).dot(n) / L; },
    });
    k.legend('diverging', [-2.6, 2.6], '(\\nabla\\times\\mathbf{A})\\cdot\\mathbf{a}_n', { layer: 'surface' });
    const top = S(h, 0.001, 0);
    const surface = k.group(surf,
      k.arrow(top, V(0, 0, 0.5), { color: COLORS.normal, shaft: 0.02, head: 0.1, label: 'd\\mathbf{s}' }),
      k.label(S(h, 0.9, -1.0), 'S', { color: '#222' }),
    );

    // grid of cells on the surface
    const gl = [];
    const NT = 5, NF = 12;
    for (let i = 1; i < NT; i++) { const t = (i * Math.PI) / 2 / NT; gl.push(k.line(k.curve((f) => S(h, t, f), 0, 2 * Math.PI, 72), { color: '#555', width: 1.2, opacity: 0.8 })); }
    for (let j = 0; j < NF; j++) { const f = (j * 2 * Math.PI) / NF; gl.push(k.line(k.curve((t) => S(h, t, f), 0, Math.PI / 2, 30), { color: '#555', width: 1.2, opacity: 0.8 })); }
    // little circulations in three neighbouring cells (inset, lifted slightly along the normal)
    const cellLoops = [];
    for (const [i, j] of [[2, 10], [3, 10], [2, 11]]) {
      const t0 = (i * Math.PI) / 2 / NT, t1 = ((i + 1) * Math.PI) / 2 / NT, f0 = (j * 2 * Math.PI) / NF, f1 = ((j + 1) * 2 * Math.PI) / NF;
      const m = 0.18; // inset
      const ta = t0 + m * (t1 - t0), tb = t1 - m * (t1 - t0), fa = f0 + m * (f1 - f0), fb = f1 - m * (f1 - f0);
      const lift = (q, t, f) => q.add(Nrm(h, t, f).normalize().multiplyScalar(0.02));
      const seg = (n, g) => Array.from({ length: n + 1 }, (_, s) => g(s / n));
      // counter-clockwise about the outward normal: θ increasing is "down", φ increasing is "sideways"
      const pts = [
        ...seg(8, (u) => lift(S(h, tb, fa + (fb - fa) * u), tb, fa + (fb - fa) * u)),
        ...seg(8, (u) => lift(S(h, tb - (tb - ta) * u, fb), tb - (tb - ta) * u, fb)),
        ...seg(8, (u) => lift(S(h, ta, fb - (fb - fa) * u), ta, fb - (fb - fa) * u)),
        ...seg(8, (u) => lift(S(h, ta + (tb - ta) * u, fa), ta + (tb - ta) * u, fa)),
      ];
      cellLoops.push(k.line(pts, { color: COLORS.amp, width: 3 }), pathArrows(k, pts, [0.125, 0.375, 0.625, 0.875], { color: COLORS.amp, size: 0.08 }));
    }
    const cells = k.group(...gl, ...cellLoops);

    // curl arrows on the surface
    const ca = [];
    for (const [t, f] of [[0.01, 0], [0.7, 0.5], [0.7, 2.6], [0.7, 4.7], [1.25, 1.5], [1.25, 3.6], [1.25, 5.7]]) {
      const q = S(h, t, f);
      ca.push(k.arrow(q, curlA(q).multiplyScalar(0.2), { color: COLORS.M, shaft: 0.018, head: 0.09 }));
    }
    const curlArrows = k.group(...ca, k.label(S(h, 0.7, 0.5).add(curlA(S(h, 0.7, 0.5)).multiplyScalar(0.22)), '\\nabla\\times\\mathbf{A}', { color: COLORS.M, offset: [30, 0] }));

    // closed surface = dome + flat disk with outward normals
    const closed = k.group(
      k.disk([0, 0, 0], 1, [0, 0, 1], { color: '#868e96', opacity: 0.55, depthWrite: false }),
      k.line(k.circle([0, 0, 0], 1), { color: '#495057', width: 2 }),
      k.arrow(V(0.3, -0.3, 0), V(0, 0, -0.5), { color: COLORS.normal, shaft: 0.02, head: 0.1, label: '\\mathbf{a}_n', labelOffset: [0, 20] }),
    );

    return { axes: k.axes({ length: 1.7 }), contour, Aalong, surface, cells, curlArrows, closed };
  },

  steps: [
    {
      title: 'An open surface and its rim',
      text: 'The contour $C$ bounds the open surface $S$. Travel around $C$ counter-clockwise (seen from above): by the right-hand rule $d\\mathbf{s}$ points out of the convex side, upward.',
      show: ['axes', 'contour', 'surface'],
      view: 'home',
    },
    {
      title: 'Circulation along $C$',
      text: 'On $C$: $z=0$, $x=\\cos\\phi$, $y=\\sin\\phi$ and $d\\boldsymbol{\\ell}=\\mathbf{a}_\\phi\\,d\\phi$, so $\\mathbf{A}\\cdot d\\boldsymbol{\\ell}=(\\sin^2\\phi+\\cos^2\\phi)\\,d\\phi$. ($\\mathbf{A}$ in teal.)',
      math: '\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}=\\int_0^{2\\pi}d\\phi=2\\pi',
      show: ['axes', 'contour', 'Aalong'],
      view: 'top',
    },
    {
      title: 'Divide $S$ into small cells',
      text: 'For each cell, $(\\nabla\\times\\mathbf{A})\\cdot\\Delta\\mathbf{s}_j$ is its own small circulation. Neighbouring cells traverse their **common edge in opposite directions**, so those parts cancel. Only the outer edges — the contour $C$ — survive.',
      math: '\\sum_j(\\nabla\\times\\mathbf{A})_j\\cdot\\Delta\\mathbf{s}_j=\\sum_j\\oint_{C_j}\\mathbf{A}\\cdot d\\boldsymbol{\\ell}',
      show: ['axes', 'contour', 'surface', 'cells'],
      view: { position: [3.7, -1.4, 2.6], target: [0.2, -0.2, 0.6] },
    },
    {
      title: "Stokes's theorem",
      text: 'The colour on $S$ is $(\\nabla\\times\\mathbf{A})\\cdot\\mathbf{a}_n$; its integral over $S$ equals the circulation around $C$.',
      math: '\\int_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}',
      show: ['axes', 'contour', 'surface', 'curlArrows'],
      view: 'home',
    },
    {
      title: 'Same rim, any surface',
      text: 'Drag $h$: the disk, the hemisphere and the tall dome are very different surfaces and $(\\nabla\\times\\mathbf{A})\\cdot\\mathbf{a}_n$ is distributed differently on each, but the flux of $\\nabla\\times\\mathbf{A}$ is always $2\\pi$ — it depends only on $C$.',
      show: ['axes', 'contour', 'surface', 'curlArrows'],
    },
    {
      title: 'Closed surface: no rim',
      text: 'Close the dome with the flat disk. With outward normals the disk gives $-2\\pi$ and the dome $+2\\pi$: the net flux of $\\nabla\\times\\mathbf{A}$ out of any closed surface is zero.',
      math: '\\oint_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}=0',
      show: ['axes', 'surface', 'closed', 'curlArrows'],
      view: { position: [3.2, -3.2, -2.4], target: [0, 0, 0.3] },
    },
  ],

  results(p) {
    const rim = [];
    for (let i = 0; i <= 720; i++) { const f = (2 * Math.PI * i) / 720; rim.push(V(Math.cos(f), Math.sin(f), 0)); }
    const line = lineIntegral(A, rim);
    const surf = surfaceFlux(p.h);
    return [
      { label: '\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', value: fmt(line, 4) },
      { label: '\\int_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}', value: fmt(surf, 4) },
      { label: '2\\pi', value: fmt(2 * Math.PI, 4) },
    ];
  },
};
