// Example 7-5 (Cheng p. 325, Fig. 7-7) — displacement current in a parallel-plate capacitor, and H around the wire
// from the generalized Ampère's law with two surfaces S1 (flat disk) and S2 (through the dielectric) on the same rim C.
// Circuit in the xz-plane; the top wire runs along +x into the left plate (plates normal to x, centred at z = ZT).
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI, EPS0 } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, ringArrows, carriers, chargeDots, latheX } from './_m-helpers.js';

const XL = -2.0, XR = 1.9, ZT = 0.8, ZB = -1.1; // circuit corners
const XP1 = 0.45, XP2 = 1.05, TP = 0.04, RP = 0.5; // inner faces of the plates, plate thickness, plate radius
const XG = (XP1 + XP2) / 2;                       // middle of the gap
const XC = -0.9, RC = 0.36;                       // contour C: circle around the wire at x = XC
const RS2 = 0.66;                                 // radius of S2 where it passes the plate

const fHz = (v) => 10 ** v;
const fmtHz = (v) => { const f = fHz(v); const [x, u] = f >= 1e9 ? [f / 1e9, 'GHz'] : f >= 1e6 ? [f / 1e6, 'MHz'] : f >= 1e3 ? [f / 1e3, 'kHz'] : [f, 'Hz']; return `${x.toFixed(2)}\\,\\text{${u}}`; };

function values(p) {
  const eps = EPS0 * p.er, A = p.A * 1e-4, d = p.d * 1e-3, w = 2 * Math.PI * fHz(p.f), r = p.r * 1e-2;
  const C1 = (eps * A) / d;
  const I = C1 * p.V0 * w;
  return { C1, I, D: (eps * p.V0) / d, H: I / (2 * Math.PI * r), w };
}

export default {
  id: '7-5',
  section: '7-3.1',
  title: 'Displacement current in a capacitor',
  source: 'book',
  bookPage: 325,
  statement: `An a-c voltage source of amplitude $V_0$ and angular frequency $\\omega$, $v_C=V_0\\sin\\omega t$, is connected across a parallel-plate capacitor $C_1$, as shown in Fig. 7-7.

(a) Verify that the displacement current in the capacitor is the same as the conduction current in the wires.
(b) Determine the magnetic field intensity at a distance $r$ from the wire.

The book keeps all quantities symbolic; the sliders only give live numbers (plate area $A$, separation $d$, dielectric $\\epsilon_r$).`,
  params: [
    { id: 'V0', label: 'V_0', min: 1, max: 200, step: 1, value: 100, unit: '\\text{V}' },
    { id: 'f', label: 'f', min: 3, max: 9, step: 0.01, value: 6, format: fmtHz, hint: 'ω = 2πf (log scale)' },
    { id: 'A', label: 'A', min: 1, max: 400, step: 1, value: 100, unit: '\\text{cm}^2' },
    { id: 'd', label: 'd', min: 0.1, max: 5, step: 0.05, value: 1, unit: '\\text{mm}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 4 },
    { id: 'r', label: 'r', min: 1, max: 30, step: 0.5, value: 5, unit: '\\text{cm}' },
    animParam,
  ],
  camera: { position: [1.6, -5.7, 1.9], target: [-0.05, 0, 0.55] },

  build(k, p) {
    const copper = { color: '#c8834a', metal: true };
    const metal = { color: COLORS.conductor, metal: true };
    const T = (pts) => k.tube(pts.map((q) => V(q[0], 0, q[1])), { radius: 0.03, color: '#c8834a' });
    const left = [[-0.24, ZB], [XL, ZB], [XL, ZT], [XP1 - TP, ZT]];
    const right = [[XP2 + TP, ZT], [XR, ZT], [XR, ZB], [0.24, ZB]];

    // ── circuit: wires, source, capacitor with dielectric ──
    const wave = k.curve((u) => [-0.14 + 0.28 * u, 0, ZB + 0.08 * Math.sin(2 * Math.PI * u)], 0, 1, 30);
    const circuit = k.group(
      T(left), T(right),
      k.line(k.circle([0, 0, ZB], 0.24, [0, 1, 0], 64), { color: '#333', width: 3 }),
      k.line(wave, { color: '#333', width: 2.5 }),
      k.label([-0.42, 0, ZB - 0.22], '+', { color: '#333', bg: 'none', size: 20 }),
      k.label([0.42, 0, ZB - 0.22], '-', { color: '#333', bg: 'none', size: 20 }),
      k.label([0, 0, ZB + 0.24], 'v_C=V_0\\sin\\omega t', { color: '#333', offset: [0, 16] }),
    );
    const cap = k.group(
      k.cylinder([XP1 - TP, 0, ZT], [XP1, 0, ZT], RP, metal),
      k.cylinder([XP2, 0, ZT], [XP2 + TP, 0, ZT], RP, metal),
      k.cylinder([XP1 + 0.004, 0, ZT], [XP2 - 0.004, 0, ZT], RP - 0.01, { color: COLORS.dielectric, opacity: 0.1 + 0.025 * p.er, depthWrite: false }),
      k.label([XG, 0, ZT + RP + 0.12], 'C_1,\\ \\epsilon', { color: '#333' }),
    );

    // ── conduction current: carriers (displacement ∝ ∫i dt ∝ sin ωt) and the i_C arrow ──
    const cL = carriers(k, left.map((q) => [q[0], 0, q[1]]), { size: 0.045 });
    const cR = carriers(k, right.map((q) => [q[0], 0, q[1]]), { size: 0.045 });
    const iA = oscArrow(k, [-1.55, 0, ZT - 0.17], [0.5, 0, 0], COLORS.J, { label: 'i_C', centred: true, head: 0.15, labelTail: true, labelOffset: [-6, -12] });
    const current = k.group(cL.obj, cR.obj, iA.obj);

    // ── plate charges and the fields in the gap (along +x) ──
    const face = (x) => [[x, 0, ZT], ...[0, 1, 2, 3, 4, 5].map((i) => [x, 0.3 * Math.cos((i * Math.PI) / 3 + 0.5), ZT + 0.3 * Math.sin((i * Math.PI) / 3 + 0.5)])];
    const qL = chargeDots(k, face(XP1 + 0.012), { r: 0.045 });
    const qR = chargeDots(k, face(XP2 - 0.012), { r: 0.045 });
    const charges = k.group(qL.obj, qR.obj);
    const L = XP2 - XP1 - 0.1;
    const Dpts = [[0, 0], ...[0.25, 0.75, 1.25, 1.75].map((f) => [0.3 * Math.cos(f * Math.PI), 0.3 * Math.sin(f * Math.PI)])];
    const dDpts = [0, 0.5, 1, 1.5].map((f) => [0.32 * Math.cos(f * Math.PI), 0.32 * Math.sin(f * Math.PI)]);
    const Da = Dpts.map(([y, z], i) => oscArrow(k, [XG, y, ZT + z], [L, 0, 0], COLORS.D, { centred: true, head: 0.13, shaft: 0.022, label: i === 2 ? '\\mathbf{D}' : undefined, labelOffset: [0, 14] }));
    const dDa = dDpts.map(([y, z], i) => oscArrow(k, [XG, y, ZT + z], [L, 0, 0], COLORS.J, { centred: true, head: 0.13, shaft: 0.022, glow: true, label: i === 1 ? '\\partial\\mathbf{D}/\\partial t' : undefined, labelOffset: [0, 16] }));
    const D = k.group(...Da.map((a) => a.obj));
    const dD = k.group(...dDa.map((a) => a.obj));

    // ── contour C, H on it, and the two surfaces ──
    const Hr = ringArrows(k, [XC, 0, ZT], RC, [1, 0, 0], COLORS.H, { n: 6, len: 0.3, phase: 0.4, label: 'H_\\phi', labelAt: 2, labelOffset: [12, 10] });
    const contour = k.group(
      k.line(k.circle([XC, 0, ZT], RC, [1, 0, 0], 96), { color: COLORS.amp, width: 3.5, dashed: true, dash: 0.07, gap: 0.045 }),
      k.label([XC, -RC * 0.7, ZT - RC * 0.7], 'C', { color: COLORS.amp, offset: [-12, -8] }),
      k.dimension([XC, 0, ZT], [XC, 0, ZT + RC], '', { color: '#444' }),
      k.label([XC, 0, ZT + RC / 2], 'r', { color: '#444', offset: [-14, 0], bg: 'none' }),
    );
    const H = Hr.obj;
    const S1 = k.group(
      k.disk([XC, 0, ZT], RC, [1, 0, 0], { color: COLORS.gauss, opacity: 0.32 }),
      k.label([XC, 0, ZT - RC * 0.55], 'S_1', { color: COLORS.gauss, offset: [-40, 0] }),
    );
    const prof = [];
    const xa = XC, xb = 0.15;
    for (let i = 0; i <= 24; i++) {
      const x = xa + ((XG - xa) * i) / 24;
      const u = Math.min(1, Math.max(0, (x - xa) / (xb - xa)));
      prof.push([x, RC + (RS2 - RC) * u * u * (3 - 2 * u)]);
    }
    prof.push([XG, 0]);
    const S2 = k.group(
      latheX(k, prof, { color: COLORS.gauss, opacity: 0.24, depthWrite: false, order: 3 }, { z: ZT }),
      k.line(k.circle([XG, 0, ZT], RS2, [1, 0, 0], 96), { color: COLORS.gauss, width: 2 }),
      k.label([0.05, -0.42, ZT + 0.48], 'S_2', { color: COLORS.gauss }),
    );

    // ── v_C(t) and i_C(t) with a cursor at the current instant ──
    const PX = XL, PW = 2.6, PZ = 1.88, PA = 0.33;
    const P = (u, y) => V(PX + PW * u, 0, PZ + PA * y);
    const cur = k.line([P(0, -1.1), P(0, 1.1)], { color: '#868e96', width: 1.5 });
    const dv = k.sphere(P(0, 0), 0.04, { color: '#343a40' });
    const di = k.sphere(P(0, 1), 0.04, { color: COLORS.J });
    const plot = k.group(
      k.line([P(0, 0), P(1.04, 0)], { color: '#555', width: 1.5 }),
      k.line(k.curve((u) => P(u, Math.sin(2 * Math.PI * u)), 0, 1, 90), { color: '#343a40', width: 3 }),
      k.line(k.curve((u) => P(u, Math.cos(2 * Math.PI * u)), 0, 1, 90), { color: COLORS.J, width: 3 }),
      k.label(P(1.06, 0), '\\omega t', { color: '#555', bg: 'none', offset: [10, 0] }),
      k.label(P(0.75, -1), 'v_C', { color: '#343a40', offset: [0, -14] }),
      k.label(P(0.5, -1), 'i_C', { color: COLORS.J, offset: [0, -14] }),
      cur, dv, di,
    );

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), s = Math.sin(ph), c = Math.cos(ph);
      cL.set(0.1 * s); cR.set(0.1 * s);
      iA.set(c);
      qL.set(s); qR.set(-s);
      for (const a of Da) a.set(s);
      for (const a of dDa) a.set(c);
      Hr.set(c);
      const u = (ph / (2 * Math.PI)) % 1;
      cur.position.set(PW * u, 0, 0);
      dv.position.copy(P(u, s));
      di.position.copy(P(u, c));
    });

    return { circuit, cap, current, charges, D, dD, contour, H, S1, S2, plot };
  },

  steps: [
    {
      title: 'The circuit (Fig. 7-7)',
      text: 'The source $v_C=V_0\\sin\\omega t$ is connected across the parallel-plate capacitor $C_1$ (plate area $A$, separation $d$, dielectric of permittivity $\\epsilon$). The dots are the charges in the wires moving back and forth.',
      show: ['circuit', 'cap', 'current'],
    },
    {
      title: '(a) Conduction current in the wire',
      text: 'The current in the connecting wire follows from the capacitor law. It leads $v_C$ by $90^\\circ$ (plot).',
      math: 'i_C=C_1\\frac{dv_C}{dt}=C_1V_0\\omega\\cos\\omega t\\qquad\\text{(A)}',
      add: ['plot', 'charges'],
    },
    {
      title: 'Field in the dielectric',
      text: 'For a parallel-plate capacitor $C_1=\\epsilon A/d$. With the voltage $v_C$ between the plates, the uniform field in the dielectric is (neglecting fringing) $E=v_C/d$.',
      math: 'C_1=\\epsilon\\frac{A}{d},\\qquad D=\\epsilon E=\\epsilon\\frac{V_0}{d}\\sin\\omega t',
      add: ['D'],
      hide: ['plot'],
      view: { position: [2.1, -3.2, 1.3], target: [0.7, 0, 0.75] },
    },
    {
      title: 'Displacement current',
      text: 'Integrate $\\partial\\mathbf{D}/\\partial t$ over the plate area $A$. The displacement current in the capacitor equals the conduction current in the wire. Q.E.D.',
      math: '\\begin{aligned}i_D&=\\int_A\\frac{\\partial\\mathbf{D}}{\\partial t}\\cdot d\\mathbf{s}=\\Big(\\epsilon\\frac{A}{d}\\Big)V_0\\omega\\cos\\omega t\\\\&=C_1V_0\\omega\\cos\\omega t=i_C\\end{aligned}',
      add: ['dD'],
      dim: ['D'],
    },
    {
      title: '(b) Contour C around the wire',
      text: 'Apply the generalized Ampère\'s circuital law, Eq. (7-54b), to the contour $C$ of radius $r$ around the wire. Symmetry ensures a constant $H_\\phi$ along $C$.',
      math: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=2\\pi rH_\\phi',
      show: ['circuit', 'cap', 'current', 'contour', 'H'],
      view: { position: [-2.3, -2.7, 1.6], target: [-0.75, 0, 0.75] },
    },
    {
      title: 'Surface $S_1$: a flat disk',
      text: 'For the planar disk $S_1$ bounded by $C$, only the first term on the right of (7-54b) is nonzero: no charges are deposited along the wire, so $\\mathbf{D}=0$ there.',
      math: '\\int_{S_1}\\mathbf{J}\\cdot d\\mathbf{s}=i_C=C_1V_0\\omega\\cos\\omega t',
      add: ['S1'],
      view: { position: [-2.9, -2.1, 1.5], target: [-0.8, 0, 0.75] },
    },
    {
      title: 'Surface $S_2$ through the dielectric',
      text: 'The curved surface $S_2$ has the same rim $C$ but passes through the dielectric, so no conduction current flows through it. Without the second term of (7-54b) its right side would be zero — a contradiction. With Maxwell\'s displacement-current term, part (a) gives $i_D=i_C$: the same result for $S_1$ and $S_2$.',
      math: '\\int_{S_2}\\frac{\\partial\\mathbf{D}}{\\partial t}\\cdot d\\mathbf{s}=i_D=i_C',
      show: ['circuit', 'cap', 'current', 'contour', 'H', 'S2', 'charges', 'dD'],
      view: { position: [-2.3, -3.4, 2.1], target: [-0.1, 0, 0.75] },
    },
    {
      title: 'Magnetic field intensity',
      text: 'Equate the line integral and the surface integral.',
      math: 'H_\\phi=\\frac{C_1V_0}{2\\pi r}\\,\\omega\\cos\\omega t\\qquad\\text{(A/m)}',
      show: ['circuit', 'cap', 'current', 'contour', 'H', 'S2', 'charges', 'dD', 'plot'],
      view: 'home',
    },
  ],

  results(p) {
    const v = values(p);
    return [
      { label: 'C_1=\\epsilon A/d', value: fmtSI(v.C1, 'F') },
      { label: '\\omega', value: `${fmt(v.w)}\\,\\text{rad/s}` },
      { label: 'C_1V_0\\omega\\ (\\text{peak } i_C=i_D)', value: fmtSI(v.I, 'A') },
      { label: '\\epsilon V_0/d\\ (\\text{peak } D)', value: fmtSI(v.D, 'C/m^2') },
      { label: 'H_\\phi\\ \\text{peak at } r', value: fmtSI(v.H, 'A/m') },
    ];
  },

  answer: '(a) $i_D=\\displaystyle\\int_A\\frac{\\partial\\mathbf{D}}{\\partial t}\\cdot d\\mathbf{s}=C_1V_0\\omega\\cos\\omega t=i_C$.\n\n(b) $H_\\phi=\\dfrac{C_1V_0}{2\\pi r}\\,\\omega\\cos\\omega t$ (A/m), the same whether the surface $S_1$ or $S_2$ is chosen.',
};
