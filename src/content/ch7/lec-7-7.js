// Lecture 7-7 — Time-harmonic fields: why sinusoids (Fourier series, linearity, superposition).
import { T, PERIOD, TAU, PH, clockParams, phaseAt, tickWhile, COLORS, V } from './_w-helpers.js';

const X0 = -3, X1 = 3;          // two periods drawn
const TP = (X1 - X0) / 2;       // length of one period on the time axis
const A = 0.8;                  // drawn amplitude of the square wave
const DY = 0.85;                // spacing of the harmonic planes (in depth)
const NP = 260;

const sq = (wt) => (Math.sin(wt) >= 0 ? A : -A);
/** n-th odd harmonic (n = 1, 3, 5, …) of the square wave */
const harm = (n, wt) => ((4 * A) / Math.PI) * Math.sin(n * wt) / n;
const wtOf = (x) => (TAU * (x - X0)) / TP;

export default {
  section: '7-7',
  title: 'Time-Harmonic Fields',
  statement: T`Maxwell's equations hold for electromagnetic quantities with an **arbitrary time dependence**; the actual time functions depend on the sources $\rho$ and $\mathbf{J}$.

Sinusoidal time functions occupy a unique position in engineering: they are easy to generate, arbitrary periodic functions can be expanded into **Fourier series** of harmonic sinusoids, and transient nonperiodic functions can be expressed as **Fourier integrals**. Because Maxwell's equations are **linear**, sinusoidal sources of a given frequency produce sinusoidal $\mathbf{E}$ and $\mathbf{H}$ of the **same frequency** in the steady state; superposition then gives the total fields.

This section examines **time-harmonic** (steady-state sinusoidal) field relationships.`,
  params: [
    { id: 'N', label: 'N', min: 1, max: 7, step: 1, value: 3, hint: 'number of harmonics $n=1,3,\\dots,2N-1$', format: (v) => `${v}\\ (n_{max}=${2 * v - 1})` },
    ...clockParams(0),
  ],
  camera: { position: [1.2, -6.6, 6.2], target: [0, 1.6, 0] },

  build(k, p) {
    const xs = Array.from({ length: NP }, (_, i) => X0 + ((X1 - X0) * i) / (NP - 1));
    const axis = (y, len = 1) => k.group(
      k.line([V(X0 - 0.15, y, 0), V(X1 + 0.3, y, 0)], { color: '#777', width: 1.4, opacity: len }),
    );

    // the arbitrary periodic source function
    const target = k.group(
      axis(0),
      k.line(xs.map((x) => V(x, 0, sq(wtOf(x)))), { color: COLORS.J, width: 3.5 }),
      k.label([X1 + 0.35, 0, 0], 't', { color: '#555', bg: 'none' }),
      k.label([X0 + 0.2, 0, A + 0.35], T`\text{source }\rho(t),\ \mathbf{J}(t)`, { color: '#b07400' }),
    );

    // harmonics in depth, partial sum in front
    const harms = k.group();
    const hs = [];
    for (let m = 1; m <= p.N; m++) {
      const n = 2 * m - 1, y = m * DY;
      harms.add(axis(y, 0.5));
      harms.add(k.line(xs.map((x) => V(x, y, harm(n, wtOf(x)))), { color: PH.phasor, width: 2.6, opacity: 0.85 }));
      harms.add(k.label([X1 + 0.2, y, 0.25], `n=${n}`, { color: PH.phasor, bg: 'none', size: 14 }));
      hs.push(n);
    }
    const sum = (wt) => hs.reduce((s, n) => s + harm(n, wt), 0);
    const partial = k.group(
      k.line(xs.map((x) => V(x, -0.01, sum(wtOf(x)))), { color: '#212529', width: 3.2 }),
      k.label([X0 + 0.95, 0, -A - 0.45], T`\textstyle\sum_n\ \text{harmonics}`, { color: '#212529' }),
    );

    // a moving instant: dots on every curve
    const dots = k.group();
    const dh = hs.map((n, i) => { const s = k.sphere([0, (i + 1) * DY, 0], 0.055, { color: PH.phasor }); dots.add(s); return s; });
    const dS = k.sphere([0, 0, 0], 0.07, { color: '#212529' });
    dots.add(dS);
    harms.add(dots);

    // linearity: one sinusoidal source and its response, same frequency
    const PHI = -0.9, AMP = 0.62;
    const linear = k.group(
      axis(0),
      k.line(xs.map((x) => V(x, 0, A * Math.cos(wtOf(x)))), { color: COLORS.J, width: 3.5 }),
      k.line(xs.map((x) => V(x, 0, AMP * Math.cos(wtOf(x) + PHI))), { color: COLORS.E, width: 3.5 }),
      k.label([X0 + 0.25, 0, A + 0.3], T`\text{source}\ \propto\cos\omega t`, { color: '#b07400' }),
      k.label([X0 + 0.7, 0, -A - 0.35], T`\mathbf{E}\propto\cos(\omega t+\phi)`, { color: COLORS.E }),
      k.label([X1 + 0.35, 0, 0], 't', { color: '#555', bg: 'none' }),
    );
    const ldot = [k.sphere([0, 0, 0], 0.065, { color: COLORS.J }), k.sphere([0, 0, 0], 0.065, { color: COLORS.E })];
    linear.add(...ldot);

    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const wt = phaseAt(t, p) % TAU;
      const x = X0 + (wt / TAU) * TP;
      hs.forEach((n, i) => dh[i].position.set(x, (i + 1) * DY, harm(n, wt)));
      dS.position.set(x, -0.01, sum(wt));
      ldot[0].position.set(x, 0, A * Math.cos(wt));
      ldot[1].position.set(x, 0, AMP * Math.cos(wt + PHI));
    });

    return { _clock: clock, target, harms, partial, linear };
  },

  steps: [
    {
      title: 'Arbitrary time dependence',
      text: T`Maxwell's equations, and everything derived from them so far in this chapter, hold for an arbitrary time dependence. The time functions the fields actually assume depend on the source functions $\rho$ and $\mathbf{J}$ — here a periodic but non-sinusoidal source.`,
      show: ['target'],
    },
    {
      title: 'Fourier series: harmonic sinusoids',
      text: T`Sinusoids are easy to generate, and an arbitrary periodic function can be expanded into a Fourier series of harmonic sinusoidal components (transient nonperiodic functions into Fourier integrals). The harmonics are drawn behind; their sum (black) approaches the source function (a square wave of amplitude $A$) as $N$ grows.`,
      math: T`f(t)=\frac{4A}{\pi}\Big(\sin\omega t+\frac{1}{3}\sin3\omega t+\frac{1}{5}\sin5\omega t+\cdots\Big)`,
      add: ['harms', 'partial'],
      style: { target: { opacity: 0.45 } },
    },
    {
      title: 'Linearity: the same frequency',
      text: T`Maxwell's equations are **linear** differential equations. A sinusoidal source of a given frequency therefore produces sinusoidal $\mathbf{E}$ and $\mathbf{H}$ with the **same frequency** in the steady state; only the amplitude and the phase differ.`,
      show: ['linear'],
      view: { position: [0, -7.5, 0.6], target: [0, 0, 0] },
    },
    {
      title: 'Superposition; time-harmonic fields',
      text: T`For sources with an arbitrary time dependence, find the fields caused by each frequency component and add them (principle of superposition). That is why we study **time-harmonic** (steady-state sinusoidal) fields; phasors (7-7.1) make them easy.`,
      math: T`\mathbf{E}(t)=\sum_n\mathbf{E}_n(t),\qquad\mathbf{E}_n\ \text{at}\ n\omega`,
      show: ['target', 'harms', 'partial'],
      style: { target: { opacity: 0.45 } },
      view: 'home',
    },
  ],
};
