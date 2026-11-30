// Lecture 6-2 — Fundamental postulates of magnetostatics in free space.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { wireB, ampPath, COPPER } from './_a-helpers.js';

const ZP = 0.35; // height of the Ampèrian paths
const irregular = (d) => (t) => {
  const r = 0.95 + 0.25 * Math.sin(3 * t) + 0.12 * Math.cos(5 * t);
  return [d + r * Math.cos(t), r * Math.sin(t), ZP + 0.18 * Math.sin(2 * t)];
};

/** ∮ B·dℓ / (μ0 I) for a parametrised closed path (B in units μ0 I / 2π). */
function circulation(f) {
  const B = wireB();
  const n = 720;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const a = V(...f((2 * Math.PI * i) / n)), b = V(...f((2 * Math.PI * (i + 1)) / n));
    const m = a.clone().add(b).multiplyScalar(0.5);
    s += B(m).dot(b.clone().sub(a));
  }
  return s / (2 * Math.PI);
}

export default {
  section: '6-2',
  title: 'Fundamental Postulates of Magnetostatics in Free Space',
  statement: `A charge $q$ moving with velocity $\\mathbf{u}$ in a magnetic field feels the force $\\mathbf{F}_m=q\\mathbf{u}\\times\\mathbf{B}$; this defines the **magnetic flux density** $\\mathbf{B}$ (Wb/m² = T).

Magnetostatics in free space rests on two postulates: $\\mathbf{B}$ has **no divergence** (no magnetic charges — flux lines always close on themselves) and its **curl** is $\\mu_0\\mathbf{J}$, which gives Ampère's circuital law.

Move the irregular path $C_2$ with the slider $d$ and watch its circulation.`,
  keyEquations: [
    { tex: '\\mathbf{F}=q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B})', note: "Lorentz's force equation (N)" },
    { tex: '\\nabla\\cdot\\mathbf{B}=0\\quad\\Longleftrightarrow\\quad\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0', note: 'no magnetic flow sources — law of conservation of magnetic flux' },
    { tex: '\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}\\quad\\Longleftrightarrow\\quad\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=\\mu_0 I', note: "Ampère's circuital law; $C$ and $I$ follow the right-hand rule" },
    { tex: '\\mu_0=4\\pi\\times10^{-7}\\ \\mathrm{H/m}', note: 'permeability of free space' },
  ],
  params: [
    { id: 'd', label: 'd', min: 0, max: 2.4, step: 0.01, value: 0, hint: 'shift of path C₂' },
  ],
  camera: { position: [4.4, -4.6, 3.0], target: [0, 0, 0.1] },

  build(k, p) {
    const B = wireB();
    const wire = k.group(
      k.wire([[0, 0, -1.7], [0, 0, 1.7]], { radius: 0.05, color: COPPER, I: 1, count: 9, dotSize: 0.06 }),
      k.label([0, 0, 1.95], 'I', { color: COLORS.J }),
    );
    const lines = k.group(
      ...[-0.9, 0.35, 1.3].map((z) => k.fieldLines(B, [0.45, 0.85, 1.35].map((r) => [r, 0, z]), { color: COLORS.B, width: 2.6, arrows: 3, step: 0.03, maxSteps: 900 })),
      k.label([-0.95 * Math.SQRT1_2, -0.95 * Math.SQRT1_2, -0.9], '\\mathbf{B}', { color: COLORS.B }),
    );

    // closed surface beside the wire: flux enters on one side and leaves on the other
    const c = V(1.25, 0.25, 0.35), R = 0.42;
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const th = (Math.PI * (i + 0.5)) / 7;
      const n = Math.max(3, Math.round(12 * Math.sin(th)));
      for (let j = 0; j < n; j++) {
        const ph = (2 * Math.PI * j) / n;
        pts.push(c.clone().add(V(R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph), R * Math.cos(th))));
      }
    }
    const surf = k.group(
      k.sphere(c, R, { color: COLORS.gauss, opacity: 0.25 }),
      k.vectorField(B, pts, { color: COLORS.B, scale: 0.3, mode: 'log' }),
      k.label(c.clone().add(V(0.35, 0, 0.62)), '\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0', { color: COLORS.gauss }),
    );

    const C1 = k.circle([0, 0, ZP], 0.95, [0, 0, 1], 120);
    const pathC = k.group(ampPath(k, C1), k.label([0.95 * Math.cos(-0.7), 0.95 * Math.sin(-0.7), ZP], 'C', { color: COLORS.amp, offset: [18, 10] }),
      k.disk([0, 0, ZP], 0.95, [0, 0, 1], { color: COLORS.amp, opacity: 0.08 }));
    const f2 = irregular(p.d);
    const pathC2 = k.group(ampPath(k, k.curve(f2, 0, 2 * Math.PI, 200)), k.label(f2(-0.5 * Math.PI), 'C_2', { color: COLORS.amp, offset: [0, 18] }));
    const dl = (() => {
      const t = 0.25 * Math.PI, a = V(...f2(t)), b = V(...f2(t + 0.05));
      return k.arrow(a, b.sub(a).normalize().multiplyScalar(0.4), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}', head: 0.12, shaft: 0.018 });
    })();

    // Fig. 6-1: successive division of a bar magnet (placed to the left)
    const bar = (x, z0, z1) => {
      const zm = (z0 + z1) / 2;
      return k.group(
        k.box([x - 0.16, -0.16, zm], [x + 0.16, 0.16, z1], { color: COLORS.pos }),
        k.box([x - 0.16, -0.16, z0], [x + 0.16, 0.16, zm], { color: COLORS.neg }),
        k.label([x, -0.17, z1 - 0.12], 'N', { plain: true, bg: 'none', cls: 'sign', occlude: true }),
        k.label([x, -0.17, z0 + 0.12], 'S', { plain: true, bg: 'none', cls: 'sign', occlude: true }),
      );
    };
    const X0 = -3.4;
    const magnets = k.group(
      bar(X0, -1.2, 1.2),
      bar(X0 + 0.8, 0.05, 1.2), bar(X0 + 0.8, -1.2, -0.05),
      ...[0, 1, 2, 3].map((i) => bar(X0 + 1.6, -1.2 + i * 0.6 + 0.03, -1.2 + (i + 1) * 0.6 - 0.03)),
      k.label([X0 + 0.8, 0, -1.55], '\\text{cut again and again: always N and S}', { color: '#444', size: 15 }),
    );

    return {
      axes: k.axes({ length: 1.7, labels: true }),
      wire, lines, surf, pathC, pathC2: k.group(pathC2, dl), magnets,
    };
  },

  steps: [
    {
      title: 'Magnetic flux density $\\mathbf{B}$',
      text: 'A steady current $I$ along the $z$-axis. The flux lines of $\\mathbf{B}$ are circles around the wire: they have no beginning and no end.',
      math: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}',
      show: ['axes', 'wire', 'lines'],
    },
    {
      title: 'First postulate: $\\nabla\\cdot\\mathbf{B}=0$',
      text: 'Every flux line that enters a closed surface also leaves it. The net outward flux is zero: there are no magnetic flow sources (no magnetic charges).',
      math: '\\nabla\\cdot\\mathbf{B}=0\\;\\xrightarrow{\\text{div. thm.}}\\;\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0',
      add: ['surf'],
      style: { lines: { opacity: 0.45 } },
      view: { position: [3.4, -3.6, 2.4], target: [0.9, 0, 0.3] },
    },
    {
      title: 'Magnetic poles cannot be isolated',
      text: 'Cut a bar magnet: each piece again has a north and a south pole. Down to atomic size, every magnet is a dipole. Flux lines leave the N end, return to the S end outside, and close *inside* the magnet.',
      show: ['magnets'],
      view: { position: [-2.6, -6.2, 0.6], target: [-2.6, 0, -0.1] },
    },
    {
      title: 'Second postulate: $\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}$',
      text: 'Integrate over an open surface $S$ bounded by $C$ and use Stokes’s theorem. Fingers along $C$, thumb along $I$ (right-hand rule).',
      math: '\\begin{gathered}\\int_S(\\nabla\\times\\mathbf{B})\\cdot d\\mathbf{s} \\\\[4pt] =\\mu_0\\int_S\\mathbf{J}\\cdot d\\mathbf{s}\\;\\Rightarrow\\;\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=\\mu_0 I\\end{gathered}',
      show: ['axes', 'wire', 'lines', 'pathC'],
      view: 'home',
    },
    {
      title: 'Any path around the current',
      text: 'The circulation depends only on the current *through* the path, not on its shape. Drag $d$: while $C_2$ encloses the wire the circulation is $\\mu_0 I$; once the wire is outside, it is $0$.',
      math: '\\oint_{C_2}\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=\\begin{cases}\\mu_0 I & \\text{wire inside } C_2\\\\ 0 & \\text{wire outside}\\end{cases}',
      hide: ['pathC', 'lines'],
      add: ['pathC2'],
      view: { position: [2.6, -4.8, 5.0], target: [0.6, 0, 0.2] },
    },
    {
      title: 'When is Ampère’s law useful?',
      text: 'When symmetry gives a path on which $\\mathbf{B}$ is tangential and constant in magnitude — then $\\oint\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=B\\,\\ell$ and $B=\\mu_0 I/\\ell$. Here, a circle of radius $r$ gives $B_\\phi=\\mu_0I/2\\pi r$.',
      math: '\\begin{gathered}\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=2\\pi r B_\\phi \\\\[4pt] =\\mu_0 I\\;\\Rightarrow\\;B_\\phi=\\frac{\\mu_0 I}{2\\pi r}\\end{gathered}',
      show: ['axes', 'wire', 'lines', 'pathC'],
      view: 'home',
    },
  ],

  results(p) {
    const c1 = circulation((t) => [0.95 * Math.cos(t), 0.95 * Math.sin(t), ZP]);
    const c2 = circulation(irregular(p.d));
    const f = (x) => (Math.abs(x) < 1e-4 ? '0' : Math.abs(x - 1) < 1e-4 ? '\\mu_0 I' : `${fmt(x, 3)}\\,\\mu_0 I`);
    return [
      { label: '\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}', value: f(c1) },
      { label: '\\oint_{C_2}\\mathbf{B}\\cdot d\\boldsymbol{\\ell}', value: f(c2) },
    ];
  },
};
