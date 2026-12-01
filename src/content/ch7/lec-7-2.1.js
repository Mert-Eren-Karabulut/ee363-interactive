// Lecture 7-2.1 — A stationary circuit in a time-varying magnetic field: emf, flux, Faraday's law, Lenz's law.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { TAU, phaseAt, clockParams, cone, dynArrow, varFlow, ring, circulation, timePlot, COPPER } from './_f-helpers.js';

const RB = 1.1;          // loop radius (scene)
const BIND = '#4dabf7';  // field of the induced current

export default {
  section: '7-2.1',
  title: 'A Stationary Circuit in a Time-Varying Magnetic Field',
  statement: `A closed circuit with contour $C$ and surface $S$ does not move, but the magnetic field through it changes with time. Here $\\mathbf{B}=\\mathbf{a}_zB_0\\sin\\omega t$ is uniform over the loop (animation slowed down; switch it off to freeze an instant $\\omega t$).

The direction around $C$ ($d\\boldsymbol{\\ell}$) and the direction of $d\\mathbf{s}$ are related by the **right-hand rule**: counter-clockwise seen from above $\\leftrightarrow$ $d\\mathbf{s}$ along $+\\mathbf{a}_z$.`,
  keyEquations: [
    { tex: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}', note: 'Eq. (7-3), stationary circuit' },
    { tex: '\\mathcal{V}=\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})', note: 'Eq. (7-4), emf induced in circuit with contour $C$' },
    { tex: '\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}\\quad(\\mathrm{Wb})', note: 'Eq. (7-5), magnetic flux crossing surface $S$' },
    { tex: '\\mathcal{V}=-\\frac{d\\Phi}{dt}\\quad(\\mathrm{V})', note: "Eq. (7-6), Faraday's law of electromagnetic induction; the minus sign is Lenz's law" },
  ],
  params: [...clockParams(30)],
  camera: { position: [3.5, -4.9, 3.25], target: [0, 0, 0.55] },

  build(k, p) {
    // applied B(t)
    const Bpos = [V(0.35, 0.2, 0), V(-0.5, 0.35, 0), V(0.1, -0.55, 0), V(-0.35, -0.3, 0), V(0.6, -0.15, 0), V(-0.05, 0.7, 0), V(-0.75, -0.05, 0)];
    const Barrows = Bpos.map(() => dynArrow(k, COLORS.B, { shaft: 0.028, head: 0.18 }));
    const Blabel = k.label([0, 0, 0], '\\mathbf{B}(t)', { color: COLORS.B, offset: [22, 0] });
    const Bfield = k.group(...Barrows.map((a) => a.obj), Blabel);

    // the stationary loop
    const pts = ring(RB, 0, 120);
    const loop = k.group(
      k.tube(pts, { radius: 0.035, color: COPPER, closed: true }),
      k.label([RB * Math.cos(3.7), RB * Math.sin(3.7), 0], 'C', { color: '#8a4b12', offset: [-20, 0] }),
    );

    // contour direction and E along it
    const Ec = circulation(k, RB + 0.12, 0, { n: 6, color: COLORS.E, circle: false, phase: 0.3 });
    const contour = k.group(
      k.line(ring(RB - 0.12, 0.0, 120), { color: COLORS.amp, width: 3.5, dashed: true, dash: 0.1, gap: 0.06 }),
      ...[1.3, 4.45].map((t) => k.arrow(V((RB - 0.12) * Math.cos(t), (RB - 0.12) * Math.sin(t), 0), V(-Math.sin(t), Math.cos(t), 0).multiplyScalar(0.4), { color: COLORS.diff, head: 0.13, shaft: 0.02 })),
      k.label([(RB - 0.12) * Math.cos(4.45), (RB - 0.12) * Math.sin(4.45), 0], 'd\\boldsymbol{\\ell}', { color: COLORS.diff, offset: [10, 20] }),
    );
    const Ealong = k.group(Ec.obj, k.label([(RB + 0.12) * Math.cos(5.6), (RB + 0.12) * Math.sin(5.6), 0], '\\mathbf{E}', { color: COLORS.E, offset: [20, -6] }));

    // surface and normal (right-hand rule)
    const nP = V(0.55, 0.55, 0);
    const surface = k.group(
      k.disk([0, 0, -0.004], RB, [0, 0, 1], { color: COLORS.gauss, opacity: 0.22 }),
      k.arrow(nP, [0, 0, 0.7], { color: COLORS.normal, label: 'd\\mathbf{s}', head: 0.13, shaft: 0.02, labelOffset: [14, 0] }),
      k.line(ring(0.14, 0.4, 40, [nP.x, nP.y]).slice(0, 34), { color: '#333', width: 2.5 }),
      cone(k, V(nP.x + 0.14 * Math.cos((TAU * 33) / 40), nP.y + 0.14 * Math.sin((TAU * 33) / 40), 0.4), V(-Math.sin((TAU * 33) / 40), Math.cos((TAU * 33) / 40), 0), 0.07, '#333'),
      k.label([-0.6, -0.65, 0], 'S', { color: COLORS.gauss }),
    );

    // induced current and its own field
    const fl = varFlow(k, pts, { count: 18, size: 0.05 });
    const Bi = dynArrow(k, BIND, { shaft: 0.04, head: 0.2, label: '\\mathbf{B}_{\\text{ind}}', labelOffset: [-34, -12] });
    const inc = k.label([-1.6, 0.4, 0.95], '\\Phi\\ \\text{increasing}', { color: COLORS.B });
    const dec = k.label([-1.6, 0.4, 0.95], '\\Phi\\ \\text{decreasing}', { color: COLORS.B });
    const current = k.group(fl.obj, Bi.obj, inc, dec, k.label([RB * Math.cos(-0.5), RB * Math.sin(-0.5), 0], 'i', { color: '#e67700', offset: [16, -10] }));

    const plot = timePlot(k, {
      origin: [-1.5, 1.1, 1.75], ex: [0.81, 0.59, 0], ey: [0, 0, 1], w: 2.4, h: 0.42,
      curves: [
        { f: (x) => Math.sin(x), color: COLORS.B, label: '\\Phi' },
        { f: (x) => -Math.cos(x), color: COLORS.E, label: '\\mathcal{V}=-d\\Phi/dt', labelOffset: [40, 14] },
      ],
    });

    const update = (wt) => {
      const b = Math.sin(wt), db = Math.cos(wt);
      Barrows.forEach((a, i) => a.set(Bpos[i].clone().add(V(0, 0, -0.75 * b)), V(0, 0, 1.5 * b)));
      Blabel.position.set(-0.75, -0.05, 0.75 * b);
      Ec.set(-0.5 * db);                // E along C ∝ 𝒱 = −dΦ/dt (counter-clockwise > 0)
      Bi.set(V(0, 0, 0), V(0, 0, -0.75 * db)); // field of the induced current at the centre
      inc.visible = db > 0.02; dec.visible = db < -0.02;
      plot.set(wt);
    };
    update(phaseAt(0, p));
    k.tick((dt, t) => {
      const wt = phaseAt(t, p);
      update(wt);
      fl.advance(-dt * 0.9 * Math.cos(wt));
    });

    return { axes: k.axes({ length: 0.9, origin: [-2.0, -1.4, -0.9] }), Bfield, loop, surface, contour, Ealong, current, plot: plot.obj };
  },

  steps: [
    {
      title: 'A stationary circuit',
      text: 'For a stationary circuit with contour $C$ and surface $S$, nothing in Eq. (7-2) moves, so the time derivative can be taken outside the surface integral:',
      math: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}\\qquad(7\\text{-}3)',
      show: ['Bfield', 'loop', 'surface'],
    },
    {
      title: 'The induced emf',
      text: 'The line integral of $\\mathbf{E}$ around $C$ (in the direction of $d\\boldsymbol{\\ell}$) is the **electromotive force** induced in the circuit. The orange arrows show $\\mathbf{E}$ along $C$ at this instant; it reverses with $d\\mathbf{B}/dt$.',
      math: '\\mathcal{V}=\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=\\text{emf induced in circuit with contour }C\\quad(\\mathrm{V})\\qquad(7\\text{-}4)',
      show: ['Bfield', 'loop', 'contour', 'Ealong'],
    },
    {
      title: 'The magnetic flux',
      text: 'The flux of $\\mathbf{B}$ crossing the surface $S$, with $d\\mathbf{s}$ pointing as the right thumb when the fingers follow $d\\boldsymbol{\\ell}$ around $C$.',
      math: '\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=\\text{magnetic flux crossing surface }S\\quad(\\mathrm{Wb})\\qquad(7\\text{-}5)',
      show: ['Bfield', 'loop', 'contour', 'surface'],
    },
    {
      title: "Faraday's law",
      text: '**The electromotive force induced in a stationary closed circuit is equal to the negative rate of increase of the magnetic flux linking the circuit.** A time-rate of change of magnetic flux induces an electric field according to Eq. (7-3), even in the absence of a physical closed circuit.',
      math: '\\boxed{\\mathcal{V}=-\\frac{d\\Phi}{dt}\\quad(\\mathrm{V})}\\qquad(7\\text{-}6)',
      show: ['Bfield', 'loop', 'contour', 'Ealong', 'plot'],
    },
    {
      title: "Lenz's law",
      text: 'The negative sign in Eq. (7-6): the induced emf drives a current in the closed loop in such a direction as to **oppose the change** in the linking flux. While $\\Phi$ increases, $\\mathcal{V}<0$ — the current $i$ flows against $d\\boldsymbol{\\ell}$ and its own field $\\mathbf{B}_{\\text{ind}}$ points along $-d\\mathbf{s}$. While $\\Phi$ decreases, both reverse. (Switch off the animation and move $\\omega t$ to check each case.)',
      math: '\\frac{d\\Phi}{dt}>0\\;\\Rightarrow\\;\\mathcal{V}<0\\;\\Rightarrow\\;\\mathbf{B}_{\\text{ind}}\\ \\text{opposes the increase}',
      show: ['Bfield', 'loop', 'contour', 'current', 'plot'],
      dim: ['Bfield'],
    },
    {
      title: 'Transformer emf',
      text: 'The emf induced in a **stationary** loop by a **time-varying** magnetic field is called a **transformer emf**. Example 7-1 applies Eq. (7-6) to an $N$-turn loop in a nonuniform $\\mathbf{B}$.',
      math: '\\mathcal{V}=-N\\frac{d\\Phi}{dt}\\quad(N\\text{ turns: flux linkage }N\\Phi)',
      show: ['Bfield', 'loop', 'surface', 'current', 'plot'],
      examples: ['7-1'],
    },
  ],
};
