// Example 6-16 (Cheng) — inductance per unit length of an air coaxial line.
// Reference implementation: other examples follow this structure (see CONTENT_GUIDE.md).
import { COLORS } from '../../engine/colors.js';
import { V, fromCyl, fmtSI, MU0 } from '../../engine/math.js';

const HALF = 1.6; // half-length of the piece of cable we draw

export default {
  id: '6-16',
  section: '6-11',
  title: 'Inductance of an air coaxial line',
  source: 'slides',
  statement: `An air coaxial transmission line has a solid inner conductor of radius $a$ and a very thin outer conductor of inner radius $b$. The inner conductor carries a uniform current $I$ and the outer conductor the return current $-I$.

Determine the inductance per unit length of the line.`,

  params: [
    { id: 'a', label: 'a', min: 0.2, max: 0.8, step: 0.01, value: 0.42 },
    { id: 'b', label: 'b', min: 0.6, max: 2.0, step: 0.01, value: 1.25 },
  ],
  camera: { position: [4.6, -4.4, 2.6], target: [0, 0, 0.2] },

  build(k, p) {
    const a = p.a;
    const b = Math.max(p.b, a + 0.15);
    // B in units of μ0 I / 2π
    const Bphi = (r) => (r < a ? r / (a * a) : r < b ? 1 / r : 0);
    const B = (x) => {
      const r = Math.hypot(x.x, x.y);
      return fromCyl(x, 0, Bphi(r), 0);
    };
    const ZT = HALF + 0.012; // the cable's top end face: cross-section where the contours and field circles are drawn
    const CUT = 1.5 * Math.PI; // the quadrant φ ∈ (3π/2, 2π) (x > 0, y < 0, facing the camera) is cut away

    // conductors: inner solid copper, opaque, with the front quadrant cut away (filled cut faces);
    // outer thin shell (translucent, so the field between the conductors stays visible) with the same opening
    // (a closed 3/4-cylinder sector: exact filled cut faces from every viewing angle)
    const inner = k.shell({ a: 0, b: a, phi0: 0, phi1: CUT, z0: -HALF, z1: HALF }, { color: '#c8834a', metal: true });
    const outer = k.shell({ a: b, b: b + 0.035, phi0: 0, phi1: CUT, z0: -HALF, z1: HALF }, { color: COLORS.conductor, metal: true, opacity: 0.3, order: 3 });

    // current: +z in the inner conductor (dots on the two cut faces and the axis), −z in the outer one
    const fz = (x, y, I) => k.flow([[x, y, -HALF], [x, y, HALF]], { I, count: 4, size: 0.028 });
    const innerFlow = [fz(0.012, -0.012, +1)];
    for (const f of [0.35, 0.7, 0.95]) innerFlow.push(fz(f * a, -0.012, +1), fz(0.012, -f * a, +1));
    const outerFlow = [];
    for (let i = 0; i < 10; i++) {
      const phi = (CUT * (i + 0.5)) / 10;
      const r = b + 0.05;
      outerFlow.push(fz(r * Math.cos(phi), r * Math.sin(phi), -1));
    }

    // Ampèrian paths, all drawn in the cross-section at the top end face
    const r1 = 0.62 * a, r2 = (a + b) / 2, r3 = b + 0.3;
    const loop = (r) => k.line(k.circle([0, 0, ZT + 0.004], r), { color: COLORS.amp, width: 4, dashed: true, dash: 0.08, gap: 0.05 });
    const ampInner = k.group(
      loop(r1),
      k.disk([0, 0, ZT - 0.004], r1, [0, 0, 1], { color: COLORS.J, opacity: 0.55, order: 4 }), // enclosed current I r²/a²
      k.label([r1 * Math.cos(-2.4), r1 * Math.sin(-2.4), ZT], 'I\\,\\tfrac{r^2}{a^2}', { color: COLORS.J, offset: [-58, 4] }),
      k.label([r1, 0, ZT], 'C_1', { color: COLORS.amp, offset: [16, 6] }),
    );
    const ampOuter = k.group(loop(r2), k.label([r2 * Math.cos(-0.25), r2 * Math.sin(-0.25), ZT], 'C_2', { color: COLORS.amp, offset: [14, 8] }));
    const ampOut = k.group(loop(r3), k.label([r3 * Math.cos(-0.25), r3 * Math.sin(-0.25), ZT], 'C_3', { color: COLORS.amp, offset: [14, 8] }));

    // B field lines (circles): inside the copper on the end face (and in the cut-away quadrant lower down),
    // between the conductors on three planes
    const seedsIn = [0.35, 0.72, 0.95].map((f) => f * a);
    const seedsOut = [a + 0.12 * (b - a), a + 0.38 * (b - a), a + 0.7 * (b - a)];
    const Bin = k.group(...[-0.9, ZT].map((z) => k.fieldLines(B, seedsIn.map((r) => [r, 0, z]), { color: COLORS.B, width: 3.2, arrows: 3, arrowSize: 0.065, step: 0.02 })));
    const Bout = k.group(...[-1.1, 0, ZT].map((z) => k.fieldLines(B, seedsOut.map((r) => [r, 0, z]), { color: COLORS.B, width: 3, arrows: 4, step: 0.03 })));
    const Blabel = k.label([seedsOut[1] * Math.cos(-0.9), seedsOut[1] * Math.sin(-0.9), 0.2], '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi', { color: COLORS.B });

    // B(r) profile drawn above the cable, in the plane y = 0
    const z0 = HALF + 0.5; // B·a ≤ 1, so the peak of the curve is 0.6 above the baseline
    const prof = k.curve((r) => [r, 0, z0 + 0.6 * Bphi(r) * a], 0, b + 0.5, 240);
    const profile = k.group(
      k.line([[0, 0, z0], [b + 0.6, 0, z0]], { color: '#555', width: 1.5 }),
      k.line([[0, 0, z0], [0, 0, z0 + 0.7]], { color: '#555', width: 1.5 }),
      k.line(prof, { color: COLORS.B, width: 4 }),
      k.label([b + 0.7, 0, z0], 'r', { color: '#555', bg: 'none' }),
      k.label([0, 0, z0 + 0.7], 'B(r)', { color: COLORS.B, offset: [-34, 0] }),
      k.label([a, 0, z0], 'a', { color: '#555', bg: 'none', offset: [0, -14] }),
      k.label([b, 0, z0], 'b', { color: '#555', bg: 'none', offset: [0, -14] }),
      k.label([a * 0.5, 0, z0 + 0.3], '\\propto r', { color: COLORS.B, size: 14, offset: [-22, 6] }),
      k.label([(a + b) / 2 + 0.2, 0, z0 + 0.42], '\\propto 1/r', { color: COLORS.B, size: 14 }),
    );

    // unit-length strips in the plane y = 0 (x > 0), for the flux linkage — just in front of the copper cut face
    const YS = -0.012;
    // order: drawn after the section caps (which use renderOrder ≥ 1000)
    const strip = (x0, x1, color, op) => k.rect([x0, YS, -0.5], [x1 - x0, 0, 0], [0, 0, 1], { color, opacity: op, edges: color, order: 1e7 });
    const rs = a + 0.45 * (b - a);
    const extStrip = k.group(
      strip(a, b, COLORS.diff, 0.14),
      strip(rs, rs + 0.05, COLORS.diff, 0.75),
      k.label([rs + 0.03, YS, 0.5], 'dr', { color: COLORS.diff, offset: [0, 14] }),
      k.dimension([a, YS, -0.62], [b, YS, -0.62], '', { color: COLORS.diff }),
      k.label([b, YS, 0], '1\\,\\text{m}', { color: COLORS.diff, offset: [26, 0] }),
      k.vectorField(B, [-0.3, 0, 0.3].map((z) => V(rs + 0.025, YS, z)), { color: COLORS.B, scale: 0.35, mode: 'unit' }),
    );
    const ri = 0.55 * a;
    const intStrip = k.group(
      strip(0, a, COLORS.diff, 0.35),
      strip(ri, ri + 0.04, COLORS.diff, 0.9),
      k.label([ri, YS, 0.5], 'dr', { color: COLORS.diff, offset: [0, 14] }),
      k.label([a, YS, 0.25], '\\text{links only } I\\,r^2/a^2', { color: COLORS.diff, cls: 'note', offset: [70, 0] }),
    );

    const dims = k.group(
      k.dimension([0, 0, -HALF - 0.05], [a * Math.cos(-2.2), a * Math.sin(-2.2), -HALF - 0.05], 'a', { color: '#444' }),
      k.dimension([0, 0, -HALF - 0.05], [b * Math.cos(-2.6), b * Math.sin(-2.6), -HALF - 0.05], 'b', { color: '#444' }),
    );

    return {
      axes: k.axes({ length: [b + 0.7, b + 0.7, HALF + 0.25], labels: true }),
      conductors: k.group(inner, outer),
      current: k.group(...innerFlow, ...outerFlow,
        k.label([a * Math.cos(-0.75), a * Math.sin(-0.75), HALF], '+I', { color: COLORS.J, offset: [10, 22] }),
        k.label([b * Math.cos(1.25 * Math.PI), b * Math.sin(1.25 * Math.PI), HALF], '-I', { color: COLORS.J, offset: [-10, 20] })),
      dims,
      ampInner, ampOuter, ampOut,
      Bin, Bout, Blabel,
      profile,
      extStrip, intStrip,
    };
  },

  steps: [
    {
      title: 'Geometry and currents',
      text: 'Inner solid conductor of radius $a$ carries $I$ in $+\\mathbf{a}_z$, uniformly spread over its cross-section. The thin outer conductor at $r=b$ carries the return current $-I$. By symmetry $\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi(r)$.',
      show: ['axes', 'conductors', 'current', 'dims'],
      view: { position: [4.6, -4.4, 2.6], target: [0, 0, 0.2] },
    },
    {
      title: 'Ampère’s law inside, $0\\le r\\le a$',
      text: 'The contour $C_1$ encloses only the fraction $r^2/a^2$ of the current (shaded disk).',
      math: '\\oint_{C_1}\\mathbf{B}_1\\cdot d\\boldsymbol{\\ell}=\\mu_0 I\\frac{r^2}{a^2}\;\\Rightarrow\;\\mathbf{B}_1=\\mathbf{a}_\\phi\\,\\frac{\\mu_0 I r}{2\\pi a^2}',
      add: ['ampInner'],
      dim: ['current'],
      view: { position: [1.8, -2.0, 3.9], target: [0, 0, 1.3] },
    },
    {
      title: 'Field lines inside the conductor',
      text: 'Circles around the axis; $B_1$ grows linearly with $r$.',
      hide: ['current'],
      add: ['Bin'],
      dim: ['ampInner'],
    },
    {
      title: 'Ampère’s law between the conductors, $a\\le r\\le b$',
      text: '$C_2$ encloses the full current $I$.',
      math: '\\oint_{C_2}\\mathbf{B}_2\\cdot d\\boldsymbol{\\ell}=\\mu_0 I\;\\Rightarrow\;\\mathbf{B}_2=\\mathbf{a}_\\phi\\,\\frac{\\mu_0 I}{2\\pi r}',
      hide: ['ampInner'],
      add: ['ampOuter', 'Bout', 'Blabel'],
      dim: ['Bin'],
      view: { position: [4.2, -4.1, 3.6], target: [0, 0, 0.3] },
    },
    {
      title: 'Outside, $r>b$: no field',
      text: '$C_3$ encloses $I-I=0$, so $\\mathbf{B}=0$ outside the line. The profile above the cable summarizes $B(r)$.',
      math: 'B(r)=\\begin{cases}\\dfrac{\\mu_0 I r}{2\\pi a^2} & r\\le a\\\\[6pt] \\dfrac{\\mu_0 I}{2\\pi r} & a\\le r\\le b\\\\[6pt] 0 & r>b\\end{cases}',
      hide: ['ampOuter', 'Blabel'],
      add: ['ampOut', 'Bin', 'profile'],
      view: { position: [4.6, -7.2, 3.5], target: [0.4, 0, 0.85] },
    },
    {
      title: 'External flux linkage, $a\\le r\\le b$',
      text: 'Take a strip of length 1 m and width $dr$ in a plane containing the axis. All the flux through it links the full current $I$.',
      math: "\\Lambda'_{ext}=\\int_a^b B_2\\,dr=\\frac{\\mu_0 I}{2\\pi}\\ln\\frac{b}{a}",
      show: ['axes', 'conductors', 'extStrip', 'Bout', 'dims'],
      dim: ['Bout'],
      view: { position: [4.4, -6.6, 1.7], target: [0.5, 0, 0.1] },
    },
    {
      title: 'Internal flux linkage — partial linkage',
      text: 'Inside the conductor the flux through a strip at radius $r$ links only the fraction $r^2/a^2$ of $I$.',
      math: "d\\Lambda'_{int}=\\frac{r^2}{a^2}B_1\\,dr\;\\Rightarrow\;\\Lambda'_{int}=\\frac{\\mu_0 I}{2\\pi a^4}\\int_0^a r^3dr=\\frac{\\mu_0 I}{8\\pi}",
      show: ['axes', 'conductors', 'intStrip', 'Bin', 'dims'],
      view: { position: [3.8, -6.2, 1.7], target: [0.3, 0, 0.1] },
    },
    {
      title: 'Inductance per unit length',
      text: 'Add both linkages and divide by $I$. The first term is the *internal* inductance, the second the *external* inductance.',
      math: "L'=\\frac{\\Lambda'}{I}=\\frac{\\mu_0}{8\\pi}+\\frac{\\mu_0}{2\\pi}\\ln\\frac{b}{a}\\quad(\\mathrm{H/m})",
      show: ['axes', 'conductors', 'current', 'Bin', 'Bout', 'profile', 'dims'],
      dim: ['current'],
      view: { position: [6.0, -6.3, 3.6], target: [0.3, 0, 0.8] },
    },
  ],

  results(p) {
    const b = Math.max(p.b, p.a + 0.15);
    const Lint = MU0 / (8 * Math.PI);
    const Lext = (MU0 / (2 * Math.PI)) * Math.log(b / p.a);
    return [
      { label: 'b/a', value: (b / p.a).toFixed(2) },
      { label: "L'_{int}=\\mu_0/8\\pi", value: fmtSI(Lint, 'H/m') },
      { label: "L'_{ext}=\\tfrac{\\mu_0}{2\\pi}\\ln(b/a)", value: fmtSI(Lext, 'H/m') },
      { label: "L'", value: fmtSI(Lint + Lext, 'H/m') },
    ];
  },

  answer: "$$L'=\\frac{\\mu_0}{8\\pi}+\\frac{\\mu_0}{2\\pi}\\ln\\frac{b}{a}\\ \\ \\mathrm{(H/m)}$$ The internal part $\\mu_0/8\\pi = 0.05\\ \\mu\\mathrm{H/m}$ does not depend on the radius $a$.",
};
