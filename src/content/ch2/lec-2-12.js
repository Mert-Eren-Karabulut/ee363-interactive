// Lecture 2-12 — Helmholtz's theorem: F = F_i + F_s = −∇V + ∇×A.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { grid, numDiv, numCurl } from './_helpers.js';

const A2 = 0.12; // core size² of the sources
const SRC = V(-0.8, 0, 0); // flow source (divergence) centre
const VTX = V(0.8, 0, 0); // vortex source (curl) centre

const Fi = (g) => (q) => { const d = q.clone().sub(SRC).setZ(0); return d.multiplyScalar(g / (d.lengthSq() + A2)); };
const Fs = (G) => (q) => { const d = q.clone().sub(VTX).setZ(0); return V(-d.y, d.x, 0).multiplyScalar(G / (d.lengthSq() + A2)); };

export default {
  section: '2-12',
  title: "Helmholtz's Theorem",
  statement: `Vector fields can be classified by their divergence and curl:

- $\\nabla\\cdot\\mathbf{F}=0,\\ \\nabla\\times\\mathbf{F}=0$: solenoidal **and** irrotational — static $\\mathbf{E}$ in a charge-free region.
- $\\nabla\\cdot\\mathbf{F}=0,\\ \\nabla\\times\\mathbf{F}\\ne0$: solenoidal — steady $\\mathbf{B}$ in a current-carrying conductor.
- $\\nabla\\times\\mathbf{F}=0,\\ \\nabla\\cdot\\mathbf{F}\\ne0$: irrotational — static $\\mathbf{E}$ in a charged region.
- both nonzero — $\\mathbf{E}$ in a charged medium with a time-varying magnetic field.

**Helmholtz's theorem:** a vector field is determined to within an additive constant if both its divergence and its curl are specified everywhere. It splits into an irrotational part and a solenoidal part.

Here a *flow source* $g$ (red core, left) and a *vortex source* $G$ (violet core, right) generate the field. Set their strengths with the sliders.`,
  keyEquations: [
    { tex: '\\mathbf{F}=\\mathbf{F}_i+\\mathbf{F}_s', note: 'irrotational + solenoidal parts (2-153)' },
    { tex: '\\nabla\\times\\mathbf{F}_i=0,\\quad \\nabla\\cdot\\mathbf{F}_i=g', note: '(2-154)' },
    { tex: '\\nabla\\cdot\\mathbf{F}_s=0,\\quad \\nabla\\times\\mathbf{F}_s=\\mathbf{G}', note: '(2-155)' },
    { tex: '\\mathbf{F}=-\\nabla V+\\nabla\\times\\mathbf{A}', note: 'scalar and vector potentials (2-160)' },
  ],
  params: [
    { id: 'g', label: 'g', min: -1, max: 1, step: 0.05, value: 1, hint: 'flow-source strength' },
    { id: 'G', label: 'G', min: -1, max: 1, step: 0.05, value: 1, hint: 'vortex-source strength' },
  ],
  camera: { position: [0, -3.6, 5.2], target: [0, 0, 0] },

  build(k, p) {
    const fi = Fi(p.g), fs = Fs(p.G);
    const F = (q) => fi(q).add(fs(q));
    const pts = grid(linspace(-2.2, 2.2, 13), linspace(-1.7, 1.7, 10), [0]);
    const bounds = [[-2.6, -2.0, -0.1], [2.6, 2.0, 0.1]];
    const circSeeds = (c, r, n) => Array.from({ length: n }, (_, i) => c.clone().add(V(r * Math.cos((2 * Math.PI * (i + 0.5)) / n), r * Math.sin((2 * Math.PI * (i + 0.5)) / n), 0)));

    const coreSrc = k.disk(SRC.clone().setZ(-0.01), 0.33, [0, 0, 1], { color: p.g >= 0 ? COLORS.pos : COLORS.neg, opacity: 0.18 + 0.4 * Math.abs(p.g), depthWrite: false });
    const coreVtx = k.disk(VTX.clone().setZ(-0.01), 0.33, [0, 0, 1], { color: COLORS.M, opacity: 0.18 + 0.4 * Math.abs(p.G), depthWrite: false });
    const cores = k.group(coreSrc, coreVtx,
      k.label(SRC.clone().add(V(0, -0.5, 0)), 'g=\\nabla\\cdot\\mathbf{F}', { color: COLORS.pos, size: 15 }),
      k.label(VTX.clone().add(V(0, -0.5, 0)), '\\mathbf{G}=\\nabla\\times\\mathbf{F}', { color: COLORS.M, size: 15 }));

    const lineOpts = { width: 2.4, step: 0.03, maxSteps: 500, arrows: 2, bounds, closeLoops: true };
    // built by functions: an Object3D has only one parent, so each layer needs its own copy
    const iLines = () => (Math.abs(p.g) > 0.01 ? k.fieldLines(fi, circSeeds(SRC, 0.25, 14), { ...lineOpts, color: COLORS.E, direction: p.g > 0 ? 'forward' : 'backward' }) : k.group());
    const sLines = () => (Math.abs(p.G) > 0.01 ? k.fieldLines(fs, [0.2, 0.45, 0.75, 1.1, 1.5].map((r) => VTX.clone().add(V(r, 0, 0))), { ...lineOpts, color: COLORS.M, arrows: 3 }) : k.group());
    const seedsF = [...circSeeds(SRC, 0.25, 12), ...[0.35, 0.8, 1.3].map((r) => VTX.clone().add(V(0, r, 0)))];
    const sumLines = k.fieldLines(F, seedsF, { ...lineOpts, color: '#212529', direction: 'both' });

    return {
      cores,
      Fi: k.group(k.vectorField(fi, pts, { color: COLORS.E, scale: 0.28, mode: 'log', max: 0.4, opacity: 0.7 }), iLines(),
        k.label(V(-2.2, 1.85, 0), '\\mathbf{F}_i=-\\nabla V', { color: COLORS.E })),
      Fs: k.group(k.vectorField(fs, pts, { color: COLORS.M, scale: 0.28, mode: 'log', max: 0.4, opacity: 0.7 }), sLines(),
        k.label(V(2.2, 1.85, 0), '\\mathbf{F}_s=\\nabla\\times\\mathbf{A}', { color: COLORS.M })),
      FiLines: k.group(iLines(), k.label(V(-2.2, 1.85, 0), '\\mathbf{F}_i=-\\nabla V', { color: COLORS.E })),
      FsLines: k.group(sLines(), k.label(V(2.2, 1.85, 0), '\\mathbf{F}_s=\\nabla\\times\\mathbf{A}', { color: COLORS.M })),
      F: k.group(k.vectorField(F, pts, { color: '#495057', scale: 0.28, mode: 'log', max: 0.4, opacity: 0.8 }), sumLines,
        k.label(V(0, 1.85, 0), '\\mathbf{F}=\\mathbf{F}_i+\\mathbf{F}_s', { color: '#212529' })),
    };
  },

  steps: [
    {
      title: 'A general field',
      text: 'This field has both a nonzero divergence (left core) and a nonzero curl (right core). Its lines spread out *and* swirl.',
      show: ['F', 'cores'],
      view: 'home',
    },
    {
      title: 'Irrotational part $\\mathbf{F}_i$',
      text: 'Produced by the flow source $g$. It is curl-free, so it is the gradient of a scalar potential $V$ (Identity I).',
      math: '\\begin{gathered}\\nabla\\times\\mathbf{F}_i=0,\\quad \\nabla\\cdot\\mathbf{F}_i=g\\\\ \\Rightarrow\\ \\mathbf{F}_i=-\\nabla V\\end{gathered}',
      show: ['Fi', 'cores'],
    },
    {
      title: 'Solenoidal part $\\mathbf{F}_s$',
      text: 'Produced by the vortex source $\\mathbf{G}$. It is divergence-free, so it is the curl of a vector potential $\\mathbf{A}$ (Identity II). Its lines close on themselves.',
      math: '\\begin{gathered}\\nabla\\cdot\\mathbf{F}_s=0,\\quad \\nabla\\times\\mathbf{F}_s=\\mathbf{G}\\\\ \\Rightarrow\\ \\mathbf{F}_s=\\nabla\\times\\mathbf{A}\\end{gathered}',
      show: ['Fs', 'cores'],
    },
    {
      title: 'The sum: Helmholtz’s theorem',
      text: 'Specifying $g=\\nabla\\cdot\\mathbf{F}$ and $\\mathbf{G}=\\nabla\\times\\mathbf{F}$ everywhere (and the behaviour at infinity or on a boundary) determines $\\mathbf{F}$. Try $G=0$ (purely irrotational) or $g=0$ (purely solenoidal).',
      math: '\\mathbf{F}=-\\nabla V+\\nabla\\times\\mathbf{A}',
      show: ['F', 'cores'],
    },
    {
      title: 'Why it matters',
      text: 'Electromagnetics is built on this idea: the postulates of each chapter specify the **divergence and the curl** of $\\mathbf{E}$ (or $\\mathbf{B}$). Electrostatics: $\\nabla\\cdot\\mathbf{E}=\\rho_v/\\epsilon_0$, $\\nabla\\times\\mathbf{E}=0$. Magnetostatics: $\\nabla\\cdot\\mathbf{B}=0$, $\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}$.',
      show: ['FiLines', 'FsLines', 'cores'],
    },
  ],

  results(p) {
    const F = (q) => Fi(p.g)(q).add(Fs(p.G)(q));
    const r = (x) => fmt(Math.round(x * 1000) / 1000 + 0);
    return [
      { label: '\\nabla\\cdot\\mathbf{F}\\ \\text{at left core}', value: r(numDiv(F, SRC)) },
      { label: '(\\nabla\\times\\mathbf{F})_z\\ \\text{at left core}', value: r(numCurl(F, SRC).z) },
      { label: '\\nabla\\cdot\\mathbf{F}\\ \\text{at right core}', value: r(numDiv(F, VTX)) },
      { label: '(\\nabla\\times\\mathbf{F})_z\\ \\text{at right core}', value: r(numCurl(F, VTX).z) },
    ];
  },
};
