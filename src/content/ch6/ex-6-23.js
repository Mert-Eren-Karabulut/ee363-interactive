// Example 6-23 (Cheng) — lifting force of an electromagnet by virtual displacement.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI, MU0 } from '../../engine/math.js';

const W = 0.4;   // leg width (scene)
const XL = 1.2;  // half-width of the core
const D = 0.25;  // half-depth (y in the scene)

export default {
  id: '6-23',
  section: '6-13.3',
  title: 'Lifting force of an electromagnet',
  source: 'book',
  statement: `In the electromagnet shown, a current $I$ in an $N$-turn coil produces a flux $\\Phi$ in the magnetic circuit. The cross-sectional area of the core is $S$. Determine the lifting force on the armature.

(Cheng measures the gap length $y$ downward, so $-\\mathbf{a}_y$ points from the armature toward the core.)`,
  params: [
    { id: 'B', label: 'B', min: 0.1, max: 1.8, step: 0.05, value: 1.0, unit: '\\text{T}', hint: 'flux density in the gaps' },
    { id: 'S', label: 'S', min: 1, max: 50, step: 1, value: 10, unit: '\\text{cm}^2' },
    { id: 'y', label: 'y', min: 0.5, max: 6, step: 0.1, value: 2, unit: '\\text{mm}', hint: 'gap length (drawn exaggerated)' },
  ],
  camera: { position: [0.9, -6.0, 1.0], target: [0, 0, 0.2] },

  build(k, p) {
    const g = 0.08 + p.y * 0.06; // drawn gap
    const core = k.group(
      k.box([-XL, -D, 0.8], [XL, D, 0.8 + W], { color: '#a1887f' }),
      k.box([-XL, -D, 0], [-XL + W, D, 0.8], { color: '#a1887f' }),
      k.box([XL - W, -D, 0], [XL, D, 0.8], { color: '#a1887f' }),
    );
    const zc = 0.8 + W / 2;
    const coilPts = [];
    for (let i = 0; i <= 12 * 36; i++) {
      const t = i / (12 * 36), ph = 2 * Math.PI * 12 * t;
      coilPts.push(V(-0.55 + 1.1 * t, (D + 0.05) * Math.cos(ph), zc + (W / 2 + 0.05) * Math.sin(ph)));
    }
    const coil = k.group(
      k.tube(coilPts, { radius: 0.02, color: '#b5651d' }),
      k.flow(coilPts, { I: 1, count: 40, size: 0.028, speed: 1 }),
      k.label([0, -D - 0.1, zc + W / 2 + 0.25], 'N\\ \\text{turns},\\ I', { color: '#8a4b12' }),
    );
    const arm = (dz, o = {}) => k.box([-XL, -D, -g - W - dz], [XL, D, -g - dz], { color: o.color ?? '#7d6b5d', opacity: o.opacity ?? 1 });
    const armature = k.group(arm(0), k.label([0, -D, -g - W / 2], '\\text{armature}', { color: '#fff', bg: 'none', size: 15, occlude: true }));
    const dy = 0.12;
    const moved = k.group(
      k.box([-XL, -D, -g - W - dy], [XL, D, -g - dy], { color: '#7d6b5d', opacity: 0.25 }),
      k.arrow([XL + 0.25, 0, -g], [0, 0, -dy - 0.05], { color: '#333', head: 0.08, shaft: 0.012 }),
      k.label([XL + 0.3, 0, -g - dy / 2], 'dy', { color: '#333', offset: [18, 0] }),
    );
    const gaps = k.group(
      ...[-XL + W / 2, XL - W / 2].map((x) => k.box([x - W / 2, -D, -g], [x + W / 2, D, 0], { color: '#ffffff', opacity: 0.35 })),
      k.dimension([-XL - 0.15, 0, -g], [-XL - 0.15, 0, 0], '', { color: '#444' }),
      k.label([-XL - 0.25, 0, -g / 2], 'y', { color: '#444', offset: [-12, 0] }),
      k.arrow([XL + 0.6, 0, 0.5], [0, 0, -0.5], { color: '#444', label: 'y', head: 0.1, shaft: 0.012, labelOffset: [16, 0] }),
      k.label([XL - W / 2, -D, -g / 2], 'S', { color: '#333', size: 14, offset: [30, 0] }),
    );
    const extra = k.group(...[-XL + W / 2, XL - W / 2].map((x) => k.box([x - W / 2, -D - 0.005, -g - dy], [x + W / 2, D + 0.005, -g], { color: COLORS.diff, opacity: 0.7 })),
      k.label([0, -D, -g - dy / 2], '2\\,S\\,dy', { color: COLORS.diff, offset: [0, 0] }));
    // flux path (mean path)
    const zb = -g - W / 2;
    const path = [V(-XL + W / 2, 0, zc), V(XL - W / 2, 0, zc), V(XL - W / 2, 0, zb), V(-XL + W / 2, 0, zb), V(-XL + W / 2, 0, zc)];
    const flux = k.group(
      k.line(path.map((q) => q.clone().add(V(0, -D - 0.01, 0))), { color: COLORS.B, width: 3, dashed: true, dash: 0.08, gap: 0.05 }),
      k.arrow(V(XL - W / 2, -D - 0.01, 0.55), V(0, 0, -0.35), { color: COLORS.B, head: 0.12, shaft: 0.02 }),
      k.arrow(V(-XL + W / 2, -D - 0.01, 0.2), V(0, 0, 0.35), { color: COLORS.B, head: 0.12, shaft: 0.02, label: '\\Phi', labelOffset: [-16, 0] }),
    );
    const force = k.group(
      k.arrow([0, -D - 0.02, -g - W - 0.55], [0, 0, 0.5], { color: COLORS.F, label: '\\mathbf{F}_\\Phi=-\\mathbf{a}_y\\dfrac{\\Phi^2}{\\mu_0S}', head: 0.16, shaft: 0.035, labelOffset: [90, -20] }),
    );
    return { core, coil, armature, gaps, flux, moved, extra, force };
  },

  steps: [
    {
      title: 'The electromagnet',
      text: 'An $N$-turn coil with current $I$ drives a flux $\\Phi$ around the core, across two air gaps of length $y$ and through the armature. The core cross-section is $S$.',
      show: ['core', 'coil', 'armature', 'gaps', 'flux'],
    },
    {
      title: 'Virtual displacement at constant flux',
      text: 'Let the armature move by $dy$ (an increase in $y$) while the source is adjusted to keep $\\Phi$ constant. Only the lengths of the air gaps change, so only the energy stored in the gaps changes.',
      add: ['moved'],
    },
    {
      title: 'Change in stored energy',
      text: 'Each gap gains a volume $S\\,dy$ with energy density $B^2/2\\mu_0$ (Eq. 6-172b), $B=\\Phi/S$:',
      math: 'dW_m=d(W_m)_{\\text{air gap}}=2\\Big(\\frac{B^2}{2\\mu_0}S\\,dy\\Big)=\\frac{\\Phi^2}{\\mu_0S}\\,dy',
      add: ['extra'],
      view: { position: [0.5, -5.0, 0.2], target: [0, 0, -0.05] },
    },
    {
      title: 'The lifting force',
      text: 'With $\\Phi$ constant a positive $dy$ increases $W_m$. From $(F_\\Phi)_y=-\\partial W_m/\\partial y$ (Eq. 6-202b) the force is along $-\\mathbf{a}_y$: it tends to reduce the gap — attraction.',
      math: '\\mathbf{F}_\\Phi=\\mathbf{a}_y(F_\\Phi)_y=-\\mathbf{a}_y\\frac{\\Phi^2}{\\mu_0S}\\quad(\\mathrm{N})',
      show: ['core', 'coil', 'armature', 'gaps', 'flux', 'force'],
      view: 'home',
    },
    {
      title: 'Again, at constant current',
      text: 'Now let the virtual displacement take place under the constant-current condition, and express $W_m$ in terms of $I$. The flux is the applied mmf $NI$ divided by the sum of the reluctance of the core ($\\mathcal{R}_c$) and that of the two air gaps ($2y/\\mu_0S$):',
      math: 'W_m=\\tfrac12LI^2,\\qquad\\Phi=\\frac{NI}{\\mathcal{R}_c+2y/\\mu_0S}',
    },
    {
      title: 'Inductance of the coil',
      text: 'The inductance is the flux linkage per unit current. It decreases when the gap $y$ grows:',
      math: 'L=\\frac{N\\Phi}{I}=\\frac{N^2}{\\mathcal{R}_c+2y/\\mu_0S}',
    },
    {
      title: 'Force at constant current',
      text: 'From $\\mathbf{F}_I=\\nabla W_m$ (Eq. 6-209) with $W_m=\\tfrac12LI^2$, and using the expression for $L$: exactly the same force as $\\mathbf{F}_\\Phi$.',
      math: '\\mathbf{F}_I=\\mathbf{a}_y\\frac{I^2}{2}\\frac{dL}{dy}=-\\mathbf{a}_y\\frac{1}{\\mu_0S}\\Big(\\frac{NI}{\\mathcal{R}_c+2y/\\mu_0S}\\Big)^2=-\\mathbf{a}_y\\frac{\\Phi^2}{\\mu_0S}\\quad(\\mathrm{N})',
    },
  ],

  results(p) {
    const S = p.S * 1e-4, Phi = p.B * S;
    const F = (Phi * Phi) / (MU0 * S);
    return [
      { label: '\\Phi=BS', value: fmtSI(Phi, 'Wb') },
      { label: '|\\mathbf{F}|=\\Phi^2/\\mu_0S', value: fmtSI(F, 'N') },
      { label: '\\text{lifts}\\ F/g', value: `${fmt(F / 9.81)}\\ \\text{kg}` },
      { label: '\\text{per gap}\\ B^2S/2\\mu_0', value: fmtSI(F / 2, 'N') },
    ];
  },

  answer: '$$\\mathbf{F}_\\Phi=-\\mathbf{a}_y\\frac{\\Phi^2}{\\mu_0S}\\quad(\\mathrm{N})$$ a force of attraction that tends to close the air gaps; at constant $\\Phi$ it does not depend on the gap length.',
};
