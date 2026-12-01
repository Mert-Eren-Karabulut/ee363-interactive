// Lecture 7-2.3 — A moving conductor in a static magnetic field: u × B, charge separation, motional emf.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';
import { dynArrow, gridXY, uniformB, polyWire, resistor, terminal, RAIL, COPPER } from './_f-helpers.js';

const HL = 0.9;           // half-length of the bar (scene)
const UXB = '#7048e8';     // colour for u × B (force per unit charge)

export default {
  section: '7-2.3',
  title: 'A Moving Conductor in a Static Magnetic Field',
  statement: `A conductor moves with a velocity $\\mathbf{u}$ in a static (non-time-varying) magnetic field $\\mathbf{B}$ (Fig. 7-2). Here $\\mathbf{B}=\\mathbf{a}_zB_0$, the bar lies along $y$ (end 1 at $-y$, end 2 at $+y$) and moves along $+x$.

The sliders give the live value of the voltage between the ends; switch the direction of motion to see a conductor moving **parallel** to $\\mathbf{B}$.`,
  keyEquations: [
    { tex: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}', note: 'magnetic force on the free charges in the moving conductor' },
    { tex: 'V_{21}=\\int_1^2(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}', note: 'Eq. (7-23), voltage along the moving conductor' },
    { tex: "\\mathcal{V}'=\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})", note: 'Eq. (7-24), flux-cutting emf or motional emf' },
  ],
  params: [
    { id: 'u', label: 'u', min: 0.5, max: 10, step: 0.1, value: 5, unit: '\\text{m/s}' },
    { id: 'B0', label: 'B_0', min: 0.05, max: 2, step: 0.05, value: 0.5, unit: '\\text{T}' },
    { id: 'L', label: '\\ell', min: 0.1, max: 2, step: 0.05, value: 1, unit: '\\text{m}', hint: 'length of the bar' },
    { id: 'dir', type: 'select', title: 'Direction of motion', options: [{ value: 'x', label: '$\\mathbf{u}=\\mathbf{a}_xu$ (cuts the flux)' }, { value: 'z', label: '$\\mathbf{u}\\parallel\\mathbf{B}$' }], value: 'x' },
  ],
  camera: { position: [0.6, -3.6, 5.0], target: [0, 0.1, 0] },

  build(k, p) {
    const cut = p.dir !== 'z';
    const Bfield = k.group(
      uniformB(k, [0, 0, 1], gridXY(-2.1, 2.1, 5, -1.5, 1.5, 4, -0.3), { scale: 0.6, opacity: 0.45 }),
      k.label([2.1, 1.5, 0.35], '\\mathbf{B}=\\mathbf{a}_zB_0', { color: COLORS.B, offset: [10, 14] }),
    );

    // ── the bar and everything that rides with it ──
    const barG = k.group();
    barG.add(k.box([-0.09, -HL, -0.08], [0.09, HL, 0.08], { color: '#868e96', metal: true }));
    barG.add(k.label([0, -HL, 0], '1', { color: '#333', offset: [0, -18], size: 16, bg: 'none' }));
    barG.add(k.label([0, HL, 0], '2', { color: '#333', offset: [0, 18], size: 16, bg: 'none' }));
    const uA = dynArrow(k, COLORS.u, { shaft: 0.03, head: 0.18, label: '\\mathbf{u}' });
    const bar = k.group(barG);
    bar.add(uA.obj);

    // force per unit charge u × B = a_x × a_z = −a_y, and the force on an electron (+a_y)
    const force = k.group(
      cut ? k.arrow([0.32, 0.35, 0], [0, -0.7, 0], { color: UXB, head: 0.15, shaft: 0.025, label: '\\mathbf{u}\\times\\mathbf{B}', labelOffset: [34, 0] })
        : k.label([0.3, 0, 0.1], '\\mathbf{u}\\times\\mathbf{B}=0', { color: UXB, offset: [50, 0] }),
      k.charge([0.0, -0.25, 0.12], -1, { r: 0.065 }),
      cut ? k.arrow([0.0, -0.17, 0.12], [0, 0.55, 0], { color: COLORS.F, head: 0.14, shaft: 0.024, label: '\\mathbf{F}_m', labelOffset: [-22, 0] }) : null,
    );
    barG.add(force);

    // separated charges and the Coulomb field E between them (from + at end 1 to − at end 2)
    const charges = k.group();
    if (cut) {
      for (const dy of [0.0, 0.14, 0.28]) {
        charges.add(k.charge([0.0, HL - 0.08 - dy, 0.1], -1, { r: 0.06 }));
        charges.add(k.charge([0.0, -HL + 0.08 + dy, 0.1], 1, { r: 0.06 }));
      }
      charges.add(k.arrow([-0.28, -0.3, 0], [0, 0.6, 0], { color: COLORS.E, head: 0.14, shaft: 0.024, label: '\\mathbf{E}', labelOffset: [-18, 0] }));
    }
    barG.add(charges);

    // voltage along the bar
    const volt = k.group(
      k.arrow([-0.28, -HL + 0.05, 0], [0, 2 * HL - 0.1, 0], { color: COLORS.diff, head: 0.14, shaft: 0.022 }),
      k.label([-0.28, 0.1, 0], 'd\\boldsymbol{\\ell}', { color: COLORS.diff, offset: [-20, 0] }),
    );
    barG.add(volt);
    bar.userData = { force, charges, volt };

    // ── closed circuit: rails and a resistor at x = −2 ──
    const XR = -2.2, XE = 2.4, YR = HL + 0.02;
    const circuit = k.group(
      polyWire(k, [[XR, YR, -0.09], [XE, YR, -0.09]], { radius: 0.03, color: RAIL }),
      polyWire(k, [[XR, -YR, -0.09], [XE, -YR, -0.09]], { radius: 0.03, color: RAIL }),
      polyWire(k, [[XR, YR, -0.09], [XR, 0.3, -0.09]], { radius: 0.02, color: COPPER }),
      polyWire(k, [[XR, -YR, -0.09], [XR, -0.3, -0.09]], { radius: 0.02, color: COPPER }),
      resistor(k, [XR, -0.3, -0.09], [XR, 0.3, -0.09], { r: 0.07, label: 'R', labelOffset: [-22, 0] }),
      terminal(k, [XR, YR, -0.09], '', {}), terminal(k, [XR, -YR, -0.09], '', {}),
      k.label([XE, 0, -0.09], 'C', { color: COLORS.amp, offset: [16, 0] }),
    );

    // motion
    const per = 5.0;
    const place = (t) => {
      if (cut) {
        const x = -1.6 + 3.2 * ((t / per) % 1);
        barG.position.set(x, 0, 0);
        uA.set(V(x + 0.1, 0.6, 0), V(0.3 + 0.05 * p.u, 0, 0));
      } else {
        const z = 0.55 * Math.sin((2 * Math.PI * t) / 4), w = Math.cos((2 * Math.PI * t) / 4);
        barG.position.set(0.3, 0, z);
        uA.set(V(0.3, 0.6, z), V(0, 0, (0.3 + 0.05 * p.u) * Math.sign(w || 1)));
      }
    };
    place(0);
    k.tick((dt, t) => place(t));

    return { axes: k.axes({ length: 0.8, origin: [-1.9, -1.9, -0.3] }), Bfield, bar, circuit };
  },

  steps: [
    {
      title: 'A conductor moving in a static B',
      text: 'A conducting bar moves with constant velocity $\\mathbf{u}=\\mathbf{a}_xu$ through the static field $\\mathbf{B}=\\mathbf{a}_zB_0$ (Fig. 7-2). The field does not change in time — only the conductor moves.',
      show: ['axes', 'Bfield', 'bar'],
      onEnter({ layers }) { vis(layers, { force: false, charges: false, volt: false }); },
    },
    {
      title: 'Magnetic force on the free charges',
      text: 'Each charge moving with the conductor feels $\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}$. Here $\\mathbf{u}\\times\\mathbf{B}=\\mathbf{a}_x\\times\\mathbf{a}_z\\,uB_0=-\\mathbf{a}_yuB_0$: the freely movable electrons ($q<0$) are pushed along $+\\mathbf{a}_y$, toward end 2.',
      math: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}',
      onEnter({ layers }) { vis(layers, { force: true, charges: false, volt: false }); },
    },
    {
      title: 'Charge separation and equilibrium',
      text: 'Electrons drift toward end 2 and leave end 1 positively charged. The separated charges create a Coulombian force of attraction (field $\\mathbf{E}$). The separation continues until the electric and magnetic forces balance; at equilibrium, reached very rapidly, the net force on the free charges is zero.',
      math: 'q\\mathbf{E}+q\\,\\mathbf{u}\\times\\mathbf{B}=0',
      onEnter({ layers, k, animate }) {
        vis(layers, { force: true, charges: true, volt: false });
        const ch = layers.bar.userData.charges;
        if (animate && ch) k.tween(0.8, (s) => ch.scale.set(1, Math.max(0.02, s), 1));
        else if (ch) ch.scale.set(1, 1, 1);
      },
    },
    {
      title: 'Seen from the moving conductor',
      text: 'To an observer moving with the conductor there is no apparent motion: the magnetic force per unit charge $\\mathbf{F}_m/q=\\mathbf{u}\\times\\mathbf{B}$ can be interpreted as an induced electric field acting along the conductor, producing a voltage between its ends. Here $V_{21}=-uB_0\\ell$: end 1 is at the higher potential.',
      math: 'V_{21}=\\int_1^2(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\qquad(7\\text{-}23)',
      onEnter({ layers }) { vis(layers, { force: true, charges: false, volt: true }); },
    },
    {
      title: 'Motional (flux-cutting) emf',
      text: 'If the moving conductor is part of a closed circuit $C$ (here: sliding on rails closed by $R$), the emf generated around the circuit is the closed line integral of $\\mathbf{u}\\times\\mathbf{B}$ — the **flux-cutting emf** or **motional emf**. Example 7-2 works it out for this circuit.',
      math: "\\boxed{\\mathcal{V}'=\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})}\\qquad(7\\text{-}24)",
      add: ['circuit'],
      onEnter({ layers }) { vis(layers, { force: true, charges: false, volt: false }); },
      examples: ['7-2'],
    },
    {
      title: 'Only the "cutting" parts contribute',
      text: 'Only the part of the circuit that moves in a direction **not parallel** to the magnetic flux (figuratively, that “cuts” it) contributes to $\\mathcal{V}\'$: the stationary rails and resistor add nothing. Switch the direction of motion to $\\mathbf{u}\\parallel\\mathbf{B}$: then $\\mathbf{u}\\times\\mathbf{B}=0$. In the Faraday disk generator (Example 7-3) only the radial strip of the rotating disk cuts the flux.',
      math: "\\mathbf{u}\\parallel\\mathbf{B}\\;\\Rightarrow\\;\\mathbf{u}\\times\\mathbf{B}=0\\;\\Rightarrow\\;\\text{no contribution to }\\mathcal{V}'",
      show: ['axes', 'Bfield', 'bar'],
      onEnter({ layers }) { vis(layers, { force: true, charges: false, volt: false }); },
      examples: ['7-3'],
    },
  ],

  results(p) {
    const cut = p.dir !== 'z';
    const V21 = cut ? -p.u * p.B0 * p.L : 0;
    return [
      { label: '|\\mathbf{u}\\times\\mathbf{B}|', value: fmtSI(cut ? p.u * p.B0 : 0, '\\mathrm{V/m}') },
      { label: 'V_{21}=-uB_0\\ell', value: fmtSI(V21, 'V') },
    ];
  },
};

/** Toggle the sub-groups that ride on the bar. */
function vis(layers, flags) {
  const g = layers.bar?.userData;
  if (!g) return;
  for (const [n, on] of Object.entries(flags)) if (g[n]) g[n].visible = on;
}
