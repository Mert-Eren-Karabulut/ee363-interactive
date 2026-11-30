// Example 4-1 (Cheng) — parallel-plate capacitor solved with Laplace's equation.
// Cheng's Fig. 4-1 has y upward; we use the y-up mapping cy(x, y, z) → scene (x, −z, y).
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, EPS0 } from '../../engine/math.js';
import { cy, chengAxes, graph, chargeRow, occludeLabels } from './_helpers.js';

const W = 1.5; // half-width of the plates (Cheng x)
const DZ = 1.0; // half-depth of the plates (Cheng z)
const T = 0.07; // plate thickness

export default {
  id: '4-1',
  section: '4-2',
  title: 'Parallel-plate capacitor from Laplace’s equation',
  source: 'slides',
  bookPage: 154,
  statement: `The two plates of a parallel-plate capacitor are separated by a distance $d$ and maintained at potentials $0$ and $V_0$ (Fig. 4-1). Assuming negligible fringing effect at the edges, determine

- (a) the potential at any point between the plates, and
- (b) the surface charge densities on the plates.`,

  params: [
    { id: 'V0', label: 'V_0', min: 10, max: 200, step: 1, value: 100, unit: '\\text{V}' },
    { id: 'd', label: 'd', min: 0.5, max: 1.6, step: 0.01, value: 1.0, unit: '\\text{cm}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 1, hint: 'medium between the plates' },
  ],
  camera: { position: [3.4, -5.6, 2.6], target: [0, 0, 0.5] },

  build(k, p) {
    const d = p.d; // scene units = cm
    const metal = { color: COLORS.conductor, metal: true };
    const lower = k.box([-W, -DZ, -T], [W, DZ, 0], metal);
    const upper = k.box([-W, -DZ, d], [W, DZ, d + T], metal);

    // battery on the left: long line (+) connected to the upper plate
    const xb = -W - 0.55, zm = d / 2;
    const wire = { color: '#444', width: 2.5 };
    const battery = k.group(
      k.line([cy(-W, 0), cy(xb, 0), cy(xb, zm - 0.07)], wire),
      k.line([cy(xb, zm + 0.07), cy(xb, d), cy(-W, d)], wire),
      k.line([cy(xb - 0.2, zm + 0.07), cy(xb + 0.2, zm + 0.07)], { color: '#222', width: 4 }),
      k.line([cy(xb - 0.11, zm - 0.07), cy(xb + 0.11, zm - 0.07)], { color: '#222', width: 6 }),
      k.label(cy(xb - 0.42, zm), 'V_0', { color: '#222' }),
      k.label(cy(xb + 0.32, zm + 0.17), '+', { color: COLORS.pos, bg: 'none' }),
      k.label(cy(xb + 0.32, zm - 0.17), '-', { color: COLORS.neg, bg: 'none' }),
    );
    const bcLabels = k.group(
      k.label(cy(0.4, d + 0.25, DZ), 'y=d:\\ V=V_0', { color: '#222' }),
      k.label(cy(0.4, -0.25, DZ), 'y=0:\\ V=0', { color: '#222' }),
    );

    // potential on the plane z = 0 (Cheng), with equipotential lines
    const Vslice = k.group(
      k.scalarPlane((q) => (p.V0 * q.z) / d, {
        origin: cy(-W, 0, 0), u: [2 * W, 0, 0], v: [0, 0, d], n: [30, 40],
        map: 'potential', range: [0, p.V0], opacity: 0.8, contours: [0.25, 0.5, 0.75].map((f) => f * p.V0), contourColor: COLORS.equip, contourWidth: 2.5,
      }),
      ...[0.25, 0.5, 0.75].map((f, i) => k.label(cy(-W + 0.3 + 0.55 * i, f * d, 0), `${f === 0.5 ? '\\tfrac{1}{2}' : f === 0.25 ? '\\tfrac{1}{4}' : '\\tfrac{3}{4}'}V_0`, { color: COLORS.equip, size: 14 , occlude: true })),
    );
    k.legend('potential', [0, p.V0], 'V\\ (\\mathrm{V})', { layer: 'Vslice' });

    // V(y) graph to the right of the capacitor
    const G = graph(k, {
      origin: cy(W + 0.45, 0, 0), ex: [1, 0, 0], ey: [0, 0, 1], w: 1.0, h: d,
      x: [0, p.V0], y: [0, d], xlabel: 'V', ylabel: 'y',
      xticks: [{ v: p.V0, tex: 'V_0' }], yticks: [{ v: d, tex: 'd', grid: true }],
      curves: [{ pts: [[0, 0], [p.V0, d]], color: COLORS.equip, width: 4 }],
    });
    const Vgraph = k.group(G.group, k.label(G.at(p.V0 * 0.35, d * 0.62), 'V=\\frac{V_0}{d}y', { color: COLORS.equip }));

    // uniform E: straight lines from the upper (+) plate to the lower (−) plate
    const seeds = [];
    for (const x of [-1.1, -0.55, 0, 0.55, 1.1]) for (const z of [-0.6, 0.6]) seeds.push(cy(x, d - 0.001, z));
    const Elines = k.group(
      k.fieldLines(() => V(0, 0, -1), seeds, { color: COLORS.E, width: 3, direction: 'forward', step: 0.02, maxSteps: 200, bounds: [[-5, -5, 0], [5, 5, d]], arrows: 1, arrowSize: 0.12 }),
      k.label(cy(W, d * 0.5, DZ), '\\mathbf{E}=-\\mathbf{a}_y\\frac{V_0}{d}', { color: COLORS.E, offset: [70, 0] }),
    );

    // surface charges
    const pts = (y) => {
      const out = [];
      for (let i = 0; i < 9; i++) for (const z of [-0.75, 0, 0.75]) out.push(cy(-1.3 + (2.6 * i) / 8, y, z));
      return out;
    };
    const nPos = k.group(
      k.arrow(cy(1.45, d, DZ - 0.05), [0, 0, -Math.min(0.4, 0.35 * d)], { color: COLORS.normal, head: 0.1, shaft: 0.018 }),
      k.label(cy(1.45, d - 0.12, DZ - 0.05), '\\mathbf{a}_n=-\\mathbf{a}_y', { color: COLORS.normal, offset: [52, 0] }),
    );
    const nNeg = k.group(
      k.arrow(cy(1.45, 0, DZ - 0.05), [0, 0, Math.min(0.4, 0.35 * d)], { color: COLORS.normal, head: 0.1, shaft: 0.018 }),
      k.label(cy(1.45, 0.12, DZ - 0.05), '\\mathbf{a}_n=\\mathbf{a}_y', { color: COLORS.normal, offset: [46, 0] }),
    );
    const upperQ = k.group(chargeRow(k, pts(d - 0.06), +1), k.label(cy(-0.5, d + 0.25, DZ), '\\rho_{su}=+\\epsilon V_0/d', { color: COLORS.pos }));
    const lowerQ = k.group(chargeRow(k, pts(0.06), -1), k.label(cy(-0.5, -0.25, DZ), '\\rho_{s\\ell}=-\\epsilon V_0/d', { color: COLORS.neg }));

    return {
      axes: chengAxes(k, { origin: cy(-W, 0, DZ + 0.25), length: [0.7, d + 0.5, 0.6] }),
      lowerPlate: lower, upperPlate: upper,
      // labels hide while a plate is in front of them (top-down / bottom-up views)
      battery: occludeLabels(battery), bcLabels: occludeLabels(bcLabels),
      Vslice, Vgraph,
      Elines: occludeLabels(Elines),
      nNeg: occludeLabels(nNeg), lowerQ, nPos: occludeLabels(nPos), upperQ,
    };
  },

  steps: [
    {
      title: 'Geometry and boundary conditions',
      text: 'The lower plate ($y=0$) is grounded and the upper plate ($y=d$) is held at $V_0$ by a battery. With fringing neglected, the plates behave as if infinitely large: $V$ does not vary with $x$ or $z$.',
      math: '\\text{At } y=0,\\ V=0;\\qquad \\text{at } y=d,\\ V=V_0',
      show: ['axes', 'lowerPlate', 'upperPlate', 'battery', 'bcLabels'],
      view: 'home',
    },
    {
      title: 'Laplace’s equation',
      text: 'There is no free charge between the plates ($\\rho=0$), so Laplace’s equation governs $V$. Only $y$ remains, so the partial derivative becomes an ordinary one.',
      math: '\\nabla^2V=0\\;\\Rightarrow\\;\\frac{d^2V}{dy^2}=0',
    },
    {
      title: 'Integrate twice',
      text: 'Each integration brings one constant. Two boundary conditions fix the two constants.',
      math: '\\frac{dV}{dy}=C_1\\quad\\Rightarrow\\quad V=C_1y+C_2',
    },
    {
      title: '(a) Apply the boundary conditions',
      text: 'At $y=0$, $V=0$ gives $C_2=0$; at $y=d$, $V=V_0$ gives $C_1=V_0/d$. The potential rises **linearly** from the lower to the upper plate. The equipotential surfaces are planes parallel to the plates.',
      math: 'C_1=\\frac{V_0}{d}\\ \\text{and}\\ C_2=0\\quad\\Rightarrow\\quad V=\\frac{V_0}{d}\\,y',
      add: ['Vslice', 'Vgraph'],
      view: { position: [0.9, -7.6, 1.5], target: [0.5, 0, 0.5] },
    },
    {
      title: 'Electric field between the plates',
      text: '$\\mathbf{E}=-\\nabla V$ is constant and points from the high-potential plate to the low one — opposite to the direction of increasing $V$.',
      math: '\\mathbf{E}=-\\mathbf{a}_y\\frac{dV}{dy}=-\\mathbf{a}_y\\frac{V_0}{d}',
      hide: ['Vgraph'],
      add: ['Elines'],
      style: { Vslice: { opacity: 0.4 } },
      view: 'home',
    },
    {
      title: '(b) Lower plate',
      text: 'On a conductor surface $E_n=\\mathbf{a}_n\\cdot\\mathbf{E}=\\rho_s/\\epsilon$, where $\\mathbf{a}_n$ is the outward normal of the conductor. On the lower plate $\\mathbf{a}_n=\\mathbf{a}_y$.',
      math: '\\begin{aligned}&E_n=\\mathbf{a}_n\\cdot\\mathbf{E}=\\frac{\\rho_s}{\\epsilon}\\\\ &E_{n\\ell}=-\\frac{V_0}{d},\\qquad \\rho_{s\\ell}=-\\frac{\\epsilon V_0}{d}\\end{aligned}',
      hide: ['Vslice', 'bcLabels'],
      add: ['nNeg', 'lowerQ'],
    },
    {
      title: '(b) Upper plate',
      text: 'On the upper plate the outward normal points down, $\\mathbf{a}_n=-\\mathbf{a}_y$.',
      math: 'E_{nu}=\\frac{V_0}{d},\\qquad \\rho_{su}=\\frac{\\epsilon V_0}{d}',
      add: ['nPos', 'upperQ'],
      style: { upperPlate: { opacity: 0.4 } },
    },
    {
      title: 'Field lines end on charges',
      extra: true,
      text: 'Electric field lines in an electrostatic field begin on the positive charges of the upper plate and end on the negative charges of the lower plate. Change $\\epsilon_r$: the field stays $V_0/d$, but the charge densities grow with $\\epsilon$.',
      show: ['axes', 'lowerPlate', 'upperPlate', 'battery', 'Elines', 'lowerQ', 'upperQ', 'Vslice'],
      // see-through upper plate: its + charges sit on its lower face
      style: { upperPlate: { opacity: 0.4 }, Vslice: { opacity: 0.5 } },
    },
  ],

  results(p) {
    const d = p.d * 1e-2;
    const E = p.V0 / d;
    const eps = p.er * EPS0;
    return [
      { label: '|\\mathbf{E}|=V_0/d', value: fmtSI(E, 'V/m') },
      { label: '\\rho_{su}=\\epsilon V_0/d', value: fmtSI(eps * E, 'C/m^2') },
      { label: '\\rho_{s\\ell}', value: fmtSI(-eps * E, 'C/m^2') },
    ];
  },

  answer: '(a) $V=\\dfrac{V_0}{d}\\,y$, (b) $\\rho_{s\\ell}=-\\dfrac{\\epsilon V_0}{d}$ on the lower plate and $\\rho_{su}=+\\dfrac{\\epsilon V_0}{d}$ on the upper plate; $\\mathbf{E}=-\\mathbf{a}_y V_0/d$.',
};
