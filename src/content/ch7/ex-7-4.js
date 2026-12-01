// Example 7-4 (Cheng) — rectangular loop in B = a_y B0 sin ωt: (a) at rest, (b) rotating about the x-axis.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI } from '../../engine/math.js';
import { TAU, phaseAt, clockParams, dynArrow, polyWire, timePlot, COPPER } from './_f-helpers.js';

const HS = 1.8, WS = 1.2;   // loop h (along x) and w in the scene
const UXB = '#7048e8';

export default {
  id: '7-4',
  section: '7-2.4',
  title: 'Rotating loop in a changing magnetic field',
  source: 'book',
  bookPage: 320,
  statement: `An $h$ by $w$ rectangular conducting loop is situated in a changing magnetic field $\\mathbf{B}=\\mathbf{a}_yB_0\\sin\\omega t$. The normal of the loop initially makes an angle $\\alpha$ with $\\mathbf{a}_y$ (Fig. 7-6). Find the induced emf in the loop: **(a)** when the loop is at rest, and **(b)** when the loop rotates with an angular velocity $\\omega$ about the $x$-axis.

(The book solves it symbolically; the slider values are only for the live numbers. The animation is slowed down.)`,
  params: [
    { id: 'alpha', label: '\\alpha', min: 0, max: 90, step: 1, value: 30, unit: '^\\circ', hint: 'angle of the loop at rest (part a)' },
    { id: 'B0', label: 'B_0', min: 10, max: 500, step: 10, value: 100, unit: '\\text{mT}' },
    { id: 'f', label: 'f=\\omega/2\\pi', min: 10, max: 400, step: 10, value: 50, unit: '\\text{Hz}' },
    { id: 'h', label: 'h', min: 2, max: 50, step: 1, value: 20, unit: '\\text{cm}' },
    { id: 'w', label: 'w', min: 2, max: 50, step: 1, value: 10, unit: '\\text{cm}' },
    ...clockParams(45),
  ],
  camera: { position: [4.3, 3.1, 2.2], target: [0.0, 0.1, -0.05] },

  build(k, p) {
    const al0 = (p.alpha * Math.PI) / 180;
    // ── B(t) along a_y ──
    const Bp = [];
    for (const x of [-1.2, 0, 1.2]) for (const z of [-0.95, 0.95]) Bp.push(V(x, 0, z));
    const Barr = Bp.map(() => dynArrow(k, COLORS.B, { shaft: 0.022, head: 0.15 }));
    const Blab = k.label([0, 1.5, 0.95], '\\mathbf{B}=\\mathbf{a}_yB_0\\sin\\omega t', { color: COLORS.B, offset: [40, 12] });
    const Bfield = k.group(...Barr.map((a) => a.obj), Blab);

    // ── the loop, built at α = 0 (a_n = a_y, plane = xz) and rotated about x by −α ──
    const P1 = V(HS / 2, 0, WS / 2), P2 = V(-HS / 2, 0, WS / 2), P3 = V(-HS / 2, 0, -WS / 2), P4 = V(HS / 2, 0, -WS / 2);
    const xa = HS / 2 + 0.35, xb = HS / 2 + 0.6;
    const ringM = (x) => { const m = k.torus(0.14, 0.025, { color: '#d4a017', metal: true }); m.rotation.y = Math.PI / 2; m.position.set(x, 0, 0); return m; };
    const loop = k.group(
      polyWire(k, [P4, P3, P2, P1], { radius: 0.03 }),
      polyWire(k, [P1, V(xb, 0, WS / 2), V(xb, 0, 0.14)], { radius: 0.02 }),
      polyWire(k, [P4, V(xa, 0, -WS / 2), V(xa, 0, -0.14)], { radius: 0.02 }),
      ringM(xa), ringM(xb),
      k.cylinder([HS / 2 + 0.2, 0, 0], [HS / 2 + 0.75, 0, 0], 0.03, { color: '#868e96' }),
      k.label(P1, '1', { color: '#333', offset: [10, 12], size: 15, bg: 'none' }),
      k.label(P2, '2', { color: '#333', offset: [-10, 12], size: 15, bg: 'none' }),
      k.label(P3, '3', { color: '#333', offset: [-10, -12], size: 15, bg: 'none' }),
      k.label(P4, '4', { color: '#333', offset: [10, -12], size: 15, bg: 'none' }),
      // contour direction 4 → 3 → 2 → 1 (right-hand rule with a_n)
      k.arrow(V(0.35, 0, WS / 2 + 0.09), V(0.45, 0, 0), { color: COLORS.diff, head: 0.12, shaft: 0.018 }),
      k.arrow(V(-0.15, 0, -WS / 2 - 0.09), V(-0.45, 0, 0), { color: COLORS.diff, head: 0.12, shaft: 0.018 }),
      k.label(V(0.55, 0, WS / 2 + 0.09), 'd\\boldsymbol{\\ell}', { color: COLORS.diff, offset: [0, 14] }),
      k.rect(P3, V(HS, 0, 0), V(0, 0, WS), { color: COLORS.gauss, opacity: 0.18 }),
      k.arrow(V(0, 0, 0), V(0, 0.8, 0), { color: COLORS.normal, head: 0.13, shaft: 0.02, label: '\\mathbf{a}_n' }),
    );
    const loopL = k.group(loop);
    // fixed brushes and terminals
    const terms = k.group(
      k.box([xa - 0.04, -0.04, -0.3], [xa + 0.04, 0.04, -0.17], { color: '#343a40' }),
      k.box([xb - 0.04, -0.04, -0.3], [xb + 0.04, 0.04, -0.17], { color: '#343a40' }),
      polyWire(k, [[xa, 0, -0.3], [xa, 0, -0.75]], { radius: 0.015 }),
      polyWire(k, [[xb, 0, -0.3], [xb, 0, -0.75]], { radius: 0.015 }),
      k.label([xa, 0, -0.78], '-', { color: '#333', size: 18, bg: 'none', offset: [0, -10] }),
      k.label([xb, 0, -0.78], '+', { color: '#333', size: 18, bg: 'none', offset: [0, -10] }),
      k.label([HS / 2 + 0.75, 0, 0], '\\omega', { color: '#333', offset: [18, 10] }),
    );
    const alpha = k.group(
      k.arrow([0, 0, 0], [0, 1.25, 0], { color: COLORS.ax.y, head: 0.12, shaft: 0.016, label: '\\mathbf{a}_y' }),
      k.angleArc([0, 0, 0], [0, 1, 0], [0, Math.cos(al0), -Math.sin(al0)], 0.55, '\\alpha', { color: '#333' }),
    );

    // ── motional-emf arrows on sides 12 and 34 ──
    const u12 = dynArrow(k, COLORS.u, { shaft: 0.024, head: 0.14, label: '\\mathbf{u}' });
    const u34 = dynArrow(k, COLORS.u, { shaft: 0.024, head: 0.14, label: '\\mathbf{u}' });
    const f12 = dynArrow(k, UXB, { shaft: 0.026, head: 0.15, label: '\\mathbf{u}\\times\\mathbf{B}', labelOffset: [20, 10] });
    const f34 = dynArrow(k, UXB, { shaft: 0.026, head: 0.15 });
    const motional = k.group(u12.obj, u34.obj, f12.obj, f34.obj);

    // ── plots ──
    const ca = Math.cos(al0);
    const plotA = timePlot(k, {
      origin: [-2.1, -2.4, 0.6], ex: [-0.59, 0.81, 0], ey: [0, 0, 1], w: 2.7, h: 0.4,
      curves: [
        { f: (x) => ca * Math.sin(x), color: COLORS.B, label: '\\Phi/B_0S' },
        { f: (x) => -ca * Math.cos(x), color: COLORS.E, label: '\\mathcal{V}_a/B_0S\\omega', labelAt: TAU, labelOffset: [0, 16] },
      ],
    });
    const plotB = timePlot(k, {
      origin: [-2.1, -2.4, 0.6], ex: [-0.59, 0.81, 0], ey: [0, 0, 1], w: 2.7, h: 0.4,
      curves: [
        { f: (x) => -Math.cos(x) * Math.cos(x), color: COLORS.E, label: '\\mathcal{V}_a', width: 2, labelAt: Math.PI / 2 + 0.01, labelOffset: [0, 14] },
        { f: (x) => Math.sin(x) * Math.sin(x), color: UXB, label: "\\mathcal{V}'_a", width: 2, labelAt: Math.PI / 2, labelOffset: [0, 14] },
        { f: (x) => -Math.cos(2 * x), color: '#212529', label: "\\mathcal{V}'_t", width: 3.5, labelAt: Math.PI * 2.5, labelOffset: [0, 14] },
      ],
    });

    const st = { rot: false };
    const q = new THREE.Quaternion(), X = V(1, 0, 0);
    const update = (wt) => {
      const s = Math.sin(wt);
      Barr.forEach((a, i) => a.set(Bp[i].clone().add(V(0, -1.45 * s, 0)), V(0, 2.9 * s, 0)));
      Blab.position.set(0, 1.45 * Math.abs(s) + 0.05, 0.95);
      const al = st.rot ? wt : al0;
      loopL.quaternion.copy(q.setFromAxisAngle(X, -al));
      const an = V(0, Math.cos(al), -Math.sin(al)), e = V(0, Math.sin(al), Math.cos(al));
      const top = e.clone().multiplyScalar(WS / 2), bot = top.clone().negate();
      if (st.rot) {
        u12.set(top.clone().add(V(-0.45, 0, 0)), an.clone().multiplyScalar(0.55));
        u34.set(bot.clone().add(V(-0.45, 0, 0)), an.clone().multiplyScalar(-0.55));
        const m = 0.9 * s * Math.sin(al); // (u × B)·a_x on side 12, ∝ sin ωt sin α
        f12.set(top.clone().add(V(0.15, 0, 0)).addScaledVector(e, 0.1), V(m, 0, 0));
        f34.set(bot.clone().add(V(0.15, 0, 0)).addScaledVector(e, -0.1), V(-m, 0, 0));
      } else { for (const a of [u12, u34, f12, f34]) a.set(V(), V()); }
      plotA.set(wt); plotB.set(wt);
    };
    update(phaseAt(0, p));
    k.tick((dt, t) => update(phaseAt(t, p)));
    loopL.userData.st = st;

    return { axes: k.axes({ length: 1.4, origin: [0, 0, 0] }), Bfield, loop: loopL, terms, alpha, motional, plotA: plotA.obj, plotB: plotB.obj };
  },

  steps: [
    {
      title: 'The loop and the field (Fig. 7-6)',
      text: 'An $h\\times w$ loop with the $x$-axis through its middle; its normal $\\mathbf{a}_n$ makes an angle $\\alpha$ with $\\mathbf{a}_y$ (slider). $\\mathbf{B}=\\mathbf{a}_yB_0\\sin\\omega t$ is uniform. The contour runs $4\\to3\\to2\\to1$, consistent with $\\mathbf{a}_n$ by the right-hand rule; the terminals are taken off through slip rings.',
      show: ['axes', 'Bfield', 'loop', 'terms', 'alpha'],
      onEnter: mode(false),
    },
    {
      title: 'a) Loop at rest: the flux',
      text: 'When the loop is at rest we use Eq. (7-6). With $S=hw$:',
      math: '\\Phi=\\int\\mathbf{B}\\cdot d\\mathbf{s}=(\\mathbf{a}_yB_0\\sin\\omega t)\\cdot(\\mathbf{a}_nhw)=B_0hw\\sin\\omega t\\cos\\alpha',
      onEnter: mode(false),
    },
    {
      title: 'Transformer emf',
      text: 'The relative polarities of the terminals are as indicated. If the circuit is completed through an external load, $\\mathcal{V}_a$ will produce a current that will oppose the change in $\\Phi$.',
      math: '\\mathcal{V}_a=-\\frac{d\\Phi}{dt}=-B_0S\\omega\\cos\\omega t\\cos\\alpha\\qquad(7\\text{-}44)',
      add: ['plotA'],
      onEnter: mode(false),
    },
    {
      title: 'b) The loop rotates about the x-axis',
      text: 'Now the loop rotates with angular velocity $\\omega$, so $\\alpha$ changes. Both terms in Eq. (7-34) contribute: the first term gives the transformer emf $\\mathcal{V}_a$ of Eq. (7-44); the second a motional emf $\\mathcal{V}\'_a$.',
      math: "\\oint_C\\mathbf{E}'\\cdot d\\boldsymbol{\\ell}=\\underbrace{-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}}_{\\mathcal{V}_a}+\\underbrace{\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}}_{\\mathcal{V}'_a}",
      show: ['axes', 'Bfield', 'loop', 'terms'],
      onEnter: mode(true),
    },
    {
      title: 'Motional emf of sides 12 and 34',
      text: 'Side 12 moves with $\\mathbf{u}=\\mathbf{a}_n\\frac{w}{2}\\omega$, side 34 with $-\\mathbf{a}_n\\frac{w}{2}\\omega$. Sides 23 and 41 do not contribute ($\\mathbf{u}\\times\\mathbf{B}$ is along $\\mathbf{a}_x$, perpendicular to them).',
      math: "\\begin{aligned}\\mathcal{V}'_a=&\\int_2^1\\Big[\\Big(\\mathbf{a}_n\\frac{w}{2}\\omega\\Big)\\times(\\mathbf{a}_yB_0\\sin\\omega t)\\Big]\\cdot(\\mathbf{a}_x\\,dx)\\\\ &+\\int_4^3\\Big[\\Big(-\\mathbf{a}_n\\frac{w}{2}\\omega\\Big)\\times(\\mathbf{a}_yB_0\\sin\\omega t)\\Big]\\cdot(\\mathbf{a}_x\\,dx)\\end{aligned}",
      add: ['motional'],
      onEnter: mode(true),
    },
    {
      title: 'Equal contributions, same direction',
      text: 'The contributions of sides 12 and 34 are of equal magnitude and in the same direction around the loop. If $\\alpha=0$ at $t=0$, then $\\alpha=\\omega t$:',
      math: "\\mathcal{V}'_a=2\\Big(\\frac{w}{2}\\omega B_0\\sin\\omega t\\sin\\alpha\\Big)h\\;\\Rightarrow\\;\\mathcal{V}'_a=B_0S\\omega\\sin\\omega t\\sin\\omega t\\qquad(7\\text{-}45)",
      onEnter: mode(true),
    },
    {
      title: 'Total emf: frequency 2ω',
      text: 'The total emf induced in the rotating loop is the sum of $\\mathcal{V}_a$ (7-44, with $\\alpha=\\omega t$) and $\\mathcal{V}\'_a$ (7-45). It has an angular frequency $2\\omega$ (black curve).',
      math: "\\mathcal{V}'_t=-B_0S\\omega(\\cos^2\\omega t-\\sin^2\\omega t)=-B_0S\\omega\\cos2\\omega t\\qquad(7\\text{-}46)",
      add: ['plotB'],
      onEnter: mode(true),
    },
    {
      title: 'Check with Eq. (7-43)',
      text: 'Directly from the flux linking the loop at any time $t$:',
      math: "\\begin{aligned}\\Phi(t)&=\\mathbf{B}(t)\\cdot[\\mathbf{a}_n(t)S]=B_0S\\sin\\omega t\\cos\\omega t=\\tfrac12B_0S\\sin2\\omega t\\\\\\mathcal{V}'_t&=-\\frac{d\\Phi}{dt}=-B_0S\\omega\\cos2\\omega t\\end{aligned}",
      onEnter: mode(true),
    },
  ],

  results(p) {
    const S = (p.h / 100) * (p.w / 100), B0 = p.B0 / 1000, w = 2 * Math.PI * p.f, al = (p.alpha * Math.PI) / 180;
    return [
      { label: 'S=hw', value: fmtSI(S, '\\mathrm{m^2}') },
      { label: 'B_0S\\omega', value: fmtSI(B0 * S * w, 'V') },
      { label: '|\\mathcal{V}_a|_{\\max}\\ (\\text{at rest})', value: fmtSI(B0 * S * w * Math.cos(al), 'V') },
      { label: "|\\mathcal{V}'_t|_{\\max}\\ (\\text{rotating})", value: fmtSI(B0 * S * w, 'V') },
      { label: 'f_{\\mathcal{V}\'_t}=2f', value: `${fmt(2 * p.f)}\\ \\text{Hz}` },
    ];
  },

  answer: "**a)** At rest: $\\mathcal{V}_a=-B_0S\\omega\\cos\\omega t\\cos\\alpha$ (V), $S=hw$. **b)** Rotating ($\\alpha=\\omega t$): $\\mathcal{V}'_a=B_0S\\omega\\sin^2\\omega t$ is added, and $$\\mathcal{V}'_t=-B_0S\\omega\\cos2\\omega t\\quad(\\mathrm{V})$$ at angular frequency $2\\omega$ — the same as $-d\\Phi/dt$ with $\\Phi=\\tfrac12B_0S\\sin2\\omega t$.",
};

function mode(rot) {
  return ({ layers }) => { const st = layers.loop?.userData.st; if (st) st.rot = rot; };
}
