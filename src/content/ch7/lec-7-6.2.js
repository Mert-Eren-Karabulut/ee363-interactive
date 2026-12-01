// Lecture 7-6.2 — Source-free wave equations.
import { T, clockParams, phaseAt, planeWave, tickWhile, COLORS, V } from './_w-helpers.js';
import { fmt } from '../../engine/math.js';

const BX = 2.7, BY = 1.15, BZ = 1.15;

/** Edges of a box as one closed polyline set. */
function boxEdges(k, a, b, o) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b;
  const P = (x, y, z) => V(x, y, z);
  return k.group(
    k.line([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y0, z0)], o),
    k.line([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), P(x0, y0, z1)], o),
    k.line([P(x0, y0, z0), P(x0, y0, z1)], o), k.line([P(x1, y0, z0), P(x1, y0, z1)], o),
    k.line([P(x1, y1, z0), P(x1, y1, z1)], o), k.line([P(x0, y1, z0), P(x0, y1, z1)], o),
  );
}

export default {
  section: '7-6.2',
  title: 'Source-Free Wave Equations',
  statement: T`In wave-propagation problems we are often interested not so much in how a wave is originated but in **how it propagates** through a source-free region, where $\rho=0$ and $\mathbf{J}=0$.

In a simple (linear, isotropic, homogeneous) nonconducting medium ($\sigma=0$) Maxwell's equations can be combined into a second-order equation in $\mathbf{E}$ or $\mathbf{H}$ alone: the **homogeneous vector wave equations**.

The scene shows one of their solutions, a wave crossing the region with speed $u=1/\sqrt{\mu\epsilon}$ (slowed down).`,
  keyEquations: [
    { tex: T`\begin{aligned}\nabla\times\mathbf{E}&=-\mu\frac{\partial\mathbf{H}}{\partial t},&\nabla\times\mathbf{H}&=\epsilon\frac{\partial\mathbf{E}}{\partial t},\\\nabla\cdot\mathbf{E}&=0,&\nabla\cdot\mathbf{H}&=0\end{aligned}`, note: 'Eqs. (7-79a, b, c, d), source-free, simple, nonconducting medium' },
    { tex: T`\nabla^2\mathbf{E}-\frac{1}{u^2}\frac{\partial^2\mathbf{E}}{\partial t^2}=0`, note: 'Eq. (7-81), $u=1/\\sqrt{\\mu\\epsilon}$' },
    { tex: T`\nabla^2\mathbf{H}-\frac{1}{u^2}\frac{\partial^2\mathbf{H}}{\partial t^2}=0`, note: 'Eq. (7-82); (7-81) and (7-82) are homogeneous vector wave equations' },
  ],
  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 6, step: 0.1, value: 1, hint: 'medium ($\\mu_r=1$): slower wave, shorter wavelength' },
    ...clockParams(0),
  ],
  camera: { position: [3.7, -8.6, 3.9], target: [0.5, 0, -0.1] },

  build(k, p) {
    const lam = 2.4 / Math.sqrt(p.er);
    const region = k.group(
      k.box([-BX, -BY, -BZ], [BX, BY, BZ], { color: COLORS.dielectric, opacity: 0.07, depthWrite: false }),
      boxEdges(k, [-BX, -BY, -BZ], [BX, BY, BZ], { color: '#0ca678', width: 1.6, opacity: 0.7 }),
      k.label([0.4, -BY, BZ], T`\rho=0,\ \mathbf{J}=0,\ \sigma=0;\ \ \epsilon,\ \mu`, { color: '#087f5b', offset: [0, 16] }),
    );
    const w = planeWave(k, { x0: -BX + 0.15, x1: BX - 0.15, n: 27, lam });
    const Elbl = k.label([-BX + 0.15, 0, 0.95], T`\mathbf{E}`, { color: COLORS.E, offset: [-14, 6] });
    const Hlbl = k.label([-BX + 0.15, -0.68, 0], T`\mathbf{H}`, { color: COLORS.H, offset: [-16, -4] });
    const E = k.group(w.E, Elbl);
    const H = k.group(w.H, Hlbl);
    const dir = k.group(
      k.line([V(-BX, 0, 0), V(BX + 0.5, 0, 0)], { color: '#555', width: 1.4, opacity: 0.6 }),
      k.arrow([BX + 0.1, 0, 0], [0.55, 0, 0], { color: '#333', head: 0.16, shaft: 0.02, label: T`u=\tfrac{1}{\sqrt{\mu\epsilon}}`, labelOffset: [30, 8] }),
    );
    const clock = k.group();
    tickWhile(k, clock, (dt, t) => w.update(phaseAt(t, p)));
    return { _clock: clock, region, E, H, dir };
  },

  steps: [
    {
      title: 'Maxwell\u2019s equations in a source-free region',
      text: T`In a source-free ($\rho=0$, $\mathbf{J}=0$), simple, nonconducting ($\sigma=0$) medium characterized by $\epsilon$ and $\mu$, Maxwell's equations (7-53a, b, c, d) reduce to four first-order equations in the two variables $\mathbf{E}$ and $\mathbf{H}$:`,
      math: T`\begin{aligned}\nabla\times\mathbf{E}&=-\mu\frac{\partial\mathbf{H}}{\partial t},&\nabla\times\mathbf{H}&=\epsilon\frac{\partial\mathbf{E}}{\partial t},\\\nabla\cdot\mathbf{E}&=0,&\nabla\cdot\mathbf{H}&=0.\end{aligned}`,
      show: ['region', 'E', 'H', 'dir'],
    },
    {
      title: 'Take the curl of the curl equation',
      text: T`To get one equation in $\mathbf{E}$ alone, take the curl of (7-79a) and use (7-79b):`,
      math: T`\nabla\times\nabla\times\mathbf{E}=-\mu\frac{\partial}{\partial t}(\nabla\times\mathbf{H})=-\mu\epsilon\frac{\partial^2\mathbf{E}}{\partial t^2}`,
    },
    {
      title: 'Wave equation for E',
      text: T`Now $\nabla\times\nabla\times\mathbf{E}=\nabla(\nabla\cdot\mathbf{E})-\nabla^2\mathbf{E}=-\nabla^2\mathbf{E}$ because of (7-79c). Hence (7-80), or, since $u=1/\sqrt{\mu\epsilon}$, (7-81):`,
      math: T`\nabla^2\mathbf{E}-\mu\epsilon\frac{\partial^2\mathbf{E}}{\partial t^2}=0\quad\Longleftrightarrow\quad\nabla^2\mathbf{E}-\frac{1}{u^2}\frac{\partial^2\mathbf{E}}{\partial t^2}=0`,
      focus: ['E'],
      keep: ['region', 'dir'],
    },
    {
      title: 'Wave equation for H',
      text: T`In an entirely similar way (curl of (7-79b), then (7-79a) and (7-79d)) we obtain an equation in $\mathbf{H}$:`,
      math: T`\nabla^2\mathbf{H}-\frac{1}{u^2}\frac{\partial^2\mathbf{H}}{\partial t^2}=0`,
      focus: ['H'],
      keep: ['region', 'dir'],
    },
    {
      title: 'Homogeneous vector wave equations',
      text: T`(7-81) and (7-82) are **homogeneous vector wave equations**. In Cartesian coordinates each splits into three one-dimensional, homogeneous, scalar wave equations: every component of $\mathbf{E}$ and $\mathbf{H}$ satisfies an equation exactly like (7-73), whose solutions represent waves. The scene shows one such solution, a field that varies only with $x$, moving with speed $u$; increase $\epsilon_r$ to slow it down. Wave behaviour is the subject of the next two chapters.`,
      math: T`\frac{\partial^2E_z}{\partial x^2}-\frac{1}{u^2}\frac{\partial^2E_z}{\partial t^2}=0\ \Rightarrow\ E_z=f(t-x/u)`,
    },
  ],

  results(p) {
    const u = 3e8 / Math.sqrt(p.er);
    return [
      { label: 'u=1/\\sqrt{\\mu\\epsilon}=c/\\sqrt{\\epsilon_r}', value: `${fmt(u)}\\ \\mathrm{m/s}` },
    ];
  },
};
