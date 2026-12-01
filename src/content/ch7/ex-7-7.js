// Example 7-7 (Cheng) — duality: (E', H') = (ηH, −E/η) also satisfy the source-free Maxwell's equations.
import { T, clockParams, phaseAt, tickWhile, dynArrow, COLORS, V } from './_w-helpers.js';
import { fmt, MU0, EPS0 } from '../../engine/math.js';

const P0 = V(-1.15, 0, 0), P1 = V(1.15, 0, 0);
const LE = 0.85, LH = 0.85; // drawn lengths (η normalised to 1)

export default {
  id: '7-7',
  section: '7-7.3',
  title: 'Duality of the source-free equations',
  source: 'book',
  statement: T`Show that if $(\mathbf{E},\mathbf{H})$ are solutions of the source-free Maxwell's equations in a simple medium characterized by $\epsilon$ and $\mu$, then so also are $(\mathbf{E}',\mathbf{H}')$, where
$$\mathbf{E}'=\eta\mathbf{H}\qquad(7\text{-}107a)$$
$$\mathbf{H}'=-\frac{\mathbf{E}}{\eta}.\qquad(7\text{-}107b)$$
In these equations $\eta=\sqrt{\mu/\epsilon}$ is called the **intrinsic impedance** of the medium.`,
  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 9, step: 0.1, value: 1 },
    { id: 'mr', label: '\\mu_r', min: 1, max: 9, step: 0.1, value: 1 },
    ...clockParams(0),
  ],
  camera: { position: [0.5, -6.9, 2.5], target: [0, 0, -0.05] },

  build(k, p) {
    const region = k.group(
      k.box([-2.4, -0.9, -1.1], [2.4, 0.9, 1.1], { color: COLORS.dielectric, opacity: 0.07, depthWrite: false }),
      k.label([-1.2, -0.9, 1.1], T`\rho=0,\ \mathbf{J}=0;\ \ \epsilon,\ \mu`, { color: '#087f5b', offset: [0, 14] }),
    );
    const eA = dynArrow(k, COLORS.E, { label: T`\mathbf{E}`, shaft: 0.045, head: 0.2 });
    const hA = dynArrow(k, COLORS.H, { label: T`\mathbf{H}`, shaft: 0.045, head: 0.2 });
    const orig = k.group(eA.obj, hA.obj, k.sphere(P0, 0.055, { color: '#333' }),
      k.label(P0.clone().add(V(0, 0, -1.08)), T`(\mathbf{E},\mathbf{H})`, { color: '#333' }));
    const eD = dynArrow(k, COLORS.E, { label: T`\mathbf{E}'=\eta\mathbf{H}`, shaft: 0.045, head: 0.2, labelOffset: [30, 0] });
    const hD = dynArrow(k, COLORS.H, { label: T`\mathbf{H}'=-\mathbf{E}/\eta`, shaft: 0.045, head: 0.2, labelOffset: [44, 0] });
    const dual = k.group(eD.obj, hD.obj, k.sphere(P1, 0.055, { color: '#333' }),
      k.label(P1.clone().add(V(0, 0, -1.08)), T`(\mathbf{E}',\mathbf{H}')`, { color: '#333' }));
    // ghost of the original pair at the dual point: the dual pair is the original turned by 90°
    const ghost = k.group(
      k.arrow(P1, [0, 0, LE], { color: COLORS.E, opacity: 0.25, head: 0.2, shaft: 0.03 }),
      k.arrow(P1, [LH, 0, 0], { color: COLORS.H, opacity: 0.25, head: 0.2, shaft: 0.03 }),
      k.line(k.curve((u) => [P1.x + 0.55 * Math.sin(u), 0, 0.55 * Math.cos(u)], 0, Math.PI / 2, 24), { color: '#555', width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line(k.curve((u) => [P1.x + 0.55 * Math.cos(u), 0, -0.55 * Math.sin(u)], 0, Math.PI / 2, 24), { color: '#555', width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label([P1.x + 0.6, 0, 0.55], T`90^\circ`, { color: '#555', bg: 'none' }),
    );
    const clock = k.group();
    tickWhile(k, clock, (dt, t) => {
      const c = Math.cos(phaseAt(t, p));
      eA.set(P0, [0, 0, LE * c]);
      hA.set(P0, [LH * c, 0, 0]);
      eD.set(P1, [LH * c, 0, 0]);
      hD.set(P1, [0, 0, -LE * c]);
    });
    return { _clock: clock, region, orig, dual, ghost };
  },

  steps: [
    {
      title: 'The original and the transformed fields',
      text: T`$(\mathbf{E},\mathbf{H})$ satisfy the source-free equations (7-104a, b, c, d). Form $\mathbf{E}'=\eta\mathbf{H}$ and $\mathbf{H}'=-\mathbf{E}/\eta$: the new pair is the old one turned through $90^\circ$ (lengths drawn with $\eta$ normalized to 1). Prove the statement by taking the curl and the divergence of $\mathbf{E}'$ and $\mathbf{H}'$.`,
      math: T`\begin{aligned}\nabla\times\mathbf{E}&=-j\omega\mu\mathbf{H},&\nabla\times\mathbf{H}&=j\omega\epsilon\mathbf{E},\\\nabla\cdot\mathbf{E}&=0,&\nabla\cdot\mathbf{H}&=0\end{aligned}`,
      show: ['region', 'orig', 'dual', 'ghost'],
    },
    {
      title: 'Curl of E′',
      text: T`Use (7-104b), then $\eta^2=\mu/\epsilon$, i.e. $\epsilon\eta^2=\mu$:`,
      math: T`\nabla\times\mathbf{E}'=\eta(\nabla\times\mathbf{H})=\eta(j\omega\epsilon\mathbf{E})=-j\omega\epsilon\eta^2\Big(-\frac{\mathbf{E}}{\eta}\Big)=-j\omega\mu\mathbf{H}'`,
      focus: ['dual'],
      keep: ['region'],
    },
    {
      title: 'Curl of H′',
      text: T`Use (7-104a), then $\mu/\eta^2=\epsilon$:`,
      math: T`\nabla\times\mathbf{H}'=-\frac{1}{\eta}(\nabla\times\mathbf{E})=-\frac{1}{\eta}(-j\omega\mu\mathbf{H})=j\omega\mu\frac{1}{\eta^2}(\eta\mathbf{H})=j\omega\epsilon\mathbf{E}'`,
      focus: ['dual'],
      keep: ['region'],
    },
    {
      title: 'Divergences',
      text: T`From (7-104d) and (7-104c):`,
      math: T`\nabla\cdot\mathbf{E}'=\eta(\nabla\cdot\mathbf{H})=0,\qquad\nabla\cdot\mathbf{H}'=-\frac{1}{\eta}(\nabla\cdot\mathbf{E})=0`,
      focus: ['dual'],
      keep: ['region'],
    },
    {
      title: 'Principle of duality',
      text: T`Eqs. (7-108a, b, c, d) are the source-free Maxwell's equations in $\mathbf{E}'$ and $\mathbf{H}'$ (Q.E.D.). The source-free equations in a simple medium are invariant under the linear transformation (7-107a, b): a statement of the **principle of duality**, a consequence of their symmetry (dual devices: Subsection 11-2.2).`,
      math: T`\begin{aligned}\nabla\times\mathbf{E}'&=-j\omega\mu\mathbf{H}',&\nabla\times\mathbf{H}'&=j\omega\epsilon\mathbf{E}',\\\nabla\cdot\mathbf{E}'&=0,&\nabla\cdot\mathbf{H}'&=0\end{aligned}`,
      show: ['region', 'orig', 'dual', 'ghost'],
    },
  ],

  results(p) {
    const eta = Math.sqrt((p.mr * MU0) / (p.er * EPS0));
    return [{ label: '\\eta=\\sqrt{\\mu/\\epsilon}', value: `${fmt(eta)}\\ \\Omega` }];
  },

  answer: T`$(\mathbf{E}',\mathbf{H}')=(\eta\mathbf{H},-\mathbf{E}/\eta)$ satisfy $\nabla\times\mathbf{E}'=-j\omega\mu\mathbf{H}'$, $\nabla\times\mathbf{H}'=j\omega\epsilon\mathbf{E}'$, $\nabla\cdot\mathbf{E}'=0$, $\nabla\cdot\mathbf{H}'=0$: the source-free Maxwell's equations are invariant under this transformation (principle of duality).`,
};
