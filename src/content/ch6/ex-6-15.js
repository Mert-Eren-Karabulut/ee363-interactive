// Example 6-15 (Cheng) — inductance per unit length of a long air-core solenoid (assigned as homework).
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';
import { ringGrid, solenoidRings, helixPts, plot2D } from './_b-helpers.js';

const S = 0.1; // scene units per cm

/** On-axis B_z / (μ0 n I) of a finite solenoid of length l, radius a (centred at 0). */
const axial = (z, a, l) => 0.5 * ((z + l / 2) / Math.hypot(z + l / 2, a) - (z - l / 2) / Math.hypot(z - l / 2, a));

export default {
  id: '6-15',
  section: '6-11',
  title: 'Inductance per unit length of a long solenoid',
  source: 'book',
  statement: `Find the inductance per unit length of a very long solenoid with air core having $n$ turns per unit length.

*Assigned in class ("Do Example 6-15").* The sliders also set a finite length $\\ell$, to see how good the long-solenoid formula is.`,
  params: [
    { id: 'n', label: 'n', min: 100, max: 3000, step: 50, value: 1000, unit: '\\text{turns/m}' },
    { id: 'a', label: 'a', min: 1, max: 8, step: 0.1, value: 4, unit: '\\text{cm}', hint: 'radius' },
    { id: 'l', label: '\\ell', min: 10, max: 60, step: 1, value: 40, unit: '\\text{cm}', hint: 'length (finite coil)' },
  ],
  camera: { position: [0.6, -5.0, 1.5], target: [0, 0, 0.1] },

  build(k, p) {
    const a = p.a * S, l = p.l * S;
    const turnsDrawn = Math.max(6, Math.min(32, Math.round((p.n * p.l) / 100 / 12)));
    const helix = helixPts(a, -l / 2, l / 2, turnsDrawn, 36);
    const coil = k.group(
      k.tube(helix, { radius: 0.018, color: '#b5651d' }),
      k.flow(helix, { I: 1, count: Math.round(turnsDrawn * 2.5), size: 0.026, speed: 1.2 }),
    );
    // cut-away coil for the steps about the inside: the back half of every turn (local y ≥ 0, away from
    // the camera) as wire, the front half only as a faint thin line
    const halves = (keep) => {
      const segs = [];
      let cur = [];
      for (const q of helix) {
        if (keep(q)) cur.push(q);
        else if (cur.length) { segs.push(cur); cur = []; }
      }
      if (cur.length) segs.push(cur);
      return segs.filter((c) => c.length > 2);
    };
    const coilCut = k.group(
      ...halves((q) => q.y >= -0.004).flatMap((c) => [k.tube(c, { radius: 0.018, color: '#b5651d' }), k.flow(c, { I: 1, count: 1, size: 0.026, speed: 1.2, closed: false })]),
      ...halves((q) => q.y <= 0.004).map((c) => k.line(c, { color: '#b5651d', width: 1.4, opacity: 0.3 })),
    );

    // field of the finite solenoid (rings), normalised so that B∞ = μ0 n I → 1
    const NR = 50;
    const grid = ringGrid(solenoidRings(a, -l / 2, l / 2, NR, l), { rmax: a + 2.2, zmin: -l / 2 - 2, zmax: l / 2 + 2, nr: 60, nz: 120 });
    const seeds = [];
    for (const phi of [0, Math.PI]) for (const f of [0.15, 0.45, 0.75]) seeds.push([f * a * Math.cos(phi), f * a * Math.sin(phi), 0]);
    const lines = k.fieldLines(grid.B, seeds, { color: COLORS.B, width: 2.6, step: 0.03, maxSteps: 1400, arrows: 4, bounds: [[-a - 2.1, -a - 2.1, -l / 2 - 1.95], [a + 2.1, a + 2.1, l / 2 + 1.95]] });

    // uniform field inside (ideal long solenoid)
    const ideal = k.group(
      k.vectorField(() => V(0, 0, 1), [-0.6, 0, 0.6].flatMap((x) => [-0.4, 0.4].map((z) => V(x * a, 0, z * l * 0.6))), { color: COLORS.B, scale: 0.4, mode: 'unit' }),
      k.label([0, 0, 0.25 * l], 'B=\\mu_0nI', { color: COLORS.B, offset: [0, 26] }),
      k.label([a + 0.75, 0, -l * 0.35], 'B\\approx0', { color: COLORS.B }),
    );

    // Ampère path: one long side inside, one outside
    const x1 = 0.45 * a, x2 = a + 0.45, h = Math.min(1.0, l * 0.3);
    const amp = k.group(
      k.line([[x1, 0, -h / 2], [x2, 0, -h / 2], [x2, 0, h / 2], [x1, 0, h / 2], [x1, 0, -h / 2]], { color: COLORS.amp, width: 4, dashed: true, dash: 0.07, gap: 0.045 }),
      k.arrow([x1, 0, -0.2], [0, 0, 0.4], { color: COLORS.amp, head: 0.12, shaft: 0.015 }),
      k.label([x2 + 0.2, 0, h / 2], 'C', { color: COLORS.amp }),
      k.label([x1 - 0.12, 0, h / 2 + 0.12], 'L', { color: COLORS.amp, size: 15, offset: [-14, 0] }),
    );

    // cross-section S
    const Sdisk = k.group(
      k.disk([0, 0, 0], a * 0.99, [0, 0, 1], { color: COLORS.gauss, opacity: 0.45 }),
      k.line(k.circle([0, 0, 0], a), { color: COLORS.gauss, width: 3 }),
      k.label([0, 0, 0.02], 'S=\\pi a^2', { color: COLORS.gauss, offset: [0, 18] }),
    );

    // a unit-length (1 m ↔ 100 cm, here a 10-cm piece shown) segment: n turns per unit length
    const seg = Math.min(l * 0.5, 10 * S);
    const piece = k.group(
      k.tube(helixPts(a + 0.012, -seg / 2, seg / 2, Math.max(2, Math.round(turnsDrawn * seg / l)), 36), { radius: 0.024, color: COLORS.diff }),
      k.dimension([-a - 0.25, 0, -seg / 2], [-a - 0.25, 0, seg / 2], '', { color: COLORS.diff }),
      k.label([-a - 0.35, 0, 0], `${(seg / S).toFixed(0)}\\,\\text{cm}:\\ ${Math.round(p.n * seg / S / 100)}\\ \\text{turns}`, { color: COLORS.diff, offset: [0, 10] }),
    );

    // axial profile, drawn sideways next to the coil: horizontal = B_z/μ0nI, vertical = z
    const zs = [], bs = [];
    const zr = l / 2 + 1.6;
    for (let i = 0; i <= 200; i++) { const z = -zr + (2 * zr * i) / 200; zs.push(z); bs.push(axial(z, a, l)); }
    const pl = plot2D(k, { origin: [-a - 0.7, 0, -zr], ex: [0, 0, 1], ey: [-1, 0, 0], w: 2 * zr, h: 1.1, xs: zs, ys: bs, xr: [-zr, zr], yr: [0, 1], frame: false, color: COLORS.B, width: 3.5 });
    const profile = k.group(
      pl.group,
      k.line([pl.at(-zr, 0), pl.at(zr, 0)], { color: '#555', width: 1.5 }),
      k.line([pl.at(-zr, 1), pl.at(zr, 1)], { color: '#999', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label(pl.at(0, 1), '\\mu_0nI', { color: '#777', size: 14, offset: [0, 16] }),
      k.label(pl.at(-l / 2 - 0.2, axial(l / 2, a, l)), '\\approx\\tfrac12\\mu_0nI', { color: COLORS.B, size: 14, offset: [-50, 0] }),
      k.label(pl.at(-zr, 0.75), 'B_z\\ \\text{on the axis}', { color: COLORS.B, size: 15, offset: [60, 0] }),
      k.line([[-a, 0, l / 2], pl.at(l / 2, 0)], { color: '#aaa', width: 1, dashed: true, dash: 0.05, gap: 0.05 }),
      k.line([[-a, 0, -l / 2], pl.at(-l / 2, 0)], { color: '#aaa', width: 1, dashed: true, dash: 0.05, gap: 0.05 }),
    );

    // the coil is built along z and then laid horizontally (its axis along the screen)
    const layers = {
      coil, coilCut, ideal, amp, Sdisk, piece, lines, profile,
      dims: k.group(k.dimension([0, 0, l / 2 + 0.1], [-a, 0, l / 2 + 0.1], 'a', { color: '#444' })),
    };
    for (const [n, o] of Object.entries(layers)) { layers[n] = k.group(o); layers[n].rotation.y = Math.PI / 2; }
    return layers;
  },

  steps: [
    {
      title: 'A long air-core solenoid',
      text: '$n$ turns per unit length, current $I$, cross-section $S=\\pi a^2$. "Very long" means the length is much greater than the cross-section dimensions.',
      show: ['coil', 'dims'],
    },
    {
      title: 'Field inside (Example 6-3)',
      text: 'Apply Ampère’s law to the rectangular path $C$ with one side of length $L$ inside and one outside, where $B\\approx0$. The path encloses $nL$ turns.',
      math: '\\oint_C\\mathbf{B}\\cdot d\\boldsymbol{\\ell}=BL=\\mu_0nLI\\;\\Rightarrow\\;B=\\mu_0nI',
      hide: ['coil'],
      add: ['coilCut', 'ideal', 'amp'],
      view: { position: [0.6, -5.0, 0.6], target: [0, 0, -0.2] },
    },
    {
      title: 'Flux through one turn',
      text: '$B$ is constant over the cross-section, so the flux is simply $B$ times the area.',
      math: '\\Phi=BS=\\mu_0nSI',
      hide: ['amp'],
      add: ['Sdisk'],
    },
    {
      title: 'Flux linkage per unit length',
      text: 'A unit length of the coil has $n$ turns, each linked by $\\Phi$ (one piece of the coil is highlighted).',
      math: "\\Lambda'=n\\Phi=\\mu_0n^2SI",
      add: ['piece'],
    },
    {
      title: 'Inductance per unit length',
      text: 'Divide by $I$. Like the toroid, $L\\propto(\\text{turns})^2$.',
      math: "L'=\\frac{\\Lambda'}{I}=\\mu_0n^2S\\quad(\\mathrm{H/m})",
      show: ['coilCut', 'ideal', 'Sdisk', 'dims'],
      view: 'home',
    },
    {
      title: 'A real, finite solenoid',
      text: 'The computed **B** lines of a coil of finite length $\\ell$: inside they are nearly uniform, but near the ends they spread out and leak around the outside.',
      show: ['coilCut', 'lines', 'dims'],
      view: { position: [0.6, -7.4, 1.0], target: [0, 0, 0] },
    },
    {
      title: 'B on the axis',
      text: 'At the ends $B$ drops to about half of $\\mu_0nI$. The flux linkage of the end turns is smaller, so the true inductance is somewhat less than $L\'\\ell$ (see the live values). Shorten $\\ell$ with the slider.',
      show: ['coil', 'profile', 'dims'],
      view: { position: [0.6, -7.8, 2.6], target: [0, 0, 0.8] },
    },
  ],

  results(p) {
    const a = p.a / 100, l = p.l / 100, S = Math.PI * a * a;
    const Lp = MU0 * p.n * p.n * S;
    const N = p.n * l;
    const wheeler = (Lp * l) / (1 + 0.9 * (a / l));
    return [
      { label: "L'=\\mu_0n^2S", value: fmtSI(Lp, 'H/m') },
      { label: 'B\\ \\text{at}\\ I=1\\,\\text{A}', value: fmtSI(MU0 * p.n, 'T') },
      { label: `L'\\ell\\ (N=${Math.round(N)})`, value: fmtSI(Lp * l, 'H') },
      { label: 'L_{\\text{finite}}\\ (\\text{Wheeler})', value: fmtSI(wheeler, 'H') },
    ];
  },

  answer: "$$L'=\\mu_0n^2S\\quad(\\mathrm{H/m})$$ An approximate formula: a finite solenoid has a total inductance somewhat less than $L'$ times its length (Wheeler's empirical formula $L\\approx L'\\ell/(1+0.9a/\\ell)$ is used for the live value).",
};
