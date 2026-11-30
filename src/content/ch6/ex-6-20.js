// Example 6-20 (Cheng) — inductance of an air coaxial line from the stored magnetic energy.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';

const HALF = 1.3;

export default {
  id: '6-20',
  section: '6-12.1',
  title: 'Coaxial-line inductance from stored energy',
  source: 'book',
  statement: `By using stored magnetic energy, determine the inductance per unit length of an air coaxial transmission line that has a solid inner conductor of radius $a$ and a very thin outer conductor of inner radius $b$.

This is the line of Example 6-16; here we use $L=2W_m/I^2$ instead of flux linkages.`,
  params: [
    { id: 'a', label: 'a', min: 0.2, max: 0.8, step: 0.01, value: 0.42 },
    { id: 'b', label: 'b', min: 0.6, max: 2.0, step: 0.01, value: 1.25 },
  ],
  camera: { position: [4.6, -4.7, 3.2], target: [0.2, 0, 0.1] },

  build(k, p) {
    const a = p.a, b = Math.max(p.b, a + 0.15);
    // energy density relative to its maximum at r = a:  w/w(a) = (r/a)² inside, (a/r)² between
    const w = (r) => (r <= a ? (r / a) ** 2 : r <= b ? (a / r) ** 2 : NaN);
    // inner conductor: an opaque solid with the front quadrant (x > 0, y < 0) cut away (filled cut faces);
    // the thin outer conductor is translucent and has the same opening (as in Example 6-16)
    const conductors = k.group(
      k.shell({ a: 0, b: a, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: '#c8834a', metal: true }),
      k.shell({ a: b, b: b + 0.035, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: COLORS.conductor, metal: true, opacity: 0.3, order: 3 }),
    );
    const current = k.group();
    const fz = (x, y, I) => k.flow([[x, y, -HALF], [x, y, HALF]], { I, count: 4, size: 0.028 });
    current.add(fz(0.012, -0.012, 1));
    for (const f of [0.4, 0.8]) current.add(fz(f * a, -0.012, 1), fz(0.012, -f * a, 1));
    for (let i = 0; i < 9; i++) {
      const ph = (1.5 * Math.PI * (i + 0.5)) / 9, r = b + 0.05;
      current.add(fz(r * Math.cos(ph), r * Math.sin(ph), -1));
    }
    const dims = k.group(
      k.dimension([0, 0, -HALF - 0.05], [a * Math.cos(-0.6), a * Math.sin(-0.6), -HALF - 0.05], 'a', { color: '#444' }),
      k.dimension([0, 0, -HALF - 0.05], [b * Math.cos(-1.4), b * Math.sin(-1.4), -HALF - 0.05], 'b', { color: '#444' }),
    );

    // B lines (circles) on the end face
    const Blines = k.group();
    for (const r of [0.5 * a, 0.9 * a, a + 0.25 * (b - a), a + 0.6 * (b - a)]) {
      Blines.add(k.line(k.circle([0, 0, HALF + 0.02], r, [0, 0, 1], 100), { color: COLORS.B, width: 2.6 }));
    }
    Blines.add(k.label([0, -(a + 0.6 * (b - a)), HALF + 0.05], '\\mathbf{B}=\\mathbf{a}_\\phi B_\\phi(r)', { color: COLORS.B, offset: [0, -16] }));

    // energy density maps: end face and the meridian half-plane y = 0, x > 0
    const R = b + 0.02;
    const face = k.scalarPlane((q) => w(Math.hypot(q.x, q.y)), { origin: [-R, -R, HALF + 0.008], u: [2 * R, 0, 0], v: [0, 2 * R, 0], n: [120, 120], map: 'heat', range: [0, 1], holes: true, contours: [0.1, 0.25, 0.5, 0.75], contourColor: '#7a2e00' });
    const side = k.scalarPlane((q) => w(Math.abs(q.x)), { origin: [0, -0.014, -HALF], u: [R, 0, 0], v: [0, 0, 2 * HALF], n: [100, 4], map: 'heat', range: [0, 1], holes: true });
    side.traverse((o) => { if (o.isMesh) o.renderOrder = 1e7; }); // in front of the conductor's cut face (caps use renderOrder ≥ 1000)
    k.legend('heat', [0, 1], 'w_m/w_m(a)', { layer: 'energy' });
    const energy = k.group(face, side,
      k.label([a, 0, HALF + 0.05], '\\text{max at } r=a', { color: '#8f2d00', size: 14, offset: [60, 16] }));

    // ring elements 2πr dr on the end face
    const ring = (r, dr, z) => k.shell({ a: r, b: r + dr, z0: z, z1: z + 0.025 }, { color: COLORS.diff, opacity: 0.9 });
    const r1 = 0.6 * a, r2 = a + 0.45 * (b - a);
    const ringIn = k.group(ring(r1, 0.035, HALF + 0.02),
      k.label([-r1, 0, HALF + 0.06], '2\\pi r\\,dr', { color: COLORS.diff, offset: [-30, 12] }));
    const ringOut = k.group(ring(r2, 0.04, HALF + 0.02),
      k.label([-r2, 0, HALF + 0.06], '2\\pi r\\,dr', { color: COLORS.diff, offset: [-30, 12] }));

    return {
      axes: k.axes({ length: [b + 0.6, b + 0.6, HALF + 0.5], labels: true }),
      conductors, current, dims, Blines, energy, ringIn, ringOut,
    };
  },

  steps: [
    {
      title: 'The coaxial line again',
      text: 'A uniform current $I$ in the solid inner conductor, $-I$ in the thin outer one. From Example 6-16:',
      math: 'B_{\\phi1}=\\frac{\\mu_0rI}{2\\pi a^2}\\ (r\\le a),\\qquad B_{\\phi2}=\\frac{\\mu_0I}{2\\pi r}\\ (a\\le r\\le b)',
      show: ['axes', 'conductors', 'current', 'dims', 'Blines'],
    },
    {
      title: 'Energy density',
      text: 'The colour shows $w_m=B^2/2\\mu_0$. It grows as $r^2$ inside the conductor, is largest at its surface, and falls as $1/r^2$ between the conductors. Outside the line $B=0$.',
      math: 'w_m=\\frac{B^2}{2\\mu_0}\\quad(\\mathrm{J/m^3})',
      show: ['axes', 'conductors', 'energy', 'dims'],
      view: { position: [3.3, -3.8, 4.4], target: [0.2, 0, 0.4] },
    },
    {
      title: 'Energy inside the inner conductor',
      text: 'Integrate over rings of area $2\\pi r\\,dr$ in a unit length.',
      math: "W'_{m1}=\\frac{1}{2\\mu_0}\\int_0^aB_{\\phi1}^2\\,2\\pi r\\,dr=\\frac{\\mu_0I^2}{4\\pi a^4}\\int_0^ar^3dr=\\frac{\\mu_0I^2}{16\\pi}\\ (\\mathrm{J/m})",
      add: ['ringIn'],
    },
    {
      title: 'Energy between the conductors',
      math: "W'_{m2}=\\frac{1}{2\\mu_0}\\int_a^bB_{\\phi2}^2\\,2\\pi r\\,dr=\\frac{\\mu_0I^2}{4\\pi}\\int_a^b\\frac{dr}{r}=\\frac{\\mu_0I^2}{4\\pi}\\ln\\frac ba\\ (\\mathrm{J/m})",
      hide: ['ringIn'],
      add: ['ringOut'],
    },
    {
      title: 'Inductance per unit length',
      text: 'From $L=2W_m/I^2$ (Eq. 6-175). Same as Eq. (6-140), but the internal part $\\mu_0/8\\pi$ came out much more simply than through partial flux linkages.',
      math: "L'=\\frac{2}{I^2}(W'_{m1}+W'_{m2})=\\frac{\\mu_0}{8\\pi}+\\frac{\\mu_0}{2\\pi}\\ln\\frac ba\\quad(\\mathrm{H/m})",
      show: ['axes', 'conductors', 'current', 'energy', 'dims'],
      view: 'home',
    },
  ],

  results(p) {
    const b = Math.max(p.b, p.a + 0.15);
    const W1 = MU0 / (16 * Math.PI), W2 = (MU0 / (4 * Math.PI)) * Math.log(b / p.a);
    return [
      { label: "W'_{m1}\\ (I=1\\,\\text{A})", value: fmtSI(W1, 'J/m') },
      { label: "W'_{m2}", value: fmtSI(W2, 'J/m') },
      { label: "L'=2W'_m/I^2", value: fmtSI(2 * (W1 + W2), 'H/m') },
    ];
  },

  answer: "$$L'=\\frac{\\mu_0}{8\\pi}+\\frac{\\mu_0}{2\\pi}\\ln\\frac{b}{a}\\quad(\\mathrm{H/m})$$",
};
