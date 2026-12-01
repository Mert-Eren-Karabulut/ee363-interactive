// Example 7-2 (Cheng) — metal bar sliding on conducting rails in a uniform B: V0, power in R, mechanical power.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';
import { gridXY, uniformB, railGeometry, liveFlow } from './_f-helpers.js';

const H = 1.2;              // rail spacing h in the scene
const OX = -1.5, OY = -0.6; // offset of the whole circuit
const UXB = '#7048e8';

export default {
  id: '7-2',
  section: '7-2.3',
  title: 'Sliding bar on conducting rails',
  source: 'book',
  bookPage: 315,
  statement: `A metal bar slides over a pair of conducting rails in a uniform magnetic field $\\mathbf{B}=\\mathbf{a}_zB_0$ with a constant velocity $\\mathbf{u}$ (Fig. 7-3).

**a)** Determine the open-circuit voltage $V_0$ that appears across terminals 1 and 2.
**b)** Assuming that a resistance $R$ is connected between the terminals, find the electric power dissipated in $R$.
**c)** Show that this electric power is equal to the mechanical power required to move the sliding bar with a velocity $\\mathbf{u}$.

Neglect the electric resistance of the metal bar and of the conducting rails, and the mechanical friction at the contact points. (The book solves it symbolically; the slider values are only for the live numbers.)`,
  params: [
    { id: 'u', label: 'u', min: 0.5, max: 20, step: 0.5, value: 5, unit: '\\text{m/s}' },
    { id: 'B0', label: 'B_0', min: 0.05, max: 2, step: 0.05, value: 0.5, unit: '\\text{T}' },
    { id: 'h', label: 'h', min: 0.05, max: 2, step: 0.05, value: 0.5, unit: '\\text{m}', hint: 'rail spacing' },
    { id: 'R', label: 'R', min: 0.1, max: 10, step: 0.1, value: 1, unit: '\\Omega' },
  ],
  camera: { position: [0.4, -3.4, 4.6], target: [0, 0, 0] },

  build(k, p) {
    const rg = railGeometry(k, { H, L: 3.4, x0: 1.0 });
    const off = (o) => { o.position.set(OX, OY, 0); return o; };
    const Bfield = off(k.group(
      uniformB(k, [0, 0, 1], gridXY(0.35, 3.15, 5, 0.2, 1.0, 2, -0.25), { scale: 0.5, opacity: 0.5 }),
      k.label([3.15, 1.0, 0.3], '\\mathbf{B}=\\mathbf{a}_zB_0', { color: COLORS.B, offset: [24, 10] }),
    ));
    const rails = off(k.group(rg.rails, k.dimension([3.55, 0, 0], [3.55, H, 0], 'h', { color: '#444' }),
      k.label([-0.3, 0.62 * H, 0], '+', { color: '#333', offset: [18, 10], size: 18, bg: 'none' }),
      k.label([-0.3, 0.38 * H, 0], '-', { color: '#333', offset: [18, -10], size: 18, bg: 'none' }),
    ));
    const V0lab = off(k.group(k.label([-0.3, 0.5 * H, 0], 'V_0', { color: '#333', offset: [-30, 0] })));
    const Rl = off(k.group(rg.R));
    const bar = off(k.group(rg.bar));

    // things that ride on the bar (local x = 0 at the bar)
    const uA = k.arrow([0.1, 0.5 * H, 0.08], [0.25 + 0.04 * p.u, 0, 0], { color: COLORS.u, head: 0.15, shaft: 0.025, label: '\\mathbf{u}=\\mathbf{a}_xu' });
    const uarrow = k.group(uA);
    const cut = k.group(
      k.arrow([0.25, 0.85 * H, 0.0], [0, -0.7 * H, 0], { color: UXB, head: 0.15, shaft: 0.025, label: '\\mathbf{u}\\times\\mathbf{B}=-\\mathbf{a}_yuB_0', labelOffset: [70, -10] }),
      k.arrow([-0.22, 0.08, 0], [0, H - 0.16, 0], { color: COLORS.diff, head: 0.14, shaft: 0.022 }),
      k.label([-0.22, 0.6 * H, 0], 'd\\boldsymbol{\\ell}=\\mathbf{a}_y\\,d\\ell', { color: COLORS.diff, offset: [-50, 0] }),
    );
    const force = k.group(
      k.arrow([-0.1, 0.32 * H, 0.1], [-0.7, 0, 0], { color: COLORS.F, head: 0.17, shaft: 0.032, label: '\\mathbf{F}_m=-\\mathbf{a}_xIB_0h', labelOffset: [-30, -16] }),
    );
    const applied = k.group(
      k.arrow([0.12, 0.2 * H, 0.1], [0.7, 0, 0], { color: '#2b8a3e', head: 0.17, shaft: 0.032, label: '\\mathbf{F}=-\\mathbf{F}_m', labelOffset: [30, -14] }),
    );
    // current: 1' → 2' in the bar, along the bottom rail to terminal 2, up through R to 1, back along the top rail
    const fl = liveFlow(k, { count: 40, size: 0.04 });
    const current = off(k.group(fl.obj, k.label([-0.3, 0.5 * H, 0], 'I', { color: '#e67700', offset: [26, 0] })));
    const pathAt = (x) => [V(x, H, 0.07), V(x, 0, 0.07), V(-0.3, 0, 0.07), V(-0.3, H, 0.07)];

    const riders = [uarrow, cut, force, applied];
    const place = (x) => { rg.setBar(x); for (const g of riders) g.position.set(OX + x, OY, 0); };
    place(1.0);
    fl.update(pathAt(1.0));
    k.tick((dt, t) => {
      const x = 0.4 + 2.7 * ((t / 6) % 1);
      place(x);
      fl.update(pathAt(x), dt * 0.6);
    });

    return { axes: k.axes({ length: 0.6, origin: [-2.6, -1.4, 0] }), Bfield, rails, bar, uarrow, V0lab, cut, R: Rl, current, force, applied };
  },

  steps: [
    {
      title: 'The sliding bar (Fig. 7-3)',
      text: 'The bar touches the rails at $1\'$ and $2\'$ and moves with $\\mathbf{u}=\\mathbf{a}_xu$ through $\\mathbf{B}=\\mathbf{a}_zB_0$. The terminals 1 and 2 are at the left ends of the rails, a distance $h$ apart.',
      show: ['axes', 'Bfield', 'rails', 'bar', 'uarrow', 'V0lab'],
    },
    {
      title: 'a) Flux-cutting emf',
      text: 'The moving bar generates a flux-cutting emf. Only the bar moves, so in Eq. (7-24) only the path from $2\'$ to $1\'$ along the bar contributes:',
      math: "V_0=V_1-V_2=\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}=\\int_{2'}^{1'}(\\mathbf{a}_xu\\times\\mathbf{a}_zB_0)\\cdot(\\mathbf{a}_y\\,d\\ell)",
      add: ['cut'],
    },
    {
      title: 'The open-circuit voltage',
      text: '$\\mathbf{a}_x\\times\\mathbf{a}_z=-\\mathbf{a}_y$, so the integrand is $-uB_0\\,d\\ell$ over a length $h$. $V_0$ is negative: terminal 1 is at a lower potential than terminal 2 (the reference polarity $+$ is at 1).',
      math: 'V_0=-uB_0h\\quad(\\mathrm{V})\\qquad(7\\text{-}25)',
    },
    {
      title: 'b) Resistance R connected',
      text: 'With $R$ between terminals 1 and 2, a current $I=uB_0h/R$ flows **from terminal 2 to terminal 1** through $R$ (and from $1\'$ to $2\'$ in the bar). The electric power dissipated in $R$:',
      math: 'P_e=I^2R=\\frac{(uB_0h)^2}{R}\\quad(\\mathrm{W})\\qquad(7\\text{-}26)',
      show: ['axes', 'Bfield', 'rails', 'bar', 'uarrow', 'R', 'current'],
    },
    {
      title: 'c) Magnetic force on the bar',
      text: 'The field exerts a force on the current-carrying bar, from Eq. (6-184). The negative sign arises because $I$ flows in the direction opposite to $d\\boldsymbol{\\ell}$. The force opposes the motion (Lenz\u2019s law).',
      math: "\\mathbf{F}_m=I\\int_{2'}^{1'}d\\boldsymbol{\\ell}\\times\\mathbf{B}=-\\mathbf{a}_xIB_0h\\quad(\\mathrm{N})\\qquad(7\\text{-}28)",
      add: ['force'],
    },
    {
      title: 'The mechanical force',
      text: 'To keep the bar moving with constant $\\mathbf{u}$ a mechanical force $\\mathbf{F}$ must counteract $\\mathbf{F}_m$:',
      math: '\\mathbf{F}=-\\mathbf{F}_m=\\mathbf{a}_xIB_0h=\\mathbf{a}_x\\frac{uB_0^2h^2}{R}\\quad(\\mathrm{N})\\qquad(7\\text{-}29)',
      add: ['applied'],
    },
    {
      title: 'Mechanical power = electric power',
      text: 'The mechanical power required to move the bar, $P_m=\\mathbf{F}\\cdot\\mathbf{u}$ (7-27), with (7-29) equals $P_e$ of (7-26): the principle of conservation of energy is upheld. (Compare the live values.)',
      math: 'P_m=\\mathbf{F}\\cdot\\mathbf{u}=\\frac{u^2B_0^2h^2}{R}=P_e',
    },
  ],

  results(p) {
    const V0 = -p.u * p.B0 * p.h, I = -V0 / p.R, Pe = I * I * p.R, F = (p.u * p.B0 * p.B0 * p.h * p.h) / p.R;
    return [
      { label: 'V_0=-uB_0h', value: fmtSI(V0, 'V') },
      { label: 'I=uB_0h/R', value: fmtSI(I, 'A') },
      { label: 'P_e=I^2R', value: fmtSI(Pe, 'W') },
      { label: '|\\mathbf{F}|=uB_0^2h^2/R', value: fmtSI(F, 'N') },
      { label: 'P_m=Fu', value: fmtSI(F * p.u, 'W') },
    ];
  },

  answer: '**a)** $V_0=-uB_0h$ (V). **b)** $P_e=(uB_0h)^2/R$ (W), with $I=uB_0h/R$ flowing from terminal 2 to terminal 1 in $R$. **c)** $\\mathbf{F}=\\mathbf{a}_xuB_0^2h^2/R$ (N), so $P_m=\\mathbf{F}\\cdot\\mathbf{u}=u^2B_0^2h^2/R=P_e$.',
};
