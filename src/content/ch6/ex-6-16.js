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

    // conductors: inner solid copper (translucent), outer thin shell with a cut-away
    const inner = k.cylinder([0, 0, -HALF], [0, 0, HALF], a, { color: '#c8834a', metal: true, opacity: 0.45 });
    const outer = k.shell({ a: b, b: b + 0.035, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: COLORS.conductor, metal: true, opacity: 0.35 });

    // current: +z in the inner conductor, −z in the outer one
    const innerFlow = [];
    for (const [r, n] of [[0, 1], [0.55 * a, 4], [0.85 * a, 7]]) {
      for (let i = 0; i < n; i++) {
        const phi = (2 * Math.PI * i) / n;
        innerFlow.push(k.flow([[r * Math.cos(phi), r * Math.sin(phi), -HALF], [r * Math.cos(phi), r * Math.sin(phi), HALF]], { I: +1, count: 4, size: 0.026 }));
      }
    }
    const outerFlow = [];
    for (let i = 0; i < 10; i++) {
      const phi = (1.5 * Math.PI * (i + 0.5)) / 10;
      const r = b + 0.018;
      outerFlow.push(k.flow([[r * Math.cos(phi), r * Math.sin(phi), -HALF], [r * Math.cos(phi), r * Math.sin(phi), HALF]], { I: -1, count: 4, size: 0.026 }));
    }

    // Ampèrian paths
    const r1 = 0.62 * a, r2 = (a + b) / 2, r3 = b + 0.3;
    const loop = (r, z) => k.line(k.circle([0, 0, z], r), { color: COLORS.amp, width: 4, dashed: true, dash: 0.08, gap: 0.05 });
    const ampInner = k.group(
      loop(r1, 0.9),
      k.shell({ a: 0, b: r1, z0: 0.895, z1: 0.905 }, { color: COLORS.J, opacity: 0.45 }), // enclosed current I r²/a²
      k.label([r1 * 0.7, -r1 * 0.7, 1.05], 'I\\,\\tfrac{r^2}{a^2}', { color: COLORS.J }),
      k.label([r1, 0, 0.9], 'C_1', { color: COLORS.amp, offset: [16, 0] }),
    );
    const ampOuter = k.group(loop(r2, 0.9), k.label([r2, 0, 0.9], 'C_2', { color: COLORS.amp, offset: [16, 0] }));
    const ampOut = k.group(loop(r3, 0.9), k.label([r3, 0, 0.9], 'C_3', { color: COLORS.amp, offset: [16, 0] }));

    // B field lines (circles) on three planes
    const seedsIn = [0.35, 0.7, 0.95].map((f) => f * a);
    const seedsOut = [a + 0.12 * (b - a), a + 0.38 * (b - a), a + 0.7 * (b - a)];
    const Bin = k.group(...[-1.1, 0, 1.1].map((z) => k.fieldLines(B, seedsIn.map((r) => [r, 0, z]), { color: COLORS.B, width: 2.6, arrows: 3, step: 0.02 })));
    const Bout = k.group(...[-1.1, 0, 1.1].map((z) => k.fieldLines(B, seedsOut.map((r) => [r, 0, z]), { color: COLORS.B, width: 2.6, arrows: 4, step: 0.03 })));
    const Blabel = k.label([0, -seedsOut[1], 0.15], '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi', { color: COLORS.B });

    // B(r) profile drawn above the cable, in the plane y = 0
    const z0 = HALF + 0.25; // B·a ≤ 1, so the peak of the curve is 0.7 above the baseline
    const prof = k.curve((r) => [r, 0, z0 + 0.7 * Bphi(r) * a], 0, b + 0.5, 240);
    const profile = k.group(
      k.line([[0, 0, z0], [b + 0.6, 0, z0]], { color: '#555', width: 1.5 }),
      k.line([[0, 0, z0], [0, 0, z0 + 0.8]], { color: '#555', width: 1.5 }),
      k.line(prof, { color: COLORS.B, width: 4 }),
      k.label([b + 0.7, 0, z0], 'r', { color: '#555' }),
      k.label([0, 0, z0 + 0.9], 'B(r)', { color: COLORS.B }),
      k.label([a, 0, z0 - 0.12], 'a', { color: '#555' }),
      k.label([b, 0, z0 - 0.12], 'b', { color: '#555' }),
      k.label([a * 0.5, 0, z0 + 0.62], '\\propto r', { color: COLORS.B, size: 14 }),
      k.label([(a + b) / 2 + 0.2, 0, z0 + 0.5], '\\propto 1/r', { color: COLORS.B, size: 14 }),
    );

    // unit-length strips in the plane y = 0 (x > 0), for the flux linkage
    const strip = (x0, x1, color, op) => k.rect([x0, 0, -0.5], [x1 - x0, 0, 0], [0, 0, 1], { color, opacity: op, edges: color });
    const rs = a + 0.45 * (b - a);
    const extStrip = k.group(
      strip(a, b, COLORS.diff, 0.12),
      strip(rs, rs + 0.05, COLORS.diff, 0.65),
      k.label([rs + 0.03, 0, 0.62], 'dr', { color: COLORS.diff }),
      k.dimension([a, -0.01, -0.62], [b, -0.01, -0.62], '', { color: COLORS.diff }),
      k.label([b + 0.1, 0, 0], '1\\,\\text{m}', { color: COLORS.diff }),
      k.vectorField(B, [-0.3, 0, 0.3].map((z) => V(rs + 0.025, 0, z)), { color: COLORS.B, scale: 0.35, mode: 'unit' }),
    );
    const ri = 0.55 * a;
    const intStrip = k.group(
      strip(0, a, COLORS.diff, 0.12),
      strip(ri, ri + 0.04, COLORS.diff, 0.7),
      k.label([ri, 0, 0.62], 'dr', { color: COLORS.diff }),
      k.label([-0.55, 0, 0.75], '\\text{links only } I\\,r^2/a^2', { color: COLORS.diff, cls: 'note' }),
    );

    const dims = k.group(
      k.dimension([0, 0, -HALF - 0.05], [a * Math.cos(-0.6), a * Math.sin(-0.6), -HALF - 0.05], 'a', { color: '#444' }),
      k.dimension([0, 0, -HALF - 0.05], [b * Math.cos(-1.4), b * Math.sin(-1.4), -HALF - 0.05], 'b', { color: '#444' }),
      k.label([0, 0, HALF + 0.12], '+I', { color: COLORS.J }),
      k.label([b * Math.cos(0.75 * Math.PI), b * Math.sin(0.75 * Math.PI), HALF + 0.12], '-I', { color: COLORS.J }),
    );

    return {
      axes: k.axes({ length: [b + 0.7, b + 0.7, HALF + 0.4], labels: true }),
      conductors: k.group(inner, outer),
      current: k.group(...innerFlow, ...outerFlow),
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
      math: '\\oint_{C_1}\\mathbf{B}_1\\cdot d\\boldsymbol{\\ell}=\\mu_0 I\\frac{r^2}{a^2}\\;\\Rightarrow\\;\\mathbf{B}_1=\\mathbf{a}_\\phi\\,\\frac{\\mu_0 I r}{2\\pi a^2}',
      add: ['ampInner'],
      view: { position: [2.2, -2.4, 3.4], target: [0, 0, 0.6] },
    },
    {
      title: 'Field lines inside the conductor',
      text: 'Circles around the axis; $B_1$ grows linearly with $r$.',
      hide: ['current'],
      add: ['Bin'],
    },
    {
      title: 'Ampère’s law between the conductors, $a\\le r\\le b$',
      text: '$C_2$ encloses the full current $I$.',
      math: '\\oint_{C_2}\\mathbf{B}_2\\cdot d\\boldsymbol{\\ell}=\\mu_0 I\\;\\Rightarrow\\;\\mathbf{B}_2=\\mathbf{a}_\\phi\\,\\frac{\\mu_0 I}{2\\pi r}',
      hide: ['ampInner'],
      add: ['ampOuter', 'Bout', 'Blabel'],
      view: { position: [4.2, -4.0, 3.2], target: [0, 0, 0.3] },
    },
    {
      title: 'Outside, $r>b$: no field',
      text: '$C_3$ encloses $I-I=0$, so $\\mathbf{B}=0$ outside the line. The profile above the cable summarizes $B(r)$.',
      math: 'B(r)=\\begin{cases}\\dfrac{\\mu_0 I r}{2\\pi a^2} & r\\le a\\\\[6pt] \\dfrac{\\mu_0 I}{2\\pi r} & a\\le r\\le b\\\\[6pt] 0 & r>b\\end{cases}',
      hide: ['ampOuter'],
      add: ['ampOut', 'Bin', 'profile'],
      view: { position: [3.6, -5.2, 3.6], target: [0.5, 0, 1.0] },
    },
    {
      title: 'External flux linkage, $a\\le r\\le b$',
      text: 'Take a strip of length 1 m and width $dr$ in a plane containing the axis. All the flux through it links the full current $I$.',
      math: "\\Lambda'_{ext}=\\int_a^b B_2\\,dr=\\frac{\\mu_0 I}{2\\pi}\\ln\\frac{b}{a}",
      show: ['axes', 'conductors', 'extStrip', 'Bout', 'dims'],
      view: 'front',
    },
    {
      title: 'Internal flux linkage — partial linkage',
      text: 'Inside the conductor the flux through a strip at radius $r$ links only the fraction $r^2/a^2$ of $I$.',
      math: "d\\Lambda'_{int}=\\frac{r^2}{a^2}B_1\\,dr\\;\\Rightarrow\\;\\Lambda'_{int}=\\frac{\\mu_0 I}{2\\pi a^4}\\int_0^a r^3dr=\\frac{\\mu_0 I}{8\\pi}",
      show: ['axes', 'conductors', 'intStrip', 'Bin', 'dims'],
      view: 'front',
    },
    {
      title: 'Inductance per unit length',
      text: 'Add both linkages and divide by $I$. The first term is the *internal* inductance, the second the *external* inductance.',
      math: "L'=\\frac{\\Lambda'}{I}=\\frac{\\mu_0}{8\\pi}+\\frac{\\mu_0}{2\\pi}\\ln\\frac{b}{a}\\quad(\\mathrm{H/m})",
      show: ['axes', 'conductors', 'current', 'Bin', 'Bout', 'profile', 'dims'],
      view: { position: [4.6, -4.4, 2.6], target: [0, 0, 0.2] },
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
