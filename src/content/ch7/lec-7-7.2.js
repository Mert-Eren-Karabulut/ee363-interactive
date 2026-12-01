// Lecture 7-7.2 — Time-harmonic electromagnetics: vector phasors, Maxwell's equations and Helmholtz's equations.
import { T, PH, TAU, clockParams, phaseAt, tickWhile, arrowSet, dynLine, dynSegment, COLORS, V } from './_w-helpers.js';
import { fmt } from '../../engine/math.js';

const N = 11;
const XS = Array.from({ length: N }, (_, i) => 0.55 + 0.4 * i);   // dial positions (m)
const RD = 0.42;                                                   // dial radius = amplitude scale
const NL = 140;

/**
 * Phasor dials at XS: each shows the phasor A(x)e^{jωt} rotating in its own small complex plane
 * (Re up = +z, Im = +y) and its real part, the instantaneous field (orange, along z).
 */
function dials(k, amp, phase, { color = PH.phasor, wave = true } = {}) {
  const g = k.group();
  for (const x of XS) {
    const r = amp(x);
    g.add(k.line(k.circle([x, 0, 0], r, [1, 0, 0], 48), { color: '#adb5bd', width: 1.3 }));
  }
  const ph = arrowSet(k, N, { color, shaft: 0.018, head: 0.09 });
  const ea = arrowSet(k, N, { color: COLORS.E, shaft: 0.026, head: 0.11 });
  const con = k.group();
  const segs = XS.map(() => { const sg = dynSegment(k, { color: '#868e96', radius: 0.006, opacity: 0.8 }); con.add(sg.obj); return sg; });
  const xl = Array.from({ length: NL }, (_, i) => XS[0] + ((XS[N - 1] - XS[0]) * i) / (NL - 1));
  const line = wave ? dynLine(k, NL, { color: COLORS.E, width: 3 }) : null;
  g.add(ph.obj, ea.obj, con);
  if (line) g.add(line.obj);
  const update = (wt) => {
    XS.forEach((x, i) => {
      const r = amp(x), th = wt + phase(x);
      const re = r * Math.cos(th), im = r * Math.sin(th);
      ph.set(i, [x, 0, 0], [0, im, re]);
      ea.set(i, [x, 0, 0], [0, 0, re]);
      segs[i].set([x, im, re], [x, 0, re]); // from the phasor tip to the real part
    });
    ph.commit(); ea.commit();
    if (line) line.set((j) => [xl[j], 0, amp(xl[j]) * Math.cos(wt + phase(xl[j]))]);
  };
  return { g, update };
}

export default {
  section: '7-7.2',
  title: 'Time-Harmonic Electromagnetics',
  statement: T`Field vectors that vary sinusoidally with time are represented by **vector phasors** that depend on the space coordinates but not on time: $\mathbf{E}(x,y,z,t)=\mathcal{R}e[\mathbf{E}(x,y,z)e^{j\omega t}]$.

Each small dial in the scene is the complex plane of one point on a line: the phasor there is a fixed complex number; multiplying by $e^{j\omega t}$ turns all of them together, and the real part (orange) is the instantaneous field. In phasor form $\partial/\partial t\to j\omega$, so Maxwell's equations and the wave equations lose their time derivatives (**Helmholtz's equations**).`,
  keyEquations: [
    { tex: T`\mathbf{E}(x,y,z,t)=\mathcal{R}e\big[\mathbf{E}(x,y,z)e^{j\omega t}\big]`, note: 'Eq. (7-93), vector phasor $\\mathbf{E}(x,y,z)$, cosine reference' },
    { tex: T`\begin{aligned}\nabla\times\mathbf{E}&=-j\omega\mu\mathbf{H}\\\nabla\times\mathbf{H}&=\mathbf{J}+j\omega\epsilon\mathbf{E}\\\nabla\cdot\mathbf{E}&=\rho/\epsilon\\\nabla\cdot\mathbf{H}&=0\end{aligned}`, note: 'Eqs. (7-94a, b, c, d), time-harmonic Maxwell’s equations, simple medium' },
    { tex: T`\nabla^2V+k^2V=-\frac{\rho}{\epsilon},\qquad\nabla^2\mathbf{A}+k^2\mathbf{A}=-\mu\mathbf{J}`, note: 'Eqs. (7-95), (7-96), nonhomogeneous Helmholtz’s equations' },
    { tex: T`k=\omega\sqrt{\mu\epsilon}=\frac{\omega}{u}`, note: 'Eq. (7-97), wavenumber' },
    { tex: T`\nabla\cdot\mathbf{A}+j\omega\mu\epsilon V=0`, note: 'Eq. (7-98), Lorentz condition' },
    { tex: T`V(R)=\frac{1}{4\pi\epsilon}\int_{V'}\frac{\rho e^{-jkR}}{R}\thinspace dv'\quad(\mathrm{V})`, note: 'Eq. (7-99)' },
    { tex: T`\mathbf{A}(R)=\frac{\mu}{4\pi}\int_{V'}\frac{\mathbf{J}e^{-jkR}}{R}\thinspace dv'\quad(\mathrm{Wb/m})`, note: 'Eq. (7-100), retarded potentials for time-harmonic sources' },
    { tex: T`k=\frac{2\pi f}{u}=\frac{2\pi}{\lambda};\qquad kR=2\pi\frac{R}{\lambda}\ll1`, note: 'Eqs. (7-102), (7-103): then $e^{-jkR}\\cong1$ (quasi-static)' },
  ],
  params: [
    { id: 'f', label: 'f', min: 20, max: 600, step: 5, value: 150, unit: '\\text{MHz}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 4, step: 0.1, value: 1, hint: '$\\mu_r=1$' },
    ...clockParams(0),
  ],
  camera: { position: [-1.0, -4.9, 2.0], target: [2.55, 0, -0.1] },

  build(k, p) {
    const lam = 3e8 / Math.sqrt(p.er) / (p.f * 1e6); // m (scene unit = 1 m)
    const kk = TAU / lam;
    const axis = () => k.group(
      k.line([V(0, 0, 0), V(XS[N - 1] + 0.5, 0, 0)], { color: '#555', width: 1.6 }),
      k.arrow([XS[N - 1] + 0.4, 0, 0], [0.2, 0, 0], { color: '#555', head: 0.1, shaft: 0.01 }),
    );
    // a plane-wave-like phasor field E = a_z E0 e^{-jkx}
    const pw = dials(k, () => RD, (x) => -kk * x);
    const plane = k.group(axis(), pw.g,
      k.label([XS[N - 1] + 0.75, 0, 0], 'x', { color: '#555', bg: 'none' }),
      k.label([XS[0], 0, RD + 0.25], T`\mathbf{E}(x)=\mathbf{a}_zE_0e^{-jkx}`, { color: PH.phasor, offset: [40, 0] }),
    );

    // derivative at one dial: jωE, 90° ahead
    const I0 = 2;
    const dA = arrowSet(k, 1, { color: COLORS.diff, shaft: 0.022, head: 0.1 });
    const deriv = k.group(dA.obj, k.label([XS[I0], 0, -RD - 0.2], T`j\omega\mathbf{E}\ \leftrightarrow\ \partial\mathbf{E}/\partial t`, { color: COLORS.diff, offset: [0, -10] }));

    // wavelength marker
    const L = Math.min(lam, XS[N - 1] - XS[0]);
    const lamL = k.group(
      k.dimension([XS[0], 0, -RD - 0.35], [XS[0] + L, 0, -RD - 0.35], '', { color: '#444' }),
      k.label([XS[0] + L / 2, 0, -RD - 0.35], lam > L + 1e-6 ? T`\lambda>${fmt(L)}\ \mathrm{m}` : T`\lambda=u/f`, { color: '#444', offset: [0, -16] }),
    );

    // time-harmonic point source: e^{-jkR}/R
    const amp = (x) => RD * Math.min(1, 0.95 / (x + 0.45));
    const rt = dials(k, amp, (x) => -kk * x);
    const ret = k.group(axis(), rt.g,
      k.sphere([0, 0, 0], 0.09, { color: COLORS.pos, emissive: COLORS.pos }),
      k.label([0, 0, 0], T`\rho,\ \mathbf{J}`, { color: COLORS.pos, offset: [-26, 16] }),
      k.label([XS[N - 1] + 0.75, 0, 0], 'R', { color: '#555', bg: 'none' }),
      k.label([XS[3], 0, RD + 0.2], T`\propto\frac{e^{-jkR}}{R}`, { color: PH.phasor, offset: [30, 6] }),
    );
    const Rq = lam / TAU; // kR = 1
    const qs = k.group(
      k.sphere([0, 0, 0], Rq, { color: COLORS.gauss, opacity: 0.16, depthWrite: false, segments: 40 }),
      k.label([Math.min(Rq, 4.8), 0, -0.1], T`kR=1`, { color: '#2b8a3e', offset: [0, -18] }),
    );

    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const wt = phaseAt(t, p);
      if (plane.visible) pw.update(wt);
      if (ret.visible) rt.update(wt);
      if (deriv.visible) {
        const th = wt - kk * XS[I0] + Math.PI / 2;
        dA.set(0, [XS[I0], 0, 0], [0, RD * 0.9 * Math.sin(th), RD * 0.9 * Math.cos(th)]);
        dA.commit();
      }
    });

    return { _clock: clock, plane, deriv, lam: lamL, ret, qs };
  },

  steps: [
    {
      title: 'Vector phasors',
      text: T`A time-harmonic field is represented by a **vector phasor** $\mathbf{E}(x,y,z)$ that contains direction, magnitude and phase but not $t$. On each dial the phasor is a fixed complex number (here its angle is $-kx$); $e^{j\omega t}$ turns all of them together and the real part (orange) is the field at that point and instant.`,
      math: T`\mathbf{E}(x,y,z,t)=\mathcal{R}e\big[\mathbf{E}(x,y,z)e^{j\omega t}\big]`,
      show: ['plane'],
    },
    {
      title: 'Derivatives and integrals',
      text: T`From (7-93), (7-87), (7-89) and (7-90): $\partial\mathbf{E}/\partial t$ is represented by $j\omega\mathbf{E}$ (the pink phasor, $90^\circ$ ahead) and $\int\mathbf{E}\thinspace dt$ by $\mathbf{E}/j\omega$. Higher-order derivatives and integrals become higher powers of $j\omega$.`,
      math: T`\frac{\partial\mathbf{E}(x,y,z,t)}{\partial t}\ \leftrightarrow\ j\omega\mathbf{E}(x,y,z),\qquad\int\mathbf{E}\thinspace dt\ \leftrightarrow\ \frac{\mathbf{E}(x,y,z)}{j\omega}`,
      add: ['deriv'],
    },
    {
      title: 'Time-harmonic Maxwell\u2019s equations',
      text: T`In terms of field phasors $(\mathbf{E},\mathbf{H})$ and source phasors $(\rho,\mathbf{J})$ in a simple medium, Maxwell's equations (7-53) become (7-94). The same symbols are used for phasors (no $t$ argument); any quantity containing $j$ must be a phasor.`,
      math: T`\begin{aligned}\nabla\times\mathbf{E}&=-j\omega\mu\mathbf{H},&\nabla\times\mathbf{H}&=\mathbf{J}+j\omega\epsilon\mathbf{E},\\\nabla\cdot\mathbf{E}&=\rho/\epsilon,&\nabla\cdot\mathbf{H}&=0\end{aligned}`,
      show: ['plane'],
    },
    {
      title: 'Helmholtz\u2019s equations; wavenumber k',
      text: T`The wave equations (7-65) and (7-63) for $V$ and $\mathbf{A}$ become the **nonhomogeneous Helmholtz's equations** (7-95), (7-96), with the **wavenumber** $k=\omega\sqrt{\mu\epsilon}=\omega/u$ (7-97). The phase angle on the dials drops by $k$ per metre, i.e. by $2\pi$ over one wavelength $\lambda$. The Lorentz condition becomes $\nabla\cdot\mathbf{A}+j\omega\mu\epsilon V=0$ (7-98).`,
      math: T`\nabla^2V+k^2V=-\frac{\rho}{\epsilon},\qquad\nabla^2\mathbf{A}+k^2\mathbf{A}=-\mu\mathbf{J},\qquad k=\omega\sqrt{\mu\epsilon}=\frac{\omega}{u}`,
      add: ['lam'],
    },
    {
      title: 'Phasor retarded potentials',
      text: T`The phasor solutions follow from (7-77) and (7-78): the retardation $t-R/u$ becomes the factor $e^{-jkR}$, a phase lag $kR$ growing with distance, while the amplitude falls as $1/R$.`,
      math: T`V(R)=\frac{1}{4\pi\epsilon}\int_{V'}\frac{\rho e^{-jkR}}{R}\thinspace dv'\ (\mathrm{V}),\qquad\mathbf{A}(R)=\frac{\mu}{4\pi}\int_{V'}\frac{\mathbf{J}e^{-jkR}}{R}\thinspace dv'\ (\mathrm{Wb/m})`,
      show: ['ret'],
    },
    {
      title: 'Quasi-static limit: kR ≪ 1',
      text: T`With the Taylor series (7-101) and $k=2\pi/\lambda$ (7-102): if $kR=2\pi R/\lambda\ll1$ (7-103), i.e. $R$ is very small compared with $\lambda$, $e^{-jkR}\cong1$ and (7-99), (7-100) reduce to the static expressions (7-58), (7-59) — the quasi-static fields. Lower $f$: the green region ($kR<1$) grows and the dials inside it turn almost in phase.`,
      math: T`e^{-jkR}=1-jkR+\frac{k^2R^2}{2}+\cdots,\qquad kR=2\pi\frac{R}{\lambda}\ll1\ \Rightarrow\ e^{-jkR}\cong1`,
      add: ['qs'],
    },
    {
      title: 'Procedure for time-harmonic sources',
      text: T`- **1.** Find the phasors $V(R)$ and $\mathbf{A}(R)$ from (7-99) and (7-100).
- **2.** Find the phasors $\mathbf{E}(R)=-\nabla V-j\omega\mathbf{A}$ and $\mathbf{B}(R)=\nabla\times\mathbf{A}$.
- **3.** Find the instantaneous $\mathbf{E}(R,t)=\mathcal{R}e[\mathbf{E}(R)e^{j\omega t}]$ and $\mathbf{B}(R,t)=\mathcal{R}e[\mathbf{B}(R)e^{j\omega t}]$ for a cosine reference.

Alternatively (footnote): (1′) find $\mathbf{A}(R)$ from (7-100); (2′) $\mathbf{H}(R)=\frac{1}{\mu}\nabla\times\mathbf{A}$ and $\mathbf{E}(R)=\frac{1}{j\omega\epsilon}(\nabla\times\mathbf{H}-\mathbf{J})$ from (7-94b). The difficulty lies in the integrations of step 1.`,
      show: ['ret'],
    },
  ],

  results(p) {
    const u = 3e8 / Math.sqrt(p.er);
    const lam = u / (p.f * 1e6);
    const kk = TAU / lam;
    return [
      { label: '\\lambda=u/f', value: `${fmt(lam)}\\ \\mathrm{m}` },
      { label: 'k=\\omega\\sqrt{\\mu\\epsilon}', value: `${fmt(kk)}\\ \\mathrm{rad/m}` },
      { label: 'kR\\ \\text{at}\\ R=1\\ \\mathrm{m}', value: fmt(kk) },
      { label: 'e^{-jkR}\\ \\text{at}\\ R=1\\ \\mathrm{m}', value: `1\\angle${fmt(-((kk * 180) / Math.PI) % 360)}^\\circ` },
    ];
  },
};
