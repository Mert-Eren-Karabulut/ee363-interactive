// Lecture 7-7.1 — The use of phasors (review): rotating phasors, their projections, the series RLC circuit.
import { T, PH, TAU, clockParams, phaseAt, tickWhile, complexPlane, arcXZ, phasorTraces,
  cx, cadd, cmul, cdiv, cabs, carg, deg, COLORS, V } from './_w-helpers.js';
import { fmt } from '../../engine/math.js';

const ZG = -1.55;   // top of the hanging Re-graph (time runs downward)
const XG = 2.0;     // left end of the Im-graph (time runs to the right)
const LP = 1.2;     // length of one period on the time axes
const NP = 200;
const KI = 1.5;     // currents are drawn at 1.5 × the voltage scale (1 A ↔ 1.5 V)

function circuit(p) {
  const Z = cx(p.R, p.XL - p.XC);
  const Es = cx(1, 0);
  const Is = cdiv(Es, Z);
  const VR = cmul(cx(p.R), Is), VL = cmul(cx(0, p.XL), Is), VC = cmul(cx(0, -p.XC), Is);
  const sc = 1.1 / Math.max(1, cabs(Is), cabs(VR), cabs(VL), cabs(VC));
  return { Z, Es, Is, VR, VL, VC, sc };
}

export default {
  section: '7-7.1',
  title: 'The Use of Phasors — A Review',
  statement: T`A sinusoidal quantity is specified by three parameters: **amplitude, frequency and phase**. With a cosine reference, $i(t)=I\cos(\omega t+\phi)$.

Writing it as the real part of a complex exponential, $i(t)=\mathcal{R}e(I_se^{j\omega t})$, puts amplitude and phase into a time-independent complex number, the **phasor** $I_s=Ie^{j\phi}$. Multiplying by $e^{j\omega t}$ makes the phasor **rotate**; its projection on the real axis is the time function.

In the scene the complex plane is face-on; the real-part projection is plotted **downward** in time, the imaginary-part projection **to the right**. The example is the series RLC circuit driven by $e(t)=E\cos\omega t$ (here $E=1$ V).`,
  keyEquations: [
    { tex: T`i(t)=I\cos(\omega t+\phi)`, note: 'Eq. (7-83); $\\omega=2\\pi f$ (rad/s), $\\phi$ referred to the cosine' },
    { tex: T`L\frac{di}{dt}+Ri+\frac{1}{C}\int i\thinspace dt=e(t)`, note: 'Eq. (7-84), series RLC circuit, $e(t)=E\\cos\\omega t$' },
    { tex: T`e(t)=E\cos\omega t=\mathcal{R}e\big[(Ee^{j0})e^{j\omega t}\big]=\mathcal{R}e(E_se^{j\omega t})`, note: 'Eq. (7-86)' },
    { tex: T`i(t)=\mathcal{R}e\big[(Ie^{j\phi})e^{j\omega t}\big]=\mathcal{R}e(I_se^{j\omega t})`, note: 'Eq. (7-87)' },
    { tex: T`E_s=Ee^{j0}=E,\qquad I_s=Ie^{j\phi}`, note: 'Eqs. (7-88a, b), phasors; $E_s$ is the reference phasor' },
    { tex: T`\frac{di}{dt}=\mathcal{R}e(j\omega I_se^{j\omega t}),\qquad\int i\thinspace dt=\mathcal{R}e\Big(\frac{I_s}{j\omega}e^{j\omega t}\Big)`, note: 'Eqs. (7-89), (7-90)' },
    { tex: T`\Big[R+j\Big(\omega L-\frac{1}{\omega C}\Big)\Big]I_s=E_s`, note: 'Eq. (7-91), $e^{j\\omega t}$ has cancelled' },
  ],
  params: [
    { id: 'R', label: 'R', min: 0.5, max: 2, step: 0.05, value: 1, unit: '\\Omega' },
    { id: 'XL', label: '\\omega L', min: 0, max: 2.5, step: 0.05, value: 2, unit: '\\Omega' },
    { id: 'XC', label: '1/\\omega C', min: 0.1, max: 2.5, step: 0.05, value: 1, unit: '\\Omega' },
    ...clockParams(30),
  ],
  camera: { position: [0.7, -8.4, 0.5], target: [0.25, 0, -1.25] },

  build(k, p) {
    const c = circuit(p);
    const sc = c.sc;
    const plane = k.group(complexPlane(k, { ext: 1.4 }),
      k.line([V(-1.25, 0, ZG), V(1.25, 0, ZG)], { color: '#999', width: 1.2, opacity: 0.6 }),
      k.line([V(0, 0, ZG + 0.05), V(0, 0, ZG - 2 * LP - 0.2)], { color: '#555', width: 1.4 }),
      k.label([0, 0, ZG - 2 * LP - 0.3], 't', { color: '#555', bg: 'none', offset: [0, -6] }),
    );
    const imAxes = k.group(
      k.line([V(XG - 0.05, 0, 0), V(XG + 2 * LP + 0.25, 0, 0)], { color: '#555', width: 1.4 }),
      k.label([XG + 2 * LP + 0.35, 0, 0], 't', { color: '#555', bg: 'none' }),
      k.line([V(XG, 0, -1.25), V(XG, 0, 1.25)], { color: '#999', width: 1.2, opacity: 0.6 }),
    );

    // rotating groups (rotation about −y turns +x toward +z: counter-clockwise in the front view)
    const rotators = [];
    const rot = (...objs) => { const g = k.group(...objs); rotators.push(g); return g; };
    const ph = (from, F, color, label, o = {}) => {
      const A = V(from.re * sc, 0, from.im * sc), D = V(F.re * sc, 0, F.im * sc);
      const g = k.group(k.arrow(A, D, { color, head: 0.15, shaft: o.shaft ?? 0.03 }));
      if (label) g.add(k.label(o.mid ? A.clone().addScaledVector(D, o.at ?? 0.5) : A.clone().addScaledVector(D, 1 + 0.16 / Math.max(D.length(), 0.3)), label, { color, offset: o.off }));
      return g;
    };
    const O = cx(0);
    const phi = carg(c.Is);
    const IsD = cmul(cx(KI), c.Is);
    const Iph = k.group(rot(ph(O, IsD, COLORS.J, 'I_s', { off: [14, 8] }),
      k.line([V(0, 0, 0), V(1.25, 0, 0)], { color: '#868e96', width: 1.6, dashed: true, dash: 0.07, gap: 0.05 }),
      arcXZ(k, [0, 0, 0], 0.3, 0, phi, COLORS.J, 2.2),
      k.label([0.44 * Math.cos(phi / 2), 0, 0.44 * Math.sin(phi / 2)], '\\phi', { color: '#8a5a00', bg: 'none' })));
    const Eph = k.group(rot(ph(O, c.Es, PH.ref, 'E_s', { off: [16, 8] })));
    const drops = k.group(rot(
      ph(O, c.VR, PH.R, 'RI_s', { off: [30, -6], mid: true }),
      ph(O, c.VL, PH.L, 'j\\omega LI_s', { off: [8, 12] }),
      ph(O, c.VC, PH.C, '\\tfrac{I_s}{j\\omega C}', { off: [12, -10] }),
    ));
    const a = c.VR, b = cadd(c.VR, c.VL);
    const poly = k.group(rot(
      ph(O, c.VR, PH.R, 'RI_s', { off: [26, -12], mid: true }),
      ph(a, c.VL, PH.L, 'j\\omega LI_s', { off: [40, 0], mid: true, at: 0.3 }),
      ph(cadd(b, cmul(cx(0.09 / sc / Math.max(1e-6, cabs(c.Is))), c.Is)), c.VC, PH.C, '-j\\tfrac{I_s}{\\omega C}', { off: [34, 12], mid: true, at: 0.12 }),
      ph(O, c.Es, PH.ref, 'E_s', { off: [-14, 14], shaft: 0.02 }),
    ));

    // time traces of the real part (hanging) and the imaginary part (to the right)
    const tr = phasorTraces(k, { ZG, XG, LP, NP });
    const S = (F) => ({ re: F.re * sc, im: F.im * sc });
    const trace = (F, ...rest) => tr.trace(S(F), ...rest);
    const reI = trace(IsD, COLORS.J, 're', 3.2, 'i(t)', -1);
    const reE = trace(c.Es, PH.ref, 're', 3.2, 'e(t)');
    const terms = k.group(
      trace(c.VR, PH.R, 're', 2.6, 'Ri', -1),
      trace(c.VL, PH.L, 're', 2.6, 'L\\tfrac{di}{dt}'),
      trace(c.VC, PH.C, 're', 2.6, '\\tfrac{1}{C}\\!\\int\\! i\\,dt'),
    );
    const imI = k.group(imAxes, trace(IsD, COLORS.J, 'im', 3.2, '\\mathcal{I}m(I_se^{j\\omega t})'));

    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const wt = phaseAt(t, p);
      for (const r of rotators) r.rotation.y = -wt;
      tr.update(wt);
    });

    return { _clock: clock, plane, Iph, Eph, drops, poly, reI, reE, terms, imI };
  },

  steps: [
    {
      title: 'A sinusoid: amplitude, frequency, phase',
      text: T`With a cosine **reference**, $i(t)=I\cos(\omega t+\phi)$: $I$ is the amplitude, $\omega=2\pi f$ the angular frequency (rad/s) and $\phi$ the phase referred to the cosine. We could also write $i(t)=I\sin(\omega t+\phi')$ with $\phi'=\phi+\pi/2$, so decide on the reference at the outset and stick to it. The rotating arrow's projection on the real axis, carried down the time axis, draws $i(t)$.`,
      math: T`i(t)=I\cos(\omega t+\phi)`,
      show: ['plane', 'Iph', 'reI'],
    },
    {
      title: 'Instantaneous expressions are tedious',
      text: T`Differentiation and integration of $i(t)$ produce both sines and cosines. For a series RLC circuit with $e(t)=E\cos\omega t$ the loop equation (7-84) becomes (7-85): the three terms (coloured) are shifted copies that must add up to $e(t)$ (black). Finding $I$ and $\phi$ from this requires complicated manipulations.`,
      math: T`I\Big[-\omega L\sin(\omega t+\phi)+R\cos(\omega t+\phi)+\frac{1}{\omega C}\sin(\omega t+\phi)\Big]=E\cos\omega t`,
      show: ['plane', 'reE', 'terms'],
    },
    {
      title: 'Exponential form: phasors',
      text: T`Write $e(t)$ and $i(t)$ as real parts of exponentials (7-86), (7-87). The **phasors** $E_s=E$ (the reference, zero phase) and $I_s=Ie^{j\phi}$ contain amplitude and phase but are independent of $t$; multiplying by $e^{j\omega t}$ rotates them together.`,
      math: T`e(t)=\mathcal{R}e(E_se^{j\omega t}),\quad i(t)=\mathcal{R}e(I_se^{j\omega t});\qquad E_s=Ee^{j0}=E,\ \ I_s=Ie^{j\phi}`,
      show: ['plane', 'Iph', 'Eph', 'reI', 'reE'],
      view: 'home',
    },
    {
      title: 'd/dt → jω, ∫dt → 1/jω',
      text: T`Differentiation multiplies the phasor by $j\omega$ (rotation by $+90^\circ$), integration divides by $j\omega$ (rotation by $-90^\circ$). So the three terms of (7-84) are the phasors $RI_s$ (along $I_s$), $j\omega LI_s$ and $I_s/j\omega C$.`,
      math: T`\frac{di}{dt}=\mathcal{R}e(j\omega I_se^{j\omega t}),\qquad\int i\thinspace dt=\mathcal{R}e\Big(\frac{I_s}{j\omega}e^{j\omega t}\Big)`,
      show: ['plane', 'Iph', 'drops'],
      style: { Iph: { opacity: 0.6 } },
      view: { position: [0.1, -5.0, 0.15], target: [0.1, 0, 0.05] },
    },
    {
      title: 'The phasor equation',
      text: T`Substituting (7-86)–(7-90) in (7-84), $e^{j\omega t}$ appears in every term and cancels: the whole diagram turns rigidly. The drops add tip to tail to $E_s$, and $I_s$ follows from simple complex algebra — the essence of phasors for linear systems with time-harmonic excitations. Change $R$, $\omega L$, $1/\omega C$ and watch $I_s$.`,
      math: T`\Big[R+j\Big(\omega L-\frac{1}{\omega C}\Big)\Big]I_s=E_s`,
      show: ['plane', 'Iph', 'poly'],
      view: { position: [0.1, -5.0, 0.15], target: [0.1, 0, 0.05] },
    },
    {
      title: 'Back to the time domain',
      text: T`With $I_s$ known, $i(t)$ follows from (7-87): (1) multiply $I_s$ by $e^{j\omega t}$, (2) take the real part. Had the voltage been given as a **sine**, $e(t)=E\sin\omega t$, the work is the same, but the instantaneous expressions are the **imaginary parts** (projection to the right).`,
      math: T`i(t)=\mathcal{R}e(I_se^{j\omega t})=I\cos(\omega t+\phi)`,
      show: ['plane', 'Iph', 'Eph', 'reI', 'imI'],
      view: { position: [1.9, -10.2, 0.3], target: [1.75, 0, -1.25] },
      examples: ['7-6'],
    },
  ],

  results(p) {
    const c = circuit(p);
    return [
      { label: '|Z|', value: `${fmt(cabs(c.Z))}\\ \\Omega` },
      { label: 'I_s=E_s/Z', value: `${fmt(cabs(c.Is))}\\,\\angle\\,${fmt(deg(carg(c.Is)))}^\\circ\\ \\mathrm{A}` },
      { label: 'i(t)', value: `${fmt(cabs(c.Is))}\\cos(\\omega t${carg(c.Is) < 0 ? '-' : '+'}${fmt(Math.abs(deg(carg(c.Is))))}^\\circ)\\ \\mathrm{A}` },
    ];
  },
};
