// Lecture 7-7.3 — Source-free fields in simple media; conducting media, complex permittivity, loss tangent.
import { T, PH, TAU, PERIOD, tickWhile, dynArrow, complexPlane, arcXZ, COLORS, V } from './_w-helpers.js';
import { fmt, fmtSI, EPS0 } from '../../engine/math.js';

const AX = -2.4;            // centre of the source-free region (steps 1–3)
const BX = 1.5;             // centre of the lossy slab (steps 4–9)
const CX = 4.6;             // centre of the phasor diagrams
const JD = '#9c36b5';       // displacement current colour

function medium(p) {
  const f = 10 ** p.lf, sigma = 10 ** p.ls, eps = p.er * EPS0, w = TAU * f;
  const we = w * eps;
  return { f, sigma, eps, w, we, tan: sigma / we, delta: Math.atan2(sigma, we) };
}

export default {
  section: '7-7.3',
  title: 'Source-Free Fields in Simple Media',
  statement: T`In a simple, **nonconducting, source-free** medium ($\rho=0$, $\mathbf{J}=0$, $\sigma=0$) the time-harmonic Maxwell's equations combine into the **homogeneous vector Helmholtz's equations** for $\mathbf{E}$ and $\mathbf{H}$.

If the medium is **conducting** ($\sigma\neq0$), a current $\mathbf{J}=\sigma\mathbf{E}$ flows; all previous equations still apply if $\epsilon$ is replaced by the **complex permittivity** $\epsilon_c=\epsilon'-j\epsilon''$. The ratio $\epsilon''/\epsilon'$ is the **loss tangent**: a medium is a good conductor if $\sigma\gg\omega\epsilon$, a good insulator if $\omega\epsilon\gg\sigma$.

The sliders set the medium and the frequency (defaults: moist ground, $\epsilon_r=10$, $\sigma=10^{-2}$ S/m, at about 18 MHz, where $\sigma\approx\omega\epsilon$).`,
  keyEquations: [
    { tex: T`\begin{aligned}\nabla\times\mathbf{E}&=-j\omega\mu\mathbf{H},&\nabla\times\mathbf{H}&=j\omega\epsilon\mathbf{E},\\\nabla\cdot\mathbf{E}&=0,&\nabla\cdot\mathbf{H}&=0\end{aligned}`, note: 'Eqs. (7-104a, b, c, d), simple, nonconducting, source-free medium' },
    { tex: T`\nabla^2\mathbf{E}+k^2\mathbf{E}=0`, note: 'Eq. (7-105)' },
    { tex: T`\nabla^2\mathbf{H}+k^2\mathbf{H}=0`, note: 'Eq. (7-106), homogeneous vector Helmholtz’s equations' },
    { tex: T`\nabla\times\mathbf{H}=(\sigma+j\omega\epsilon)\mathbf{E}=j\omega\Big(\epsilon+\frac{\sigma}{j\omega}\Big)\mathbf{E}=j\omega\epsilon_c\mathbf{E}`, note: 'Eq. (7-109), conducting medium' },
    { tex: T`\epsilon_c=\epsilon-j\frac{\sigma}{\omega}\quad(\mathrm{F/m})`, note: 'Eq. (7-110), complex permittivity' },
    { tex: T`\epsilon_c=\epsilon'-j\epsilon''\quad(\mathrm{F/m})`, note: T`Eq. (7-111), damping and ohmic losses in $\epsilon''$` },
    { tex: T`\sigma=\omega\epsilon''\quad(\mathrm{S/m})`, note: 'Eq. (7-112), equivalent conductivity' },
    { tex: T`\mu=\mu'-j\mu''`, note: 'Eq. (7-113), complex permeability' },
    { tex: T`k_c=\omega\sqrt{\mu\epsilon_c}=\omega\sqrt{\mu(\epsilon'-j\epsilon'')}`, note: 'Eq. (7-114), complex wavenumber' },
    { tex: T`\tan\delta_c=\frac{\epsilon''}{\epsilon'}\cong\frac{\sigma}{\omega\epsilon}`, note: 'Eq. (7-115), loss tangent; $\\delta_c$: loss angle' },
  ],
  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 80, step: 0.5, value: 10 },
    { id: 'ls', label: '\\sigma', min: -6, max: 2, step: 0.05, value: -2, unit: '\\mathrm{S/m}', format: (v) => fmt(10 ** v, 2), hint: 'log scale' },
    { id: 'lf', label: 'f', min: 0, max: 11, step: 0.05, value: 7.25, format: (v) => fmtSI(10 ** v, 'Hz', 2), hint: 'log scale, 1 Hz … 100 GHz' },
  ],
  camera: { position: [AX + 0.6, -5.6, 2.2], target: [AX, 0, 0] },

  build(k, p) {
    const m = medium(p);

    // ── A: source-free region with a field pair, and its dual ──
    const box = (x0, x1, col, op) => k.box([x0, -0.85, -0.95], [x1, 0.85, 0.95], { color: col, opacity: op, depthWrite: false });
    const eA = dynArrow(k, COLORS.E, { label: T`\mathbf{E}`, shaft: 0.04, head: 0.18 });
    const hA = dynArrow(k, COLORS.H, { label: T`\mathbf{H}`, shaft: 0.04, head: 0.18 });
    const P0 = V(AX - 0.75, 0, 0), P1 = V(AX + 0.75, 0, 0);
    const region = k.group(box(AX - 1.7, AX + 1.7, COLORS.dielectric, 0.08), eA.obj, hA.obj,
      k.sphere(P0, 0.05, { color: '#333' }),
      k.label([AX - 1.7, -0.85, 0.95], T`\rho=0,\ \mathbf{J}=0,\ \sigma=0;\ \ \epsilon,\ \mu`, { color: '#087f5b', offset: [96, 14] }),
    );
    const eD = dynArrow(k, COLORS.E, { label: T`\mathbf{E}'=\eta\mathbf{H}`, shaft: 0.04, head: 0.18, labelOffset: [26, 0] });
    const hD = dynArrow(k, COLORS.H, { label: T`\mathbf{H}'=-\mathbf{E}/\eta`, shaft: 0.04, head: 0.18, labelOffset: [40, 0] });
    const dual = k.group(eD.obj, hD.obj, k.sphere(P1, 0.05, { color: '#333' }),
      k.label(P1.clone().add(V(0, 0, -0.95)), T`\text{dual pair}`, { color: '#555', offset: [0, -14] }),
      k.label(P0.clone().add(V(0, 0, -0.95)), T`\text{original}`, { color: '#555', offset: [0, -14] }),
    );

    // ── B: lossy medium between two plates ──
    const W = 1.1, Dp = 0.65, Hh = 0.55;
    const slab = k.group(
      k.box([BX - W, -Dp, Hh], [BX + W, Dp, Hh + 0.08], { color: COLORS.conductor, metal: true }),
      k.box([BX - W, -Dp, -Hh - 0.08], [BX + W, Dp, -Hh], { color: COLORS.conductor, metal: true }),
      k.box([BX - W, -Dp, -Hh], [BX + W, Dp, Hh], { color: '#c5a880', opacity: 0.3, depthWrite: false }),
      k.label([BX - W, -Dp, 0], T`\epsilon,\ \sigma`, { color: '#7a5c2e', offset: [-26, 0] }),
    );
    const eS = [-0.7, 0].map(() => dynArrow(k, COLORS.E, { shaft: 0.035, head: 0.15 }));
    const jc = dynArrow(k, COLORS.J, { shaft: 0.045, head: 0.17 });
    const jd = dynArrow(k, JD, { shaft: 0.045, head: 0.17 });
    const xE = [BX - 0.75, BX - 0.25], xC = BX + 0.3, xD = BX + 0.8;
    slab.add(...eS.map((a) => a.obj), jc.obj, jd.obj,
      k.label([xE[0] + 0.25, -Dp, Hh + 0.08], T`\mathbf{E}`, { color: COLORS.E, offset: [0, 16] }),
      k.label([xC, -Dp, Hh + 0.08], T`\sigma\mathbf{E}`, { color: '#b07400', offset: [0, 16] }),
      k.label([xD, -Dp, Hh + 0.08], T`\partial\mathbf{D}/\partial t`, { color: JD, offset: [6, 16] }),
    );

    // ── C: phasor diagrams (Re right, Im up) ──
    const C = V(CX, 0, 0);
    const Jt = Math.hypot(m.sigma, m.we);
    const L = 1.25, jcL = (L * m.sigma) / Jt, jdL = (L * m.we) / Jt;
    const jdiag = k.group(complexPlane(k, { center: C, ext: 1.45 }),
      k.arrow(C.clone().add(V(0, 0.01, 0)), [0.7, 0, 0], { color: COLORS.E, head: 0.14, shaft: 0.03, label: T`\mathbf{E}`, labelOffset: [0, -14] }),
      jcL > 0.02 ? k.arrow(C.clone().add(V(0, -0.01, 0)), [jcL, 0, 0], { color: COLORS.J, head: Math.min(0.15, jcL * 0.5), shaft: 0.035, label: T`\sigma\mathbf{E}`, labelOffset: [0, 16] }) : k.group(),
      jdL > 0.02 ? k.arrow(C, [0, 0, jdL], { color: JD, head: Math.min(0.15, jdL * 0.5), shaft: 0.035, label: T`j\omega\epsilon\mathbf{E}`, labelOffset: [-34, 0] }) : k.group(),
      k.arrow(C, [jcL, 0, jdL], { color: '#212529', head: 0.15, shaft: 0.03, label: T`(\sigma+j\omega\epsilon)\mathbf{E}`, labelOffset: [40, 10] }),
      k.line([C.clone().add(V(jcL, 0, 0)), C.clone().add(V(jcL, 0, jdL))], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([C.clone().add(V(0, 0, jdL)), C.clone().add(V(jcL, 0, jdL))], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
    );
    const dl = m.delta; // angle between the total current and jωεE
    const angle = k.group(
      arcXZ(k, C, 0.5, Math.PI / 2 - dl, Math.PI / 2, '#212529', 2.2),
      k.label(C.clone().add(V(0.68 * Math.cos(Math.PI / 2 - dl / 2), 0, 0.68 * Math.sin(Math.PI / 2 - dl / 2))), T`\delta_c`, { color: '#212529', bg: 'none' }),
    );
    // ε_c = ε' − jε'' (normalised)
    const ec = Math.hypot(m.eps, m.sigma / m.w), e1 = (L * m.eps) / ec, e2 = (L * m.sigma / m.w) / ec;
    const epsC = k.group(complexPlane(k, { center: C, ext: 1.45 }),
      e1 > 0.02 ? k.arrow(C.clone().add(V(0, 0.01, 0)), [e1, 0, 0], { color: '#2f9e44', head: Math.min(0.15, e1 * 0.5), shaft: 0.035, label: T`\epsilon'`, labelOffset: [0, 14] }) : k.group(),
      e2 > 0.02 ? k.arrow(C.clone().add(V(0, 0.01, 0)), [0, 0, -e2], { color: COLORS.P, head: Math.min(0.15, e2 * 0.5), shaft: 0.035, label: T`-j\epsilon''`, labelOffset: [-26, 0] }) : k.group(),
      k.arrow(C, [e1, 0, -e2], { color: '#212529', head: 0.15, shaft: 0.03, label: T`\epsilon_c`, labelOffset: [16, -8] }),
      arcXZ(k, C, 0.45, -Math.atan2(e2, e1), 0, '#212529', 2),
      k.label(C.clone().add(V(0.62 * Math.cos(-Math.atan2(e2, e1) / 2), 0, 0.62 * Math.sin(-Math.atan2(e2, e1) / 2))), T`\delta_c`, { color: '#212529', bg: 'none' }),
    );

    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const wt = (TAU * t) / PERIOD;
      const c = Math.cos(wt), s = Math.sin(wt);
      if (region.visible) {
        eA.set(P0, [0, 0, 0.8 * c]);
        hA.set(P0, [0.62 * c, 0, 0]);
      }
      if (dual.visible) {
        eD.set(P1, [0.62 * c, 0, 0]);
        hD.set(P1, [0, 0, -0.8 * c]);
      }
      if (slab.visible) {
        for (let i = 0; i < 2; i++) eS[i].set([xE[i], 0, -0.4 * c], [0, 0, 0.8 * c]);
        jc.set([xC, -0.2, -0.4 * (jcL / L) * c], [0, 0, 0.8 * (jcL / L) * c]);
        jd.set([xD, -0.2, 0.4 * (jdL / L) * s], [0, 0, -0.8 * (jdL / L) * s]);
      }
    });

    return { _clock: clock, region, dual, slab, jdiag, angle, epsC };
  },

  steps: [
    {
      title: 'Source-free, nonconducting medium',
      text: T`In a simple, nonconducting, source-free medium ($\rho=0$, $\mathbf{J}=0$, $\sigma=0$) the time-harmonic Maxwell's equations (7-94a, b, c, d) become (7-104a, b, c, d).`,
      math: T`\begin{aligned}\nabla\times\mathbf{E}&=-j\omega\mu\mathbf{H},&\nabla\times\mathbf{H}&=j\omega\epsilon\mathbf{E},\\\nabla\cdot\mathbf{E}&=0,&\nabla\cdot\mathbf{H}&=0\end{aligned}`,
      show: ['region'],
    },
    {
      title: 'Homogeneous vector Helmholtz\u2019s equations',
      text: T`Combining them (or putting $\partial^2/\partial t^2\to-\omega^2$ in (7-81) and (7-82)) gives second-order equations in $\mathbf{E}$ and $\mathbf{H}$ alone, with $k=\omega\sqrt{\mu\epsilon}$. Their solutions with various boundary conditions are the main concern of Chapters 8 and 10.`,
      math: T`\nabla^2\mathbf{E}+k^2\mathbf{E}=0,\qquad\nabla^2\mathbf{H}+k^2\mathbf{H}=0`,
    },
    {
      title: 'Duality',
      text: T`If $(\mathbf{E},\mathbf{H})$ solve the source-free equations, so do $\mathbf{E}'=\eta\mathbf{H}$, $\mathbf{H}'=-\mathbf{E}/\eta$, with the **intrinsic impedance** $\eta=\sqrt{\mu/\epsilon}$ (Example 7-7). The source-free equations are invariant under this linear transformation: the **principle of duality**. (Arrows drawn with $\eta$ normalized to 1.)`,
      math: T`\mathbf{E}'=\eta\mathbf{H},\qquad\mathbf{H}'=-\frac{\mathbf{E}}{\eta},\qquad\eta=\sqrt{\mu/\epsilon}`,
      add: ['dual'],
      view: { position: [AX + 0.8, -5.8, 2.6], target: [AX, 0, 0] },
      examples: ['7-7'],
    },
    {
      title: 'Conducting medium: complex permittivity',
      text: T`If $\sigma\neq0$, a conduction current $\mathbf{J}=\sigma\mathbf{E}$ flows (amber, in phase with $\mathbf{E}$) besides the displacement current $j\omega\epsilon\mathbf{E}$ (violet, $90^\circ$ ahead). Eq. (7-104b) becomes (7-109); the other three equations are unchanged, so every result for nonconducting media applies if $\epsilon$ is replaced by the **complex permittivity** $\epsilon_c$ (7-110).`,
      math: T`\nabla\times\mathbf{H}=(\sigma+j\omega\epsilon)\mathbf{E}=j\omega\Big(\epsilon+\frac{\sigma}{j\omega}\Big)\mathbf{E}=j\omega\epsilon_c\mathbf{E},\qquad\epsilon_c=\epsilon-j\frac{\sigma}{\omega}`,
      show: ['slab', 'jdiag'],
      view: { position: [3.25, -9.8, 1.8], target: [3.25, 0, 0] },
    },
    {
      title: 'Damping and ohmic losses: \u03b5\u2033',
      text: T`A time-varying field displaces bound charges; at high frequencies their inertia keeps the polarization from following in phase, and a frictional damping causes power loss (Section 3-7). This out-of-phase polarization, and the ohmic loss of free charge carriers (electrons, holes, ions), are both put into the imaginary part of $\epsilon_c$ (7-111), or into an equivalent conductivity (7-112). In low-loss media the real part is usually written $\epsilon$ without a prime.`,
      math: T`\epsilon_c=\epsilon'-j\epsilon''\quad(\mathrm{F/m}),\qquad\sigma=\omega\epsilon''\quad(\mathrm{S/m})`,
      show: ['slab', 'epsC'],
    },
    {
      title: 'Complex permeability and wavenumber',
      text: T`Out-of-phase magnetization gives a complex permeability at high frequencies (7-113); for ferromagnetic materials $\mu'$ is many orders of magnitude larger than $\mu''$, which is normally neglected. In a lossy dielectric the real wavenumber $k$ of Helmholtz's equations becomes the complex wavenumber $k_c$ (7-114).`,
      math: T`\mu=\mu'-j\mu'',\qquad k_c=\omega\sqrt{\mu\epsilon_c}=\omega\sqrt{\mu(\epsilon'-j\epsilon'')}`,
      show: ['slab', 'epsC'],
    },
    {
      title: 'Loss tangent and loss angle',
      text: T`The ratio $\epsilon''/\epsilon'$ measures the power loss in the medium: the **loss tangent**. In the current diagram it is the ratio of conduction to displacement current; $\delta_c$ is the **loss angle**.`,
      math: T`\tan\delta_c=\frac{\epsilon''}{\epsilon'}\cong\frac{\sigma}{\omega\epsilon}`,
      show: ['slab', 'jdiag', 'angle'],
    },
    {
      title: 'Good conductor or good insulator?',
      text: T`A medium is a **good conductor** if $\sigma\gg\omega\epsilon$ and a **good insulator** if $\omega\epsilon\gg\sigma$, so the same material may conduct well at low frequencies and act as a lossy dielectric at very high frequencies. Moist ground ($\epsilon_r\approx10$, $\sigma\approx10^{-2}$ S/m): $\sigma/\omega\epsilon=1.8\times10^4$ at 1 kHz (a relatively good conductor) but $1.8\times10^{-3}$ at 10 GHz (more like an insulator). Drag $f$ (1 kHz: $\log f=3$; 10 GHz: $\log f=10$) and watch the currents. (The constant-$\sigma$ loss model is only a rough approximation.)`,
      math: T`\sigma\gg\omega\epsilon:\ \text{good conductor};\qquad\omega\epsilon\gg\sigma:\ \text{good insulator}`,
      show: ['slab', 'jdiag', 'angle'],
    },
    {
      title: 'Power dissipated in a lossy dielectric',
      text: T`The loss tangent gives the effective conductivity $\sigma=\omega\epsilon\tan\delta_c$, and the average power dissipated per unit volume is $\tfrac12\sigma E^2$ — Example 7-8, and the microwave oven.`,
      math: T`p=\tfrac12JE=\tfrac12\sigma E^2\quad(\mathrm{W/m^3})`,
      show: ['slab', 'jdiag', 'angle'],
      examples: ['7-8'],
    },
  ],

  results(p) {
    const m = medium(p);
    const cls = m.tan > 100 ? '\\text{good conductor}' : m.tan < 0.01 ? '\\text{good insulator}' : '\\text{lossy medium}';
    return [
      { label: '\\omega\\epsilon', value: `${fmt(m.we)}\\ \\mathrm{S/m}` },
      { label: '\\tan\\delta_c=\\sigma/\\omega\\epsilon', value: fmt(m.tan) },
      { label: '\\delta_c', value: `${fmt((m.delta * 180) / Math.PI)}^\\circ` },
      { label: '\\text{medium}', value: cls },
    ];
  },
};
