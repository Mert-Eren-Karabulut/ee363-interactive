// Example 6-4 (Cheng) — B of a straight wire of length 2L, (a) via A and (b) via Biot–Savart.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { COPPER } from './_a-helpers.js';

const NF = 15; // frames of the Biot–Savart sweep

export default {
  id: '6-4',
  section: '6-4',
  title: 'Straight wire of length 2L',
  source: 'book',
  statement: `A direct current $I$ flows in a straight wire of length $2L$. Find the magnetic flux density $\\mathbf{B}$ at a point located at a distance $r$ from the wire in the bisecting plane: (a) by determining the vector magnetic potential $\\mathbf{A}$ first, and (b) by applying Biot–Savart law.`,
  params: [
    { id: 'L', label: 'L', min: 0.3, max: 2, step: 0.01, value: 1.2, unit: '\\text{m}' },
    { id: 'r', label: 'r', min: 0.1, max: 2, step: 0.01, value: 0.7, unit: '\\text{m}' },
    { id: 'I', label: 'I', min: 1, max: 20, step: 1, value: 10, unit: '\\text{A}' },
  ],
  camera: { position: [3.5, -2.4, 1.3], target: [0.3, 0, 0] },

  build(k, p) {
    const { L, r } = p;
    const P = V(r, 0, 0);
    const wire = k.group(
      k.wire([[0, 0, -L], [0, 0, L]], { radius: 0.035, color: COPPER, I: 1, count: 8, dotSize: 0.05 }),
      k.label([0, 0, L + 0.18], 'I', { color: COLORS.J }),
      k.dimension([-0.25, 0, 0], [-0.25, 0, L], 'L', { color: '#444' }),
      k.dimension([-0.25, 0, -L], [-0.25, 0, 0], 'L', { color: '#444' }),
      k.line([[0, 0, 0], P], { color: '#444', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label([r / 2, 0, -0.1], 'r', { color: '#444', bg: 'none' }),
      k.sphere(P, 0.045, { color: '#222' }),
      k.label(P, 'P(r,0,0)', { offset: [34, -16], bg: 'none' }),
    );

    // (a) A ∥ a_z at P, B = ∇×A circles
    const Aval = Math.log((Math.hypot(L, r) + L) / (Math.hypot(L, r) - L)); // units μ0I/4π
    const Aarr = k.group(
      k.arrow(P, [0, 0, 0.25 + 0.18 * Aval], { color: COLORS.A, label: '\\mathbf{A}=\\mathbf{a}_zA_z', head: 0.13, labelOffset: [30, 0] }),
      ...[-0.6, 0, 0.6].map((f) => k.arrow([0, 0, f * L], [0, 0, 0.3], { color: COLORS.A, head: 0.1, shaft: 0.015 }).translateX(0.12)),
    );
    const Bval = L / (r * Math.hypot(L, r)); // units μ0I/2π
    const Bcirc = k.group(
      k.line(k.circle([0, 0, 0], r, [0, 0, 1], 96), { color: COLORS.B, width: 2.5, dashed: true, dash: 0.07, gap: 0.05 }),
      k.arrow(P, [0, 0.45, 0], { color: COLORS.B, label: '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi', head: 0.14, labelOffset: [0, 20] }),
    );

    // (b) Biot–Savart: element dz' at z', R = a_r r − a_z z', dB ∥ a_φ
    const f = (zp) => r / Math.pow(zp * zp + r * r, 1.5); // dB per dz' (μ0I/4π)
    const fmax = f(0);
    const frames = [];
    for (let j = 0; j < NF; j++) {
      const zp = -L + (2 * L * (j + 0.5)) / NF;
      const src = V(0, 0, zp);
      const R = P.clone().sub(src);
      frames.push(k.group(
        k.cylinder([0, 0, zp - L / NF], [0, 0, zp + L / NF], 0.06, { color: COLORS.diff }),
        k.label([0, 0, zp], "dz'", { color: COLORS.diff, offset: [-30, 0] }),
        k.arrow(src, R, { color: '#444', head: 0.12, shaft: 0.012 }),
        k.label(src.clone().lerp(P, 0.55), '\\mathbf{R}', { color: '#444', offset: [0, -14] }),
        k.arrow(P, [0, 0.12 + 0.55 * (f(zp) / fmax), 0], { color: COLORS.B, label: 'd\\mathbf{B}', head: 0.12, labelOffset: [12, -12] }),
      ));
    }
    const sweep = k.group(...frames);
    sweep.userData.frames = frames;
    // distribution of the contributions along the wire: dB/dz' ∝ r/(z'²+r²)^{3/2}
    const curve = k.curve((zp) => [-0.45 - 0.6 * (f(zp) / fmax), 0, zp], -L, L, 120);
    const dist = k.group(
      k.line(curve, { color: COLORS.B, width: 3 }),
      k.line([[-0.45, 0, -L], [-0.45, 0, L]], { color: '#888', width: 1.5 }),
      k.label([-1.05, 0, 0.18], '\\frac{dB}{dz\'}', { color: COLORS.B, size: 15, bg: 'none' }),
    );

    return { axes: k.axes({ length: [Math.max(1.2, r + 0.5), 1.0, L + 0.4], labels: true }), wire, Aarr, Bcirc, sweep, dist };
  },

  steps: [
    {
      title: 'Geometry (Fig. 6-5)',
      text: 'The wire must be part of a closed circuit whose rest we do not know, so Ampère’s law cannot be used. Align the segment with the $z$-axis; $P$ is at $(r,0,0)$ in the bisecting plane.',
      math: "d\\boldsymbol{\\ell}'=\\mathbf{a}_z\\,dz'",
      show: ['axes', 'wire'],
    },
    {
      title: '(a) Vector potential first',
      text: 'Every element points along $\\mathbf{a}_z$, so $\\mathbf{A}$ is along $\\mathbf{a}_z$ too. With $R=\\sqrt{z\'^2+r^2}$ in Eq. (6-27):',
      math: "\\begin{gathered}\\mathbf{A}=\\mathbf{a}_z\\frac{\\mu_0I}{4\\pi}\\int_{-L}^{L}\\frac{dz'}{\\sqrt{z'^2+r^2}} \\\\[4pt] =\\mathbf{a}_z\\frac{\\mu_0I}{4\\pi}\\ln\\frac{\\sqrt{L^2+r^2}+L}{\\sqrt{L^2+r^2}-L}\\end{gathered}",
      add: ['Aarr'],
    },
    {
      title: 'Take the curl',
      text: 'By cylindrical symmetry $\\partial A_z/\\partial\\phi=0$, so only the $\\phi$-component survives.',
      math: '\\begin{gathered}\\mathbf{B}=\\nabla\\times(\\mathbf{a}_zA_z)=-\\mathbf{a}_\\phi\\frac{\\partial A_z}{\\partial r} \\\\[4pt] =\\mathbf{a}_\\phi\\frac{\\mu_0IL}{2\\pi r\\sqrt{L^2+r^2}}\\end{gathered}',
      add: ['Bcirc'],
    },
    {
      title: 'Long wire: $r\\ll L$',
      text: 'Make $L$ large compared with $r$ with the sliders: $B$ approaches the field of an infinitely long wire (Eq. 6-11b). The live values show the ratio.',
      math: '\\mathbf{B}_\\phi\\to\\mathbf{a}_\\phi\\frac{\\mu_0I}{2\\pi r}',
      hide: ['Aarr'],
    },
    {
      title: '(b) Biot–Savart law',
      text: 'The distance vector from the source element $dz\'$ to $P$ is $\\mathbf{R}=\\mathbf{a}_rr-\\mathbf{a}_zz\'$. Every $d\\mathbf{B}$ points along $\\mathbf{a}_\\phi$; the elements near $z\'=0$ contribute most (curve on the left).',
      math: "\\begin{gathered}d\\boldsymbol{\\ell}'\\times\\mathbf{R} \\\\[4pt] =\\mathbf{a}_zdz'\\times(\\mathbf{a}_rr-\\mathbf{a}_zz')=\\mathbf{a}_\\phi\\,r\\,dz'\\end{gathered}",
      show: ['axes', 'wire', 'sweep', 'dist'],
      onEnter({ layers, k, animate }) {
        const fr = layers.sweep.userData.frames;
        const set = (j) => fr.forEach((g, i) => (g.visible = i === j));
        if (!animate) return set(Math.floor(fr.length * 0.3));
        k.tween(3.5, (u) => set(Math.min(fr.length - 1, Math.floor(u * fr.length))), { ease: 'linear' });
      },
    },
    {
      title: 'Integrate along the wire',
      text: 'The same result as in (a).',
      math: "\\begin{gathered}\\mathbf{B}=\\int d\\mathbf{B}=\\mathbf{a}_\\phi\\frac{\\mu_0I}{4\\pi}\\int_{-L}^{L}\\frac{r\\,dz'}{(z'^2+r^2)^{3/2}} \\\\[4pt] =\\mathbf{a}_\\phi\\frac{\\mu_0IL}{2\\pi r\\sqrt{L^2+r^2}}\\end{gathered}",
      show: ['axes', 'wire', 'Bcirc', 'dist'],
    },
  ],

  results(p) {
    const { L, r, I } = p;
    const A = ((MU0 * I) / (4 * Math.PI)) * Math.log((Math.hypot(L, r) + L) / (Math.hypot(L, r) - L));
    const B = (MU0 * I * L) / (2 * Math.PI * r * Math.hypot(L, r));
    const Binf = (MU0 * I) / (2 * Math.PI * r);
    return [
      { label: 'A_z(P)', value: fmtSI(A, 'Wb/m') },
      { label: 'B_\\phi(P)', value: fmtSI(B, 'T') },
      { label: 'B_\\phi/B_\\infty=L/\\sqrt{L^2+r^2}', value: fmt(B / Binf, 3) },
    ];
  },

  answer: '$$\\mathbf{B}=\\mathbf{a}_\\phi\\frac{\\mu_0IL}{2\\pi r\\sqrt{L^2+r^2}}\\qquad\\xrightarrow{\\ r\\ll L\\ }\\qquad\\mathbf{a}_\\phi\\frac{\\mu_0I}{2\\pi r}$$',
};
