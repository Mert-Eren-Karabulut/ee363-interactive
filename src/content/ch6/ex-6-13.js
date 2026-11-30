// Example 6-13 (Cheng) — B and H lines of a cylindrical bar magnet with uniform axial magnetization.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { ringGrid, solenoidRings } from './_b-helpers.js';

const BR = 0.45; // radius b (scene)

export default {
  id: '6-13',
  section: '6-10',
  title: 'Flux lines of a cylindrical bar magnet',
  source: 'book',
  statement: `Sketch the magnetic flux lines both inside and outside a cylindrical bar magnet of radius $b$ and length $L$ having a uniform axial magnetization $\\mathbf{M}=\\mathbf{a}_zM_0$.

The lines here are computed from the equivalent surface current $\\mathbf{J}_{ms}=\\mathbf{a}_\\phi M_0$ (Example 6-8).`,
  params: [
    { id: 'r', label: 'L/b', min: 1, max: 8, step: 0.1, value: 4 },
  ],
  camera: { position: [0.6, -5.9, 1.7], target: [0, 0, 0] },

  build(k, p) {
    const b = BR, L = p.r * b;
    // B in units of μ0 M0 (a current sheet M0 per unit length ≡ a solenoid with nI = M0)
    const g = ringGrid(solenoidRings(b, -L / 2, L / 2, 80, L), { rmax: b + 2.6, zmin: -L / 2 - 2.4, zmax: L / 2 + 2.4, nr: 70, nz: 130 });
    const inside = (q) => Math.hypot(q.x, q.y) < b && Math.abs(q.z) < L / 2;
    const Hf = (q) => { const B = g.B(q); if (inside(q)) B.z -= 1; return B; }; // H/M0 = B/μ0M0 − M/M0
    const bounds = [[-b - 2.55, -0.1, -L / 2 - 2.35], [b + 2.55, 0.1, L / 2 + 2.35]];
    // the magnet is a solid: whole in the first steps, cut in half (filled cut face just behind the
    // plane y = 0 of the field lines) in the steps about the field inside it
    const MCOL = '#b8bec6';
    const endFaces = (phi0, phi1) => k.group(
      k.shell({ a: 0, b, phi0, phi1, z0: L / 2, z1: L / 2 + 0.012 }, { color: '#e8777a' }),
      k.shell({ a: 0, b, phi0, phi1, z0: -L / 2 - 0.012, z1: -L / 2 }, { color: '#7d8fe0' }),
    );
    const body = k.group(k.cylinder([0, 0, -L / 2], [0, 0, L / 2], b, { color: MCOL, metal: true, segments: 64 }), endFaces(0, 2 * Math.PI));
    const bodyCut = k.group(
      k.shell({ a: 0, b, phi0: 0, phi1: Math.PI, z0: -L / 2, z1: L / 2 }, { color: MCOL, metal: true }).translateY(0.03),
      endFaces(0, Math.PI),
    );
    const magnet = k.group(
      k.arrow([b + 0.25, 0, -0.4], [0, 0, 0.8], { color: COLORS.M, label: '\\mathbf{M}=\\mathbf{a}_zM_0', head: 0.15, shaft: 0.03, labelOffset: [50, 0] }),
      k.dimension([-b, 0, -L / 2 - 0.4], [b, 0, -L / 2 - 0.4], '2b', { color: '#444' }),
      k.dimension([-b - 0.2, 0, -L / 2], [-b - 0.2, 0, L / 2], 'L', { color: '#444' }),
    );
    const Jms = k.group();
    for (let i = 0; i < 7; i++) {
      const z = -L / 2 + ((i + 0.5) * L) / 7;
      Jms.add(k.flow(k.circle([0, 0, z], b + 0.01, [0, 0, 1], 60), { I: 1, count: 8, size: 0.03, closed: true, speed: 0.5 }));
    }
    Jms.add(k.label([b, 0, L / 2 - 0.2], '\\mathbf{J}_{ms}=\\mathbf{a}_\\phi M_0', { color: COLORS.J, offset: [70, 0] }));

    const seeds = [];
    for (const f of [0.2, 0.5, 0.8, 0.97]) for (const sg of [-1, 1]) seeds.push([sg * f * b, 0, 0]);
    const Blines = k.fieldLines(g.B, seeds, { color: COLORS.B, width: 2.6, step: 0.025, maxSteps: 1500, arrows: 4, bounds });
    const nearBottom = (q) => Math.hypot(q.x, q.y) < b * 1.02 && Math.abs(q.z + L / 2) < 0.02;
    const Hseeds = [];
    for (const f of [0.25, 0.6, 0.9]) for (const sg of [-1, 1]) { Hseeds.push([sg * f * b, 0, L / 2 + 0.012]); Hseeds.push([sg * f * b, 0, L / 2 - 0.012]); }
    const Hlines = k.fieldLines(Hf, Hseeds, { color: COLORS.H, width: 2.6, step: 0.02, maxSteps: 1800, arrows: 3, direction: 'forward', bounds, stop: nearBottom, closeLoops: false });
    const charges = k.group(
      k.label([0, 0, L / 2], '\\rho_{ms}=+M_0', { color: '#c92a2a', offset: [0, 16] }),
      k.label([0, 0, -L / 2], '\\rho_{ms}=-M_0', { color: '#364fc7', offset: [0, -16] }),
    );
    const pts = k.group(
      ...[[0, '0'], [L / 2, '1'], [-L / 2, "1'"]].map(([z, s]) => k.group(k.sphere([0, 0, z], 0.035, { color: '#222' }), k.label([0, 0, z], `P_{${s}}`, { color: '#222', offset: [-22, z > 0 ? 12 : z < 0 ? -12 : 0], bg: 'none', size: 15 }))),
    );
    return { body, bodyCut, magnet, Jms, Blines, Hlines, charges, pts };
  },

  steps: [
    {
      title: 'Magnet and its equivalent current',
      text: 'Uniform $\\mathbf{M}$ gives no volume current ($\\nabla\\times\\mathbf{M}=0$), only a surface current $\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n=\\mathbf{a}_\\phi M_0$ on the side wall — the magnet acts like a solenoid.',
      show: ['body', 'magnet', 'Jms'],
    },
    {
      title: 'B on the axis (Example 6-8)',
      text: 'At the centre $P_0$ and at the end faces $P_1$, $P_1\'$:',
      math: '\\mathbf{B}_{P_0}=\\mathbf{a}_z\\frac{\\mu_0M_0}{2}\\frac{L}{\\sqrt{(L/2)^2+b^2}},\\qquad\\mathbf{B}_{P_1}=\\mathbf{a}_z\\frac{\\mu_0M_0}{2}\\frac{L}{\\sqrt{L^2+b^2}}=\\mathbf{B}_{P_1\'}',
      add: ['pts'],
    },
    {
      title: 'The B lines',
      text: '$B_{P_1}<B_{P_0}$: the lines flare out at the end faces. They are not refracted there (normal $\\mathbf{B}$ is continuous) and they close on themselves. Across the side wall the axial component changes by $\\mu_0M_0$ (surface current, Eq. 6-111).',
      show: ['bodyCut', 'magnet', 'Blines', 'pts'],
    },
    {
      title: 'H is not parallel to B',
      text: 'Outside, $\\mathbf{H}=\\mathbf{B}/\\mu_0$. Inside, $\\mathbf{H}=\\mathbf{B}/\\mu_0-\\mathbf{M}$, and since $B_z/\\mu_0<M_0$ on the axis, $\\mathbf{H}$ points **opposite** to $\\mathbf{B}$ inside. The H lines start on the face with $\\rho_{ms}=+M_0$ and end on the face with $\\rho_{ms}=-M_0$.',
      math: '\\mathbf{H}=\\frac{\\mathbf{B}}{\\mu_0}-\\mathbf{M}',
      show: ['bodyCut', 'magnet', 'Hlines', 'charges'],
    },
    {
      title: 'A long, thin magnet',
      text: 'Increase $L/b$: $B_{P_0}\\to\\mu_0M_0$ and $\\mathbf{H}_{P_0}\\to0$ — $\\mathbf{H}$ nearly vanishes at the centre while $\\mathbf{B}$ is largest there.',
      show: ['bodyCut', 'magnet', 'Blines', 'Hlines'],
    },
  ],

  results(p) {
    const L = p.r, b = 1;
    const B0 = (0.5 * L) / Math.hypot(L / 2, b), B1 = (0.5 * L) / Math.hypot(L, b);
    return [
      { label: 'B_{P_0}/\\mu_0M_0', value: fmt(B0) },
      { label: 'B_{P_1}/\\mu_0M_0', value: fmt(B1) },
      { label: 'H_{P_0}/M_0', value: fmt(B0 - 1) },
    ];
  },
};
