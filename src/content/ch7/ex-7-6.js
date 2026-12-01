// Example 7-6 (Cheng) — 3 cos ωt − 4 sin ωt as A1 cos(ωt + θ1) and as A2 sin(ωt + θ2), with phasors.
import { T, PH, clockParams, phaseAt, tickWhile, complexPlane, arcXZ, phasorTraces, cx, deg, COLORS, V } from './_w-helpers.js';
import { fmt } from '../../engine/math.js';

const SC = 0.3;     // scene units per unit of amplitude
const ZG = -1.85, XG = 2.4, LP = 1.25;
const C1 = '#2f9e44', C2 = COLORS.B, CS = PH.phasor;

/** a cos ωt + b sin ωt (the book: a = 3, b = −4) */
function solve(p) {
  const a = p.a, b = p.b;
  const A = Math.hypot(a, b);
  return { a, b, A, th1: Math.atan2(-b, a), th2: Math.atan2(a, b) };
}
const sgn = (v) => (v < 0 ? '-' : '+');
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

export default {
  id: '7-6',
  section: '7-7.1',
  title: 'Adding sinusoids with phasors',
  source: 'book',
  statement: T`Express $3\cos\omega t-4\sin\omega t$ as first **(a)** $A_1\cos(\omega t+\theta_1)$, and then **(b)** $A_2\sin(\omega t+\theta_2)$. Determine $A_1$, $\theta_1$, $A_2$ and $\theta_2$.

(The sliders change the two coefficients of $a\cos\omega t+b\sin\omega t$; the book's case is $a=3$, $b=-4$.)`,
  params: [
    { id: 'a', label: 'a', min: -5, max: 5, step: 0.5, value: 3, hint: 'coefficient of $\\cos\\omega t$' },
    { id: 'b', label: 'b', min: -5, max: 5, step: 0.5, value: -4, hint: 'coefficient of $\\sin\\omega t$' },
    ...clockParams(0),
  ],
  camera: { position: [0.1, -6.2, 0.1], target: [0.1, 0, 0] },

  build(k, p) {
    const s = solve(p);
    const plane = k.group(complexPlane(k, { ext: 1.75, circle: s.A * SC }));
    const arrow = (from, to, color, label, off, mid) => {
      const A = V(from.re * SC, 0, from.im * SC), D = V((to.re - from.re) * SC, 0, (to.im - from.im) * SC);
      const g = k.group(k.arrow(A, D, { color, head: 0.15, shaft: 0.03 }));
      if (label) g.add(k.label(mid ? A.clone().addScaledVector(D, 0.5) : A.clone().addScaledVector(D, 1 + 0.15 / Math.max(D.length(), 0.3)), label, { color, offset: off }));
      return g;
    };

    const spin = [];
    const spinner = (...objs) => { const g = k.group(...objs); spin.push(g); return g; };

    // (a) cosine reference: a → a, b sin ωt → −jb
    const P1 = cx(s.a), P2 = cx(0, -s.b), Sa = cx(s.a, -s.b);
    const pa = spinner(
      arrow(cx(0), P1, C1, `${fmt(s.a)}`, [0, -16]),
      arrow(P1, Sa, C2, `${s.b <= 0 ? '' : '-'}j${fmt(Math.abs(s.b))}`, [26, 0], true),
    );
    const sumA = spinner(
      arrow(cx(0), Sa, CS, `${fmt(s.A)}e^{j${f1(deg(s.th1))}^\\circ}`, [-40, 12]),
      arcXZ(k, [0, 0, 0], 0.35, 0, s.th1, CS, 2.4),
      k.label([0.5 * Math.cos(s.th1 / 2), 0, 0.5 * Math.sin(s.th1 / 2)], '\\theta_1', { color: CS, bg: 'none' }),
    );
    // (b) sine reference: a cos ωt → ja, b → b
    const Q1 = cx(0, s.a), Q2 = cx(s.b), Sb = cx(s.b, s.a);
    const pb = spinner(
      arrow(cx(0), Q1, C1, `j${fmt(s.a)}`, [-18, 10]),
      arrow(Q1, Sb, C2, `${fmt(s.b)}`, [0, 16], true),
    );
    const sumB = spinner(
      arrow(cx(0), Sb, CS, `${fmt(s.A)}e^{j${f1(deg(s.th2))}^\\circ}`, [-36, -16]),
      arcXZ(k, [0, 0, 0], 0.35, 0, s.th2, CS, 2.4),
      k.label([0.52 * Math.cos(s.th2 / 2), 0, 0.52 * Math.sin(s.th2 / 2)], '\\theta_2', { color: CS, bg: 'none' }),
    );

    // time graphs
    const tr = phasorTraces(k, { ZG, XG, LP });
    const S = (F) => ({ re: F.re * SC, im: F.im * SC });
    const axisRe = k.group(
      k.line([V(-1.6, 0, ZG), V(1.6, 0, ZG)], { color: '#999', width: 1.2, opacity: 0.6 }),
      k.line([V(0, 0, ZG + 0.05), V(0, 0, ZG - 2 * LP - 0.2)], { color: '#555', width: 1.4 }),
      k.label([0, 0, ZG - 2 * LP - 0.3], 't', { color: '#555', bg: 'none' }),
    );
    const axisIm = k.group(
      k.line([V(XG - 0.05, 0, 0), V(XG + 2 * LP + 0.25, 0, 0)], { color: '#555', width: 1.4 }),
      k.label([XG + 2 * LP + 0.35, 0, 0], 't', { color: '#555', bg: 'none' }),
      k.line([V(XG, 0, -1.6), V(XG, 0, 1.6)], { color: '#999', width: 1.2, opacity: 0.6 }),
    );
    const terms = k.group(axisRe,
      tr.trace(S(P1), C1, 're', 2.4, `${fmt(s.a)}\\cos\\omega t`, -1),
      tr.trace(S(P2), C2, 're', 2.4, `${fmt(s.b)}\\sin\\omega t`, 1, 0),
    );
    const gA = k.group(tr.trace(S(Sa), CS, 're', 3.6, `${fmt(s.A)}\\cos(\\omega t${sgn(s.th1)}${f1(Math.abs(deg(s.th1)))}^\\circ)`, 1));
    const gB = k.group(axisIm,
      tr.trace(S(Q1), C1, 'im', 2.4),
      tr.trace(S(Q2), C2, 'im', 2.4),
      tr.trace(S(Sb), CS, 'im', 3.6, `${fmt(s.A)}\\sin(\\omega t${sgn(s.th2)}${f1(Math.abs(deg(s.th2)))}^\\circ)`, 1),
    );

    const clock = k.group();
    clock.userData.spin = false;
    tickWhile(k, clock, (dt, t) => {
      const wt = clock.userData.spin ? phaseAt(t, p) : 0;
      for (const g of spin) g.rotation.y = -wt;
      tr.update(wt);
    });

    return { _clock: clock, plane, pa, sumA, pb, sumB, terms, gA, gB };
  },

  steps: [
    {
      title: 'The time function',
      text: T`The real part of each rotating phasor, carried down the time axis, draws a time function: $3\cos\omega t$ (green) and $-4\sin\omega t$ (blue). Their sum is wanted as a single sinusoid.`,
      math: T`3\cos\omega t-4\sin\omega t=A_1\cos(\omega t+\theta_1)=A_2\sin(\omega t+\theta_2)`,
      show: ['plane', 'pa', 'terms'],
      view: { position: [0.1, -9.4, -1.45], target: [0.1, 0, -1.45] },
      onEnter: ({ layers }) => { layers._clock.userData.spin = true; },
    },
    {
      title: '(a) Cosine reference: the phasors',
      text: T`To get $A_1\cos(\omega t+\theta_1)$, use $\cos\omega t$ as the reference. $3\cos\omega t$ is the phasor $3$. Since $\sin\omega t=\cos(\omega t-\pi/2)$ lags $\cos\omega t$ by $\pi/2$ rad, $-4\sin\omega t$ is the phasor $-4e^{-j\pi/2}=j4$.`,
      math: T`3\ \ \text{and}\ \ -4e^{-j\pi/2}\ (=j4)`,
      show: ['plane', 'pa'],
      view: 'home',
      onEnter: ({ layers }) => { layers._clock.userData.spin = false; },
    },
    {
      title: 'Add the phasors',
      text: T`Tip to tail, the two phasors add to a single complex number with magnitude 5 and angle $\tan^{-1}(4/3)=53.1^\circ$.`,
      math: T`3+j4=5e^{j\tan^{-1}(4/3)}=5e^{j53.1^\circ}`,
      add: ['sumA'],
      onEnter: ({ layers }) => { layers._clock.userData.spin = false; },
    },
    {
      title: 'Real part of the product with e^{jωt}',
      text: T`Multiply by $e^{j\omega t}$ (the diagram rotates) and take the **real part**: the projection on the real axis is the single sinusoid. So $A_1=5$ and $\theta_1=53.1^\circ=0.927$ rad.`,
      math: T`3\cos\omega t-4\sin\omega t=\mathcal{R}e\big[(5e^{j53.1^\circ})e^{j\omega t}\big]=5\cos(\omega t+53.1^\circ)`,
      show: ['plane', 'pa', 'sumA', 'terms', 'gA'],
      view: { position: [0.1, -9.4, -1.45], target: [0.1, 0, -1.45] },
      style: { terms: { opacity: 0.45 } },
      onEnter: ({ layers }) => { layers._clock.userData.spin = true; },
    },
    {
      title: '(b) Sine reference: the phasors',
      text: T`To get $A_2\sin(\omega t+\theta_2)$, use $\sin\omega t$ as the reference. Now $3\cos\omega t=3\sin(\omega t+\pi/2)$ is the phasor $3e^{j\pi/2}=j3$, and $-4\sin\omega t$ is the phasor $-4$.`,
      math: T`3e^{j\pi/2}\ (=j3)\ \ \text{and}\ \ -4`,
      show: ['plane', 'pb'],
      view: 'home',
      onEnter: ({ layers }) => { layers._clock.userData.spin = false; },
    },
    {
      title: 'Add them: watch the quadrant',
      text: T`The sum lies in the **second quadrant**: its angle is $143.1^\circ$, *not* $-36.9^\circ$ (a calculator's $\tan^{-1}(3/(-4))$ gives the wrong quadrant).`,
      math: T`j3-4=5e^{j\tan^{-1}3/(-4)}=5e^{j143.1^\circ}`,
      add: ['sumB'],
      onEnter: ({ layers }) => { layers._clock.userData.spin = false; },
    },
    {
      title: 'Imaginary part of the product with e^{jωt}',
      text: T`With a sine reference take the **imaginary part** (projection on the imaginary axis, plotted to the right). Hence $A_2=5$ and $\theta_2=143.1^\circ=2.50$ rad. The results (7-92a) and (7-92b) are identical: $\sin(\omega t+143.1^\circ)=\cos(\omega t+53.1^\circ)$.`,
      math: T`3\cos\omega t-4\sin\omega t=\mathcal{I}m\big[(5e^{j143.1^\circ})e^{j\omega t}\big]=5\sin(\omega t+143.1^\circ)`,
      show: ['plane', 'pb', 'sumB', 'gB'],
      view: { position: [2.0, -10.2, 0.0], target: [2.0, 0, 0] },
      onEnter: ({ layers }) => { layers._clock.userData.spin = true; },
    },
  ],

  results(p) {
    const s = solve(p);
    return [
      { label: 'A_1=A_2', value: fmt(s.A) },
      { label: '\\theta_1', value: `${f1(deg(s.th1))}^\\circ=${fmt(s.th1)}\\ \\mathrm{rad}` },
      { label: '\\theta_2', value: `${f1(deg(s.th2))}^\\circ=${fmt(s.th2)}\\ \\mathrm{rad}` },
    ];
  },

  answer: T`(a) $3\cos\omega t-4\sin\omega t=5\cos(\omega t+53.1^\circ)$: $A_1=5$, $\theta_1=53.1^\circ=0.927$ rad.

(b) $3\cos\omega t-4\sin\omega t=5\sin(\omega t+143.1^\circ)$: $A_2=5$, $\theta_2=143.1^\circ=2.50$ rad.`,
};
