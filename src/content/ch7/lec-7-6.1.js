// Lecture 7-6.1 — Solution of wave equations for potentials: retarded potentials.
import { T, PH, arrowSet, dynLine, dynSegment, tickWhile, COLORS, V } from './_w-helpers.js';
import { fmt } from '../../engine/math.js';

const C0 = 0.3;        // m/ns
const SLOW = 3;        // ns of physics per second on screen
const RMAX = 3.6;      // m, extent of the drawn R axis
const T0 = 1.2;        // ns, the pulse of ρ peaks at t = T0
const SIG = 0.85;      // ns, width of the pulse
const NPT = 150;
const g = (t) => Math.exp(-(((t - T0) / SIG) ** 2));
const AU = 0.9;       // drawn height of U
const AV = 0.85;       // drawn V = AV·g/R
const VCLIP = 1.9;

const cycle = (u) => T0 + RMAX / u + 2.2; // ns per repetition

/** physical time t (ns) since the start of the current pulse */
function tNow(t, p, u) {
  if (p.run === false) return p.tn;
  return ((t * SLOW) % cycle(u));
}

export default {
  section: '7-6.1',
  title: 'Solution of Wave Equations for Potentials',
  statement: T`Solve the nonhomogeneous wave equation (7-65) for $V$ by first finding the potential of an **elemental point charge** $\rho(t)\thinspace \Delta v'$ at the origin, then summing over all charge elements.

The answer is the **retarded scalar potential**: the potential at distance $R$ at time $t$ depends on the charge density at the earlier time $t-R/u$. The same holds for the vector potential $\mathbf{A}$ and the current density $\mathbf{J}$.

The scene: a short burst of charge at the origin. Its effect travels outward as a spherical front with speed $u=1/\sqrt{\mu\epsilon}$ and reaches the point $P$ only after $R/u$ (slow motion: ${SLOW} ns per second).`,
  keyEquations: [
    { tex: T`\frac{1}{R^2}\frac{\partial}{\partial R}\Big(R^2\frac{\partial V}{\partial R}\Big)-\mu\epsilon\frac{\partial^2V}{\partial t^2}=0`, note: 'Eq. (7-71), point charge at the origin, except at the origin' },
    { tex: T`V(R,t)=\frac{1}{R}\thinspace U(R,t)`, note: 'Eq. (7-72)' },
    { tex: T`\frac{\partial^2U}{\partial R^2}-\mu\epsilon\frac{\partial^2U}{\partial t^2}=0`, note: 'Eq. (7-73), one-dimensional homogeneous wave equation' },
    { tex: T`U(R,t)=f(t-R\sqrt{\mu\epsilon})`, note: 'Eq. (7-74), a wave travelling in the $+R$ direction with velocity $u=1/\\sqrt{\\mu\\epsilon}$' },
    { tex: T`V(R,t)=\frac{1}{R}\thinspace f(t-R/u)`, note: 'Eq. (7-75)' },
    { tex: T`\Delta V(R)=\frac{\rho(t)\thinspace \Delta v'}{4\pi\epsilon R}`, note: 'Eq. (7-76), static point charge (from Eq. 3-47)' },
    { tex: T`V(R,t)=\frac{1}{4\pi\epsilon}\int_{V'}\frac{\rho(t-R/u)}{R}\thinspace dv'\quad(\mathrm{V})`, note: 'Eq. (7-77), retarded scalar potential' },
    { tex: T`\mathbf{A}(R,t)=\frac{\mu}{4\pi}\int_{V'}\frac{\mathbf{J}(t-R/u)}{R}\thinspace dv'\quad(\mathrm{Wb/m})`, note: 'Eq. (7-78), retarded vector potential' },
  ],
  params: [
    { id: 'R', label: 'R', min: 0.8, max: 3.4, step: 0.05, value: 2.4, unit: '\\text{m}', hint: 'distance of the point P' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 4, step: 0.1, value: 1, hint: 'medium ($\\mu_r=1$): sets $u$' },
    { id: 'run', type: 'toggle', label: 'Animate (slow motion)', value: true },
    { id: 'tn', label: 't', min: 0, max: 24, step: 0.1, value: 9, unit: '\\text{ns}', hint: 'instant shown when the animation is off' },
  ],
  camera: { position: [2.2, -6.0, 3.3], target: [1.6, 0, 0.45] },

  build(k, p) {
    const u = C0 / Math.sqrt(p.er); // m/ns
    const xs = Array.from({ length: NPT }, (_, i) => 0.2 + ((RMAX - 0.2) * i) / (NPT - 1));

    // R axis
    const raxis = k.group(
      k.line([V(-0.4, 0, 0), V(RMAX + 0.25, 0, 0)], { color: '#555', width: 2 }),
      k.arrow([RMAX + 0.15, 0, 0], [0.2, 0, 0], { color: '#555', head: 0.12, shaft: 0.012 }),
      k.label([RMAX + 0.45, 0, 0], 'R', { color: '#555', bg: 'none' }),
    );

    // source: ρ(t)Δv' at the origin
    const src = k.sphere([0, 0, 0], 0.1, { color: COLORS.pos, emissive: COLORS.pos });
    const source = k.group(src, k.label([0, 0, 0], T`\rho(t)\thinspace \Delta v'`, { color: COLORS.pos, offset: [-34, 26] }));

    // spherical front
    const shell = k.sphere([0, 0, 0], 1, { color: PH.front, opacity: 0.12, segments: 48, depthWrite: false });
    const ring = k.group(
      k.line(k.circle([0, 0, 0], 1, [0, 0, 1], 120), { color: PH.front, width: 2.2, opacity: 0.8 }),
      k.line(k.circle([0, 0, 0], 1, [0, 1, 0], 120), { color: PH.front, width: 1.6, opacity: 0.5 }),
    );
    const front = k.group(shell, ring);

    // U(R,t) and V(R,t) along the R axis
    const Uc = dynLine(k, NPT, { color: '#2b8a3e', width: 3.5 });
    const Vc = dynLine(k, NPT, { color: PH.front, width: 4 });
    const U = k.group(Uc.obj, k.label([0.6, 0, AU + 0.35], T`U(R,t)=f(t-R/u)`, { color: '#2b8a3e' }));
    const Vl = k.group(Vc.obj, k.label([1.0, 0, 2.05], T`V(R,t)=\tfrac{1}{R}\thinspace f(t-R/u)`, { color: PH.front }));

    // the point P and its delay
    const pDot = k.sphere([p.R, 0, 0], 0.07, { color: '#222' });
    const glow = k.sphere([p.R, 0, 0], 0.16, { color: PH.front, opacity: 0.45, depthWrite: false });
    const pv = dynSegment(k, { color: PH.front, radius: 0.012, opacity: 0.9 });
    const P = k.group(pDot, glow, pv.obj,
      k.label([p.R, 0, 0], 'P', { color: '#222', offset: [14, -14] }),
      k.dimension([0, 0, -0.32], [p.R, 0, -0.32], '', { color: '#555' }),
      k.label([p.R / 2, 0, -0.32], T`R\ \to\ \text{delay}\ R/u`, { color: '#555', offset: [0, -16] }),
    );

    // current element J(t)Δv' for A
    const jA = arrowSet(k, 1, { color: COLORS.J, shaft: 0.035, head: 0.13 });
    const Jsrc = k.group(jA.obj, k.label([0, 0, 0.62], T`\mathbf{J}(t)\thinspace \Delta v'`, { color: COLORS.J, offset: [40, 10] }));

    const all = k.group(raxis);
    tickWhile(k, all, (dt, t) => {
      const tn = tNow(t, p, u);
      const gs = g(tn);
      src.scale.setScalar(0.6 + 1.6 * gs);
      jA.set(0, [0, 0, -0.01], [0, 0, 0.12 + 0.5 * gs]); jA.commit();
      const r = u * (tn - T0);
      const on = r > 0.04 && r < RMAX + 0.3;
      shell.visible = ring.visible = on;
      if (on) { shell.scale.setScalar(r); ring.scale.setScalar(r); }
      Uc.set((i) => [xs[i], 0, AU * g(tn - xs[i] / u)]);
      Vc.set((i) => [xs[i], 0, Math.min(VCLIP, (AV * g(tn - xs[i] / u)) / xs[i])]);
      const vp = Math.min(VCLIP, (AV * g(tn - p.R / u)) / p.R);
      pv.set([p.R, 0, 0], [p.R, 0, vp]);
      glow.scale.setScalar(0.3 + 4 * vp);
    });

    return { _clock: all, source, front, U, V: Vl, P, Jsrc };
  },

  steps: [
    {
      title: 'An elemental point charge',
      text: T`Take an elemental point charge $\rho(t)\thinspace \Delta v'$ at the origin and sum the effects of all charge elements later. Because of spherical symmetry, $V$ depends only on $R$ and $t$ (not on $\theta$ or $\phi$). Except at the origin, $V$ satisfies the homogeneous equation:`,
      math: T`\frac{1}{R^2}\frac{\partial}{\partial R}\Big(R^2\frac{\partial V}{\partial R}\Big)-\mu\epsilon\frac{\partial^2V}{\partial t^2}=0`,
      show: ['source', 'front'],
    },
    {
      title: 'A new variable U = RV',
      text: T`With $V(R,t)=\frac{1}{R}U(R,t)$ (7-72), Eq. (7-71) becomes a one-dimensional homogeneous wave equation (7-73). Any twice-differentiable function of $(t-R\sqrt{\mu\epsilon})$ or of $(t+R\sqrt{\mu\epsilon})$ solves it (Problem P.7-20).`,
      math: T`V(R,t)=\frac{1}{R}\thinspace U(R,t)\ \Longrightarrow\ \frac{\partial^2U}{\partial R^2}-\mu\epsilon\frac{\partial^2U}{\partial t^2}=0`,
      add: ['U'],
    },
    {
      title: 'A wave travelling outward',
      text: T`Keep the physically useful solution $U=f(t-R\sqrt{\mu\epsilon})$ (7-74). At $R+\Delta R$ and the later time $t+\Delta t$ the function is unchanged if $\Delta t=\Delta R\sqrt{\mu\epsilon}=\Delta R/u$: the green pulse keeps its shape and moves in the $+R$ direction with the **velocity of propagation** $u=1/\sqrt{\mu\epsilon}$, a characteristic of the medium.`,
      math: T`U(R+\Delta R,t+\Delta t)=f\big[t+\Delta t-(R+\Delta R)\sqrt{\mu\epsilon}\big]=f(t-R\sqrt{\mu\epsilon})`,
    },
    {
      title: 'The potential V = f/R',
      text: T`From (7-72) the potential itself is $f(t-R/u)$ divided by $R$ (7-75): the same delayed pulse, weaker farther from the source.`,
      math: T`V(R,t)=\frac{1}{R}\thinspace f(t-R/u)`,
      add: ['V'],
      dim: ['U'],
    },
    {
      title: 'Identify f from the static charge',
      text: T`For a static point charge $\rho(t)\thinspace \Delta v'$ at the origin, Eq. (3-47) gives (7-76). Comparing (7-75) and (7-76) identifies the function $f$:`,
      math: T`\Delta V(R)=\frac{\rho(t)\thinspace \Delta v'}{4\pi\epsilon R}\ \Longrightarrow\ \Delta f(t-R/u)=\frac{\rho(t-R/u)\thinspace \Delta v'}{4\pi\epsilon}`,
      show: ['source', 'front', 'V'],
    },
    {
      title: 'Retarded scalar potential',
      text: T`Summing over a charge distribution in $V'$ gives (7-77). $V$ at distance $R$ at time $t$ depends on $\rho$ at the **earlier time** $(t-R/u)$: it takes $R/u$ for the effect of $\rho$ to be felt at $P$. A function of $(t+R/u)$ is not physically useful: the effect would be felt at $P$ before it occurs at the source.`,
      math: T`V(R,t)=\frac{1}{4\pi\epsilon}\int_{V'}\frac{\rho(t-R/u)}{R}\thinspace dv'\quad(\mathrm{V})`,
      add: ['P'],
    },
    {
      title: 'Retarded vector potential',
      text: T`The vector equation (7-63) splits into three scalar equations, each like (7-65) for $V$, so $\mathbf{A}$ follows in exactly the same way, from the current density at the earlier time $(t-R/u)$:`,
      math: T`\mathbf{A}(R,t)=\frac{\mu}{4\pi}\int_{V'}\frac{\mathbf{J}(t-R/u)}{R}\thinspace dv'\quad(\mathrm{Wb/m})`,
      show: ['Jsrc', 'front', 'P'],
    },
    {
      title: 'Retarded fields; quasi-static limit',
      text: T`$\mathbf{E}$ and $\mathbf{B}$ obtained from $\mathbf{A}$ and $V$ by differentiation are also functions of $(t-R/u)$, retarded in time: electromagnetic waves need time to travel. The **quasi-static approximation** ignores this retardation and assumes instant response — implicit in circuit problems.`,
      math: T`\mathbf{E},\ \mathbf{B}\ \text{at}\ (R,t)\ \longleftarrow\ \rho,\ \mathbf{J}\ \text{at}\ (t-R/u)`,
      show: ['source', 'Jsrc', 'front', 'V', 'P'],
    },
  ],

  results(p) {
    const u = 3e8 / Math.sqrt(p.er);
    return [
      { label: 'u=1/\\sqrt{\\mu\\epsilon}', value: `${fmt(u)}\\ \\mathrm{m/s}` },
      { label: 'R/u\\ \\text{(delay at P)}', value: `${fmt((p.R / u) * 1e9)}\\ \\mathrm{ns}` },
    ];
  },
};
