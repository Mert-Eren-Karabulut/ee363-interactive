// Example 7-3 (Cheng) — the Faraday disk generator: open-circuit voltage V0 = −ωB0b²/2.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';
import { TAU, faradayDisk } from './_f-helpers.js';

const BD = 1.1; // disk radius in the scene
const UXB = '#7048e8';

export default {
  id: '7-3',
  section: '7-2.3',
  title: 'The Faraday disk generator',
  source: 'book',
  bookPage: 316,
  statement: `The **Faraday disk generator** consists of a circular metal disk rotating with a constant angular velocity $\\omega$ in a uniform and constant magnetic field of flux density $\\mathbf{B}=\\mathbf{a}_zB_0$ that is parallel to the axis of rotation. Brush contacts are provided at the axis and on the rim of the disk (Fig. 7-4). Determine the open-circuit voltage of the generator if the radius of the disk is $b$.

(The book solves it symbolically; the slider values are only for the live numbers. The rotation is slowed down.)`,
  params: [
    { id: 'B0', label: 'B_0', min: 0.1, max: 2, step: 0.05, value: 1, unit: '\\text{T}' },
    { id: 'b', label: 'b', min: 2, max: 50, step: 1, value: 10, unit: '\\text{cm}' },
    { id: 'rpm', label: 'n', min: 100, max: 6000, step: 100, value: 3000, unit: '\\text{rpm}', hint: 'ω = 2πn/60' },
  ],
  camera: { position: [2.4, -4.2, 3.0], target: [-0.35, 0, 0.1] },

  build(k) {
    const fd = faradayDisk(k, BD, { xT: -2.0 });
    const Bfield = k.group(
      ...[0.2, 1.6, 2.9, 4.1].map((t) => k.arrow([1.5 * Math.cos(t), 1.5 * Math.sin(t), -0.7], [0, 0, 1.4], { color: COLORS.B, head: 0.15, shaft: 0.022, opacity: 0.75 })),
      k.label([1.5 * Math.cos(1.6), 1.5 * Math.sin(1.6), 0.8], '\\mathbf{B}=\\mathbf{a}_zB_0', { color: COLORS.B, offset: [36, 0] }),
    );
    // ω indicator about the axle (counter-clockwise seen from above)
    const wPts = [];
    for (let i = 0; i <= 40; i++) { const t = -0.4 + (TAU * 0.8 * i) / 40; wPts.push(V(0.22 * Math.cos(t), 0.22 * Math.sin(t), -0.6)); }
    const omega = k.group(
      k.line(wPts, { color: '#333', width: 2.5 }),
      k.arrow(wPts[wPts.length - 2], wPts[wPts.length - 1].clone().sub(wPts[wPts.length - 2]).normalize().multiplyScalar(0.12), { color: '#333', head: 0.1, shaft: 0.01 }),
      k.label([0.22, 0, -0.6], '\\omega', { color: '#333', offset: [16, -6], occlude: true }),
    );
    // voltmeter between terminals 1 and 2
    const XT = -2.0;
    const meter = k.group(
      k.cylinder([XT, 0, -0.35], [XT, 0, 0.25], 0.018, { color: '#b5651d' }),
      k.cylinder([XT, 0, 0.55], [XT, 0, 1.05], 0.018, { color: '#b5651d' }),
      k.sphere([XT, 0, 0.4], 0.17, { color: '#f1f3f5' }),
      k.label([XT, 0, 0.4], 'V_0', { color: '#333', size: 15, bg: 'none' }),
      k.label([XT, 0, 0.85], '+', { color: '#333', offset: [-16, 0], size: 18, bg: 'none' }),
      k.label([XT, 0, -0.05], '-', { color: '#333', offset: [-16, 0], size: 18, bg: 'none' }),
    );

    // the circuit path 1 2 2' 3 4 1' 1: rim arc 2'→3 (beads), radial 3→4 and axle 4→1'
    const nb = 72, beads = [];
    const arc = k.group();
    for (let i = 0; i < nb; i++) {
      const t = Math.PI + (TAU * (i + 0.5)) / nb;
      const s = k.sphere([BD * Math.cos(t), BD * Math.sin(t), 0.07], 0.025, { color: COLORS.amp });
      arc.add(s); beads.push(s);
    }
    const path = k.group(arc,
      k.cylinder([0.0, 0.0, 0.07], [0, 0, 0.9], 0.085, { color: COLORS.amp, opacity: 0.45 }),
    );

    // radial strip 3-4 with u and u × B (rotate with the strip; local +x = from 4 toward 3)
    const strip = k.group();
    for (const r of [0.35, 0.7, 1.02]) {
      strip.add(k.arrow([r, 0, 0.12], [0, 0.7 * r, 0], { color: COLORS.u, head: 0.12, shaft: 0.02 }));
      strip.add(k.arrow([r - 0.25 * r, 0, 0.2], [0.5 * r, 0, 0], { color: UXB, head: 0.11, shaft: 0.018 }));
    }
    strip.add(k.label([1.02, 0.72, 0.12], '\\mathbf{u}=\\mathbf{a}_\\phi r\\omega', { color: COLORS.u, offset: [30, 8] }));
    strip.add(k.label([0.9, 0, 0.2], '\\mathbf{u}\\times\\mathbf{B}=\\mathbf{a}_r r\\omega B_0', { color: UXB, offset: [70, -14] }));
    const dr = k.group(k.arrow([1.0, -0.12, 0.08], [-0.8, 0, 0], { color: COLORS.diff, head: 0.12, shaft: 0.018 }),
      k.label([0.5, -0.12, 0.08], 'd\\boldsymbol{\\ell}=\\mathbf{a}_r\\,dr\\ (3\\to4)', { color: COLORS.diff, offset: [0, -16] }));
    strip.add(dr);
    const motion = k.group(strip);

    const set = (a) => {
      fd.setAngle(a);
      strip.rotation.z = Math.PI + a;
      const n = Math.round(((((a % TAU) + TAU) % TAU) / TAU) * nb);
      beads.forEach((s, i) => (s.visible = i < n));
    };
    // steps 3–4 freeze one instant (strip toward the front right); otherwise the disk turns
    const st = { hold: false, a: 0.9 };
    const HOLD = Math.PI + 0.5;
    set(st.a);
    k.tick((dt) => {
      if (st.hold) { st.a = HOLD; set(HOLD); return; }
      st.a += (TAU * dt) / 9;
      set(st.a);
    });
    motion.userData.st = st;

    return { Bfield, fixed: k.group(fd.fixed, meter), rotor: k.group(fd.rotor, omega), radial: fd.radial, path, motion };
  },

  steps: [
    {
      title: 'The Faraday disk (Fig. 7-4)',
      text: 'A metal disk of radius $b$ rotates with constant $\\omega$ about the $z$-axis in the uniform, constant $\\mathbf{B}=\\mathbf{a}_zB_0$. One brush touches the axle at $1\'$, the other the rim at $2\'$; the voltage $V_0$ is measured between terminals 1 and 2.',
      show: ['Bfield', 'fixed', 'rotor'],
      onEnter: hold(false),
    },
    {
      title: "The circuit 1 2 2' 3 4 1' 1",
      text: 'Consider the circuit $122\'341\'1$. The part $2\'34$ moves with the disk: the arc $2\'3$ along the rim and the straight radial portion $34$ (red), from the rim to the centre. The rest of the circuit is stationary.',
      add: ['radial', 'path'],
      onEnter: hold(false),
    },
    {
      title: 'Only the radial portion cuts the flux',
      text: 'A point of the disk at radius $r$ moves with $\\mathbf{u}=\\mathbf{a}_\\phi r\\omega$, so $\\mathbf{u}\\times\\mathbf{B}=\\mathbf{a}_r r\\omega B_0$ is radial. On the arc $2\'3$, $d\\boldsymbol{\\ell}$ is along $\\mathbf{a}_\\phi$ and $(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}=0$; on the axle $\\mathbf{u}=0$. Of the moving part $2\'34$ only the straight portion $34$ “cuts” the magnetic flux. (The disk is frozen at one instant.)',
      add: ['motion'],
      dim: ['path'],
      onEnter: hold(true),
    },
    {
      title: 'Motional emf, Eq. (7-24)',
      text: 'Integrate along $34$, from the rim ($r=b$) to the centre ($r=0$):',
      math: '\\begin{aligned}V_0&=\\oint(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}=\\int_3^4[(\\mathbf{a}_\\phi r\\omega)\\times\\mathbf{a}_zB_0]\\cdot(\\mathbf{a}_r\\,dr)\\\\ &=\\omega B_0\\int_b^0r\\,dr=-\\frac{\\omega B_0b^2}{2}\\quad(\\mathrm{V})\\qquad(7\\text{-}30)\\end{aligned}',
      onEnter: hold(true),
    },
    {
      title: 'Measuring V₀',
      text: 'This is the emf of the Faraday disk generator; terminal 1 (axis) is negative with respect to terminal 2 (rim). To measure $V_0$ we must use a voltmeter of very high resistance, so that no appreciable current flows in the circuit to modify the externally applied magnetic field. (In Sec. 7-2.4 the same result follows from $-d\\Phi/dt$.)',
      show: ['Bfield', 'fixed', 'rotor', 'radial', 'path'],
      onEnter: hold(false),
    },
  ],

  results(p) {
    const w = (2 * Math.PI * p.rpm) / 60, b = p.b / 100;
    return [
      { label: '\\omega=2\\pi n/60', value: fmtSI(w, '\\mathrm{rad/s}') },
      { label: 'V_0=-\\omega B_0b^2/2', value: fmtSI(-(w * p.B0 * b * b) / 2, 'V') },
      { label: 'u_{\\text{rim}}=\\omega b', value: fmtSI(w * b, '\\mathrm{m/s}') },
    ];
  },

  answer: '$$V_0=-\\frac{\\omega B_0b^2}{2}\\quad(\\mathrm{V})$$ the emf of the Faraday disk generator (only the radial strip 34 contributes); measured with a voltmeter of very high resistance.',
};

function hold(on) {
  return ({ layers }) => { const st = layers.motion?.userData.st; if (st) st.hold = on; };
}
