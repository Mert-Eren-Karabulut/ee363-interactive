// Example 6-18 (Cheng) — mutual inductance of two concentric windings on a solenoid core.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';
import { helixPts } from './_b-helpers.js';

const S = 0.12; // scene units per cm
const L1CM = 30; // length of the inner winding (cm)

export default {
  id: '6-18',
  section: '6-11',
  title: 'Two windings on a solenoid core',
  source: 'book',
  statement: `Two coils of $N_1$ and $N_2$ turns are wound concentrically on a straight cylindrical core of radius $a$ and permeability $\\mu$. The windings have lengths $\\ell_1$ and $\\ell_2$, respectively ($\\ell_1=30$ cm here).

Find the mutual inductance between the coils.`,
  params: [
    { id: 'mr', label: '\\mu_r', min: 0, max: 3, step: 0.01, value: Math.log10(200), format: (v) => (10 ** v).toFixed(10 ** v < 10 ? 1 : 0), hint: 'core (log scale)' },
    { id: 'N1', label: 'N_1', min: 100, max: 2000, step: 10, value: 600 },
    { id: 'N2', label: 'N_2', min: 10, max: 600, step: 10, value: 100 },
    { id: 'a', label: 'a', min: 0.5, max: 3, step: 0.1, value: 2, unit: '\\text{cm}' },
    { id: 'l2', label: '\\ell_2', min: 3, max: 25, step: 0.5, value: 10, unit: '\\text{cm}' },
  ],
  camera: { position: [0.9, -4.4, 1.5], target: [0, 0, 0] },

  build(k, p) {
    const a = p.a * S, l1 = L1CM * S, l2 = Math.min(p.l2, L1CM - 2) * S;
    // solid core; for the steps about the field inside, the front half (y < 0, toward the camera) of the
    // core is cut away (filled cut face just behind the plane y = 0 of B1) and only the back halves of
    // the windings are drawn. The core is built directly along x (cut planes are world-space).
    const core = k.cylinder([-l1 / 2 - 0.15, 0, 0], [l1 / 2 + 0.15, 0, 0], a, { color: COLORS.core, segments: 64 });
    const coreCut = k.section(k.cylinder([-l1 / 2 - 0.15, 0, 0], [l1 / 2 + 0.15, 0, 0], a, { color: COLORS.core, segments: 64 }), { remove: [{ normal: [0, -1, 0], point: [0, 0.03, 0] }], cap: '#cbbba8' });
    const back = (pts, sg = 1) => {
      const segs = [];
      let cur = [];
      for (const q of pts) {
        if (sg * q.y >= -0.004) cur.push(q);
        else if (cur.length) { segs.push(cur); cur = []; }
      }
      if (cur.length) segs.push(cur);
      return segs.filter((c) => c.length > 2);
    };
    const h1 = helixPts(a + 0.02, -l1 / 2, l1 / 2, 40, 32);
    const lbl1 = () => k.label([a + 0.05, 0, -l1 / 2 - 0.2], 'N_1,\\ I_1', { color: '#a0601c', offset: [0, -16] });
    const inner = k.group(k.tube(h1, { radius: 0.016, color: '#c07a2c' }), lbl1());
    const innerCut = k.group(...back(h1).map((c) => k.tube(c, { radius: 0.016, color: '#c07a2c' })), ...back(h1, -1).map((c) => k.line(c, { color: '#c07a2c', width: 1.3, opacity: 0.35 })), lbl1());
    const innerFlow = k.flow(h1, { I: 1, count: 90, size: 0.025, speed: 1.2 });
    const innerFlowCut = k.group(...back(h1).map((c) => k.flow(c, { I: 1, count: 1, size: 0.025, speed: 1.2, closed: false })));
    const h2 = helixPts(a + 0.13, -l2 / 2, l2 / 2, Math.max(3, Math.round(16 * l2 / l1 * 2)), 32);
    const lbl2 = () => k.label([-(a + 0.15), 0, l2 / 2 + 0.1], 'N_2', { color: '#5d4037', offset: [-24, 8] });
    const outer = k.group(k.tube(h2, { radius: 0.022, color: '#6d4c41' }), lbl2());
    const outerCut = k.group(...back(h2).map((c) => k.tube(c, { radius: 0.022, color: '#6d4c41' })), ...back(h2, -1).map((c) => k.line(c, { color: '#6d4c41', width: 2, opacity: 0.45 })), lbl2());
    const dims = k.group(
      k.dimension([a + 0.45, 0, -l1 / 2], [a + 0.45, 0, l1 / 2], '\\ell_1', { color: '#444' }),
      k.dimension([-(a + 0.4), 0, -l2 / 2], [-(a + 0.4), 0, l2 / 2], '\\ell_2', { color: '#5d4037' }),
      k.dimension([0, 0, l1 / 2 + 0.2], [a, 0, l1 / 2 + 0.2], 'a', { color: '#444' }),
    );
    const B1 = k.group(
      k.vectorField(() => V(0, 0, 1), [-0.5, 0, 0.5].flatMap((x) => [-0.35, 0, 0.35].map((z) => V(x * a, 0, z * l1))), { color: COLORS.B, scale: 0.42, mode: 'unit' }),
      ...[-0.5, 0.5].map((x) => k.line([[x * a, 0.0, -l1 / 2], [x * a, 0, l1 / 2]], { color: COLORS.B, width: 2.5, opacity: 0.8 })),
      k.label([-a - 0.45, 0, 0.32 * l1], '\\mathbf{B}_1=\\mu\\dfrac{N_1}{\\ell_1}I_1', { color: COLORS.B }),
    );
    const flux = k.group(
      k.disk([0, 0, 0.003], a * 0.99, [0, 0, 1], { color: COLORS.gauss, opacity: 0.55 }),
      k.line(k.circle([0, 0, 0], a), { color: COLORS.gauss, width: 3 }),
      k.line(k.circle([0, 0, 0], a + 0.13), { color: '#6d4c41', width: 2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label([a * 0.4, -a * 0.4, 0.02], '\\pi a^2', { color: COLORS.gauss, offset: [0, 16] }),
    );
    // built along z, then laid horizontally
    const layers = { inner, innerCut, innerFlow, innerFlowCut, outer, outerCut, dims, B1, flux };
    for (const [n, o] of Object.entries(layers)) { layers[n] = k.group(o); layers[n].rotation.y = Math.PI / 2; }
    return { core, coreCut, ...layers };
  },

  steps: [
    {
      title: 'Two concentric windings',
      text: 'The inner winding ($N_1$ turns) covers length $\\ell_1$ of the core; the outer one ($N_2$ turns) is shorter, length $\\ell_2$.',
      show: ['core', 'inner', 'outer', 'dims'],
    },
    {
      title: 'Assume $I_1$ in the inner coil',
      text: 'Inside the long inner coil the core field is uniform (Eq. 6-133 with $\\mu$ in place of $\\mu_0$):',
      math: 'B_1=\\mu\\frac{N_1}{\\ell_1}I_1',
      show: ['coreCut', 'innerCut', 'outerCut', 'dims', 'innerFlowCut', 'B1'],
    },
    {
      title: 'Mutual flux',
      text: 'The flux of $\\mathbf{B}_1$ in the core passes through every turn of the outer coil.',
      math: '\\Phi_{12}=\\mu\\Big(\\frac{N_1}{\\ell_1}\\Big)(\\pi a^2)I_1',
      add: ['flux'],
      view: { position: [2.4, -2.6, 1.2], target: [0, 0, 0] },
    },
    {
      title: 'Flux linkage with the outer coil',
      math: '\\Lambda_{12}=N_2\\Phi_{12}=\\frac{\\mu}{\\ell_1}N_1N_2\\pi a^2I_1',
      text: 'Each of the $N_2$ turns links $\\Phi_{12}$.',
    },
    {
      title: 'Mutual inductance',
      text: 'Leakage flux has been neglected. Note that $L_{12}$ does not depend on $\\ell_2$ — move the $\\ell_2$ slider.',
      math: 'L_{12}=\\frac{\\Lambda_{12}}{I_1}=\\frac{\\mu}{\\ell_1}N_1N_2\\pi a^2\\quad(\\mathrm{H})',
      view: 'home',
    },
    {
      title: 'Why assume $I_1$, not $I_2$?',
      text: 'A current in the short outer coil would give a non-uniform field over the inner coil, hard to integrate. Because $L_{12}=L_{21}$ (Neumann formula), we may always pick the easier circuit to carry the assumed current.',
      math: 'L_{12}=L_{21}',
      show: ['coreCut', 'innerCut', 'outerCut', 'dims', 'innerFlowCut', 'B1'],
    },
  ],

  results(p) {
    const mu = MU0 * 10 ** p.mr, a = p.a / 100, l1 = L1CM / 100;
    const L12 = (mu / l1) * p.N1 * p.N2 * Math.PI * a * a;
    return [
      { label: '\\mu_r', value: (10 ** p.mr).toFixed(0) },
      { label: 'B_1\\ (I_1=1\\,\\text{A})', value: fmtSI((mu * p.N1) / l1, 'T') },
      { label: 'L_{12}', value: fmtSI(L12, 'H') },
    ];
  },

  answer: '$$L_{12}=\\frac{\\mu}{\\ell_1}N_1N_2\\pi a^2\\quad(\\mathrm{H})$$ (leakage flux neglected).',
};
