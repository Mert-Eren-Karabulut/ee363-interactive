// Example 6-1 (Cheng) — B inside and outside an infinitely long round conductor.
import { COLORS } from '../../engine/colors.js';
import { V, fromCyl, fmtSI, MU0 } from '../../engine/math.js';
import { ampPath, plot2D } from './_a-helpers.js';

const HALF = 1.4;
const SC = 0.12; // scene units per mm

export default {
  id: '6-1',
  section: '6-2',
  title: 'B of a long round conductor',
  source: 'book',
  statement: `An infinitely long, straight conductor with a circular cross section of radius $b$ carries a steady current $I$. Determine the magnetic flux density both inside and outside the conductor.`,
  params: [
    { id: 'I', label: 'I', min: 1, max: 100, step: 1, value: 10, unit: '\\text{A}' },
    { id: 'b', label: 'b', min: 2, max: 8, step: 0.1, value: 5, unit: '\\text{mm}' },
    { id: 'r', label: 'r', min: 0, max: 20, step: 0.1, value: 8, unit: '\\text{mm}', hint: 'field point P' },
  ],
  camera: { position: [4.2, -4.6, 3.0], target: [0, 0, 0.3] },

  build(k, p) {
    const b = p.b * SC;
    const Bphi = (r) => (r < b ? r / (b * b) : 1 / r); // units μ0I/2π
    const B = (x) => fromCyl(x, 0, Bphi(Math.hypot(x.x, x.y)), 0);

    // solid copper conductor. `cond`: the quadrant facing the camera (x > 0, y < 0) is cut away
    // (filled cut faces); `condLow`: cut horizontally at the height zc of the paths / inner flux
    // lines, with the removed top drawn as a faint ghost so the cross-section reads clearly.
    const copper = { color: '#c8834a', metal: true, segments: 64 };
    const cond = k.section(k.cylinder([0, 0, -HALF], [0, 0, HALF], b, copper), {
      remove: [{ normal: [1, 0, 0] }, { normal: [0, -1, 0] }], cap: '#d99a66',
    });
    const zc = 0.75;
    const condLow = k.group(
      k.section(k.cylinder([0, 0, -HALF], [0, 0, HALF], b, copper), { remove: [{ normal: [0, 0, 1], point: [0, 0, zc - 0.012] }], cap: '#d99a66' }),
      k.cylinder([0, 0, zc], [0, 0, HALF], b, { color: '#c8834a', opacity: 0.16, segments: 64 }),
    );
    condLow.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    cond.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    // current: on the two cut faces and the axis (seen in the wedge), inside the ghost top
    const flows = [];
    const fz = (x, y, z0 = -HALF) => k.flow([[x, y, z0], [x, y, HALF]], { I: 1, count: 4, size: 0.028 });
    flows.push(fz(0.014, -0.014));
    for (const f of [0.33, 0.66, 0.92]) flows.push(fz(f * b, -0.014), fz(0.014, -f * b));
    const ghostFlows = [];
    for (const [r, n] of [[0, 1], [0.55 * b, 5]]) {
      for (let i = 0; i < n; i++) {
        const ph = (2 * Math.PI * i) / n + 0.3;
        ghostFlows.push(k.flow([[r * Math.cos(ph), r * Math.sin(ph), zc], [r * Math.cos(ph), r * Math.sin(ph), HALF]], { I: 1, count: 2, size: 0.028 }));
      }
    }
    const dims = k.group(
      k.dimension([0, 0, HALF + 0.02], [b * Math.cos(-0.5), b * Math.sin(-0.5), HALF + 0.02], 'b', { color: '#444' }),
      k.label([0, 0, HALF + 0.3], 'I', { color: COLORS.J }),
    );

    const r1 = 0.6 * b, r2 = Math.min(2.3, 1.9 * b);
    const C1 = k.group(
      ampPath(k, k.circle([0, 0, zc], r1, [0, 0, 1], 96)),
      k.shell({ a: 0, b: r1, z0: zc - 0.004, z1: zc + 0.004 }, { color: COLORS.J, opacity: 0.55 }),
      k.label([r1, 0, zc], 'C_1', { color: COLORS.amp, offset: [18, 0] }),
      k.label([0, -r1 * 0.45, zc + 0.45], 'I_1=\\left(\\tfrac{r_1}{b}\\right)^{2}I', { color: COLORS.J, size: 15 }),
    );
    const C2 = k.group(
      ampPath(k, k.circle([0, 0, zc], r2, [0, 0, 1], 120)),
      k.label([r2 * Math.cos(-0.6), r2 * Math.sin(-0.6), zc], 'C_2', { color: COLORS.amp, offset: [18, 0] }),
    );

    const seedsIn = [0.45 * b, 0.85 * b].map((r) => r);
    const seedsOut = [1.35 * b, 2.0 * b, 2.9 * b].filter((r) => r < 2.6);
    const Blines = k.group(
      k.fieldLines(B, [...seedsIn, ...seedsOut].map((r) => [r, 0, zc + 0.01]), { color: COLORS.B, width: 3, arrows: 3, step: 0.025, maxSteps: 900 }),
      k.fieldLines(B, seedsOut.map((r) => [r, 0, -0.6]), { color: COLORS.B, width: 2.6, arrows: 3, step: 0.025, maxSteps: 900 }),
    );

    // profile Bφ(r) (Fig. 6-2b) in the plane y = 0, above the conductor
    const rMax = Math.max(2.6, 3.2 * b);
    const pl = plot2D(k, { origin: [0, HALF + 0.7], w: 2.7, h: 1.0, x: [0, rMax], v: [0, 1.15], xlabel: 'r', vlabel: 'B_\\phi', vlabelColor: COLORS.B });
    pl.curve((r) => Bphi(r) * b, 0, rMax, { n: 240 });
    pl.poly([[b, 0], [b, 1]], { color: '#888', width: 1.5, dashed: true });
    pl.poly([[0, 1], [b, 1]], { color: '#888', width: 1.5, dashed: true });
    pl.tickX(b, 'b');
    pl.tickV(1, '\\tfrac{\\mu_0 I}{2\\pi b}', { color: COLORS.B });
    pl.group.add(k.label(pl.P(0.45 * b, 0.62), '\\propto r', { color: COLORS.B, size: 15, bg: 'none' }));
    pl.group.add(k.label(pl.P(b + 0.35 * (rMax - b), 0.62 * b / (b + 0.25 * (rMax - b)) + 0.12), '\\propto 1/r', { color: COLORS.B, size: 15, bg: 'none' }));

    // field point P at radius r
    const rp = Math.max(0.001, p.r * SC);
    const P = V(0, -rp, 0);
    const Bp = B(P);
    const point = k.group(
      k.sphere(P, 0.05, { color: '#222' }),
      k.label(P, 'P', { offset: [14, 14], bg: 'none' }),
      k.arrow(P, Bp.clone().normalize().multiplyScalar(0.25 + 0.55 * Math.min(1, Bphi(rp) * b)), { color: COLORS.B, label: '\\mathbf{B}', head: 0.14 }),
      k.line([[0.012, 0, 0], P.clone().add(V(0.012, 0, 0))], { color: '#444', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
    );
    const marker = k.group(pl.dot(Math.min(rMax, rp), Bphi(rp) * b, COLORS.B, 0.04));

    // hollow tube with surface current J_s (Eq. 6-12)
    const tube = k.shell({ a: b - 0.025, b: b, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: '#c8834a', metal: true });
    const tubeFlow = [];
    for (let i = 0; i < 10; i++) {
      const ph = (1.5 * Math.PI * (i + 0.5)) / 10, rr = b + 0.02;
      tubeFlow.push(k.flow([[rr * Math.cos(ph), rr * Math.sin(ph), -HALF], [rr * Math.cos(ph), rr * Math.sin(ph), HALF]], { I: 1, count: 4, size: 0.03 }));
    }
    const Bt = (x) => { const r = Math.hypot(x.x, x.y); return fromCyl(x, 0, r < b ? 0 : 1 / r, 0); };
    const pt = plot2D(k, { origin: [0, HALF + 0.7], w: 2.7, h: 1.0, x: [0, rMax], v: [0, 1.15], xlabel: 'r', vlabel: 'B_\\phi', vlabelColor: COLORS.B });
    pt.poly([[0, 0], [b, 0]], { color: COLORS.B, width: 4 });
    pt.curve((r) => b / r, b, rMax, { n: 160 });
    pt.poly([[b, 0], [b, 1]], { color: COLORS.B, width: 2, dashed: true });
    pt.tickX(b, 'b');
    pt.tickV(1, '\\mu_0 J_s', { color: COLORS.B });
    const tubeL = k.group(
      tube, ...tubeFlow, pt.group,
      k.fieldLines(Bt, seedsOut.map((r) => [r, 0, 0.2]), { color: COLORS.B, width: 2.6, arrows: 3, step: 0.03, maxSteps: 900 }),
      k.label([b * Math.cos(-0.9), b * Math.sin(-0.9), -0.6], '\\mathbf{J}_s=\\mathbf{a}_zJ_s', { color: COLORS.J, offset: [36, 0] }),
      k.label([0, 0, 0.2], '\\mathbf{B}=0', { color: COLORS.B }),
    );

    return {
      axes: k.axes({ length: [2.6, 2.4, HALF + 0.12], labels: true }),
      cond, condLow, current: k.group(...flows), ghostFlows: k.group(...ghostFlows), dims, C1, C2, Blines, profile: pl.group, point, marker, tubeL,
    };
  },

  steps: [
    {
      title: 'Cylindrical symmetry',
      text: 'Align the conductor with the $z$-axis. By symmetry $\\mathbf{B}$ is $\\phi$-directed and constant on any circle about the axis, so Ampère’s circuital law can be used.',
      math: '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi(r),\\qquad d\\boldsymbol{\\ell}=\\mathbf{a}_\\phi\\, r\\, d\\phi',
      show: ['axes', 'cond', 'current', 'dims'],
    },
    {
      title: 'Inside the conductor, $r_1\\le b$',
      text: 'The path $C_1$ encloses only the part $\\pi r_1^2/\\pi b^2$ of the current (shaded disk).',
      math: '\\begin{gathered}\\oint_{C_1}\\mathbf{B}_1\\cdot d\\boldsymbol{\\ell}=2\\pi r_1B_{\\phi1} \\\\[4pt] =\\mu_0\\Big(\\frac{r_1}{b}\\Big)^{2}I\\;\\Rightarrow\\;\\mathbf{B}_1=\\mathbf{a}_\\phi\\frac{\\mu_0 r_1 I}{2\\pi b^2}\\end{gathered}',
      hide: ['cond', 'current'],
      add: ['condLow', 'ghostFlows', 'C1'],
      view: { position: [2.2, -2.8, 3.4], target: [0, 0, 0.6] },
    },
    {
      title: 'Outside the conductor, $r_2\\ge b$',
      text: 'The path $C_2$ encloses the total current $I$.',
      math: '\\begin{gathered}\\oint_{C_2}\\mathbf{B}_2\\cdot d\\boldsymbol{\\ell}=2\\pi r_2B_{\\phi2} \\\\[4pt] =\\mu_0 I\\;\\Rightarrow\\;\\mathbf{B}_2=\\mathbf{a}_\\phi\\frac{\\mu_0 I}{2\\pi r_2}\\end{gathered}',
      show: ['axes', 'cond', 'current', 'dims', 'C2'],
      view: { position: [3.6, -4.2, 3.6], target: [0, 0, 0.4] },
    },
    {
      title: 'Flux lines and $B_\\phi(r)$',
      text: '$B$ grows linearly with $r$ up to $r=b$ and then decreases as $1/r$ (Fig. 6-2b). The maximum, at the surface, is $\\mu_0I/2\\pi b$.',
      show: ['axes', 'condLow', 'Blines', 'profile'],
      view: { position: [1.3, -7.2, 3.0], target: [1.3, 0, 0.8] },
    },
    {
      title: 'Field at a point $P$',
      text: 'Move $P$ with the slider $r$: inside, $B\\propto r$; outside, $B\\propto 1/r$. The live values give $B$ in tesla.',
      show: ['axes', 'cond', 'current', 'profile', 'point', 'marker'],
      view: { position: [2.2, -6.4, 3.0], target: [1.2, 0, 0.8] },
    },
    {
      title: 'A thin tube with a surface current',
      text: 'If the current flows only on a thin tube of radius $b$, a path inside encloses no current, so $\\mathbf{B}=0$ inside. Outside, Eq. (6-11b) still holds with $I=2\\pi bJ_s$.',
      math: '\\mathbf{B}=\\begin{cases}0, & r<b\\\\[2pt] \\mathbf{a}_\\phi\\dfrac{\\mu_0 b}{r}J_s, & r>b\\end{cases}',
      show: ['axes', 'tubeL'],
      view: { position: [2.6, -7.8, 3.4], target: [1.2, 0, 1.25] },
    },
  ],

  results(p) {
    const b = p.b * 1e-3, r = p.r * 1e-3;
    const Bv = r < b ? (MU0 * r * p.I) / (2 * Math.PI * b * b) : (MU0 * p.I) / (2 * Math.PI * r);
    return [
      { label: 'B_{max}=\\mu_0I/2\\pi b', value: fmtSI((MU0 * p.I) / (2 * Math.PI * b), 'T') },
      { label: r < b ? 'B_{\\phi1}(r)\\ (\\text{inside})' : 'B_{\\phi2}(r)\\ (\\text{outside})', value: fmtSI(Bv, 'T') },
    ];
  },

  answer: '$$\\mathbf{B}_1=\\mathbf{a}_\\phi\\frac{\\mu_0 r_1 I}{2\\pi b^2}\\ \\ (r_1\\le b),\\qquad \\mathbf{B}_2=\\mathbf{a}_\\phi\\frac{\\mu_0 I}{2\\pi r_2}\\ \\ (r_2\\ge b)$$',
};
