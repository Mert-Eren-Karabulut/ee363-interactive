// Lecture 7-2.2 — Transformers: magnetic circuit, ideal transformer relations, real transformer, eddy currents.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI } from '../../engine/math.js';
import { TAU, phaseAt, clockParams, cone, dynArrow, varFlow, polyWire, resistor, timePlot, COPPER } from './_f-helpers.js';

// core (xz-plane, depth along y)
const XO = 1.4, ZO = 1.2, W = 0.45, DY = 0.22;
const XC = XO - W / 2;           // leg centre |x|
const ZC = ZO - W / 2;           // yoke centre |z|
const RC = 0.3;                  // coil radius
const ZW = 0.5;                  // coil half-height
const XS = 2.05;                 // x of source / load

/** Helix around a vertical leg at x = xc, from z = za to z = zb (current direction = parameter direction),
 *  turning counter-clockwise seen from +z, starting and ending at angle phi0. */
function helix(xc, za, zb, N, phi0) {
  const n = Math.max(2, Math.round(N * 36)), out = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, ph = phi0 + TAU * N * s;
    out.push(V(xc + RC * Math.cos(ph), RC * Math.sin(ph), za + (zb - za) * s));
  }
  return out;
}

export default {
  section: '7-2.2',
  title: 'Transformers',
  statement: `A transformer is an a-c device that transforms voltages, currents and impedances. It usually consists of two or more coils coupled magnetically through a common ferromagnetic core (Fig. 7-1a). Faraday's law of electromagnetic induction is the principle of its operation.

The sliders set the turns $N_1$, $N_2$, the load $R_L$ and the amplitude $V_1$ of the source voltage $v_1$; the live values are for an **ideal** transformer. The animation (slowed down) shows the core flux $\\Phi(t)$ and the currents $i_1$, $i_2$.`,
  keyEquations: [
    { tex: 'N_1i_1-N_2i_2=\\mathscr{R}\\Phi', note: 'Eq. (7-7), magnetic circuit; $N_2i_2$ opposes $\\Phi$ (Lenz)' },
    { tex: '\\mathscr{R}=\\frac{\\ell}{\\mu S}', note: 'Eq. (7-8), reluctance of the core' },
    { tex: 'N_1i_1-N_2i_2=\\frac{\\ell}{\\mu S}\\Phi', note: 'Eq. (7-9)' },
    { tex: '\\frac{i_1}{i_2}=\\frac{N_2}{N_1}', note: 'Eq. (7-10), ideal transformer ($\\mu\\to\\infty$)' },
    { tex: 'v_1=N_1\\frac{d\\Phi}{dt},\\qquad v_2=N_2\\frac{d\\Phi}{dt}', note: 'Eqs. (7-11), (7-12)' },
    { tex: '\\frac{v_1}{v_2}=\\frac{N_1}{N_2}', note: 'Eq. (7-13), ideal transformer' },
    { tex: '(R_1)_{\\text{eff}}=\\Big(\\frac{N_1}{N_2}\\Big)^2R_L', note: 'Eq. (7-14a)' },
    { tex: '(Z_1)_{\\text{eff}}=\\Big(\\frac{N_1}{N_2}\\Big)^2Z_L', note: 'Eq. (7-14b), impedance transformation' },
    { tex: 'v_1=L_1\\frac{di_1}{dt}-L_{12}\\frac{di_2}{dt},\\qquad v_2=L_{12}\\frac{di_1}{dt}-L_2\\frac{di_2}{dt}', note: 'Eqs. (7-17), (7-18), real transformer' },
    { tex: 'L_1=\\frac{\\mu S}{\\ell}N_1^2,\\quad L_2=\\frac{\\mu S}{\\ell}N_2^2,\\quad L_{12}=\\frac{\\mu S}{\\ell}N_1N_2', note: 'Eqs. (7-19)–(7-21)' },
    { tex: 'L_{12}=k\\sqrt{L_1L_2},\\qquad k<1', note: 'Eq. (7-22), $k$: coefficient of coupling' },
  ],
  params: [
    { id: 'N1', label: 'N_1', min: 2, max: 16, step: 1, value: 12 },
    { id: 'N2', label: 'N_2', min: 2, max: 16, step: 1, value: 6 },
    { id: 'RL', label: 'R_L', min: 1, max: 100, step: 1, value: 10, unit: '\\Omega' },
    { id: 'V1', label: 'V_1', min: 10, max: 240, step: 5, value: 120, unit: '\\text{V}', hint: 'amplitude of v₁' },
    ...clockParams(30),
  ],
  camera: { position: [1.2, -7.2, 1.3], target: [0.15, 0, -0.42] },

  build(k, p) {
    const N1 = p.N1, N2 = p.N2;
    // ── core ──
    const coreMat = { color: COLORS.core };
    const core = k.group(
      k.box([-XO, -DY, ZO - W], [XO, DY, ZO], coreMat),
      k.box([-XO, -DY, -ZO], [XO, DY, -ZO + W], coreMat),
      k.box([-XO, -DY, -ZO + W], [-XO + W, DY, ZO - W], coreMat),
      k.box([XO - W, -DY, -ZO + W], [XO, DY, ZO - W], coreMat),
      k.label([0.75, -DY - 0.03, -ZO + W / 2], '\\mu,\\ S,\\ \\ell', { color: '#fff', bg: 'none', size: 15 }),
    );

    // ── primary: source → top terminal → helix (down, CCW from above → mmf +z) → bottom terminal ──
    const h1 = helix(-XC, ZW, -ZW, N1, Math.PI);
    const p1top = h1[0], p1bot = h1[h1.length - 1];
    const prim = [V(XS * -1, 0, 0.3), V(-XS, 0, ZW + 0.25), V(p1top.x, 0, ZW + 0.25), p1top, ...h1.slice(1), V(p1bot.x, 0, -ZW - 0.25), V(-XS, 0, -ZW - 0.25), V(-XS, 0, -0.3)];
    const primLoop = [...prim, V(-XS, 0, 0.3)];
    const srcRing = [];
    for (let i = 0; i <= 64; i++) { const t = (TAU * i) / 64; srcRing.push(V(-XS + 0.3 * Math.cos(t), -0.001, 0.3 * Math.sin(t))); }
    const sine = [];
    for (let i = 0; i <= 30; i++) { const s = i / 30; sine.push(V(-XS - 0.16 + 0.32 * s, -0.02, 0.09 * Math.sin(TAU * s))); }
    const fl1 = varFlow(k, primLoop, { count: Math.round(14 + N1 * 3), size: 0.032, closed: true });
    const primary = k.group(
      k.tube(h1, { radius: 0.022, color: COPPER }),
      polyWire(k, prim.slice(0, 4), { radius: 0.02 }),
      polyWire(k, [p1bot, ...prim.slice(prim.length - 3)], { radius: 0.02 }),
      k.tube(srcRing, { radius: 0.025, color: '#495057', closed: true }),
      k.line(sine, { color: '#495057', width: 3 }),
      fl1.obj,
      k.label([-XC, -RC, -ZW - 0.05], 'N_1', { color: '#8a4b12', offset: [0, -22] }),
      k.label([-XS, 0, ZW + 0.25], 'i_1(t)', { color: '#e67700', offset: [30, 16] }),
      k.label([-XS, 0, 0], 'v_1(t)', { color: '#333', offset: [-58, 0] }),
      k.label([-XS, 0, 0.42], '+', { color: '#333', offset: [-14, 0], size: 18, bg: 'none' }),
      k.label([-XS, 0, -0.42], '-', { color: '#333', offset: [-14, 0], size: 18, bg: 'none' }),
    );

    // ── secondary: helix bottom → up (CCW from above → mmf +z, opposing Φ which goes down this leg) → top → R_L ──
    const h2 = helix(XC, -ZW, ZW, N2, 0);
    const p2bot = h2[0], p2top = h2[h2.length - 1];
    const sec = [p2top, V(p2top.x, 0, ZW + 0.25), V(XS, 0, ZW + 0.25), V(XS, 0, 0.32)];
    const secB = [V(XS, 0, -0.32), V(XS, 0, -ZW - 0.25), V(p2bot.x, 0, -ZW - 0.25), p2bot];
    const secLoop = [...h2, ...sec.slice(1), ...secB];
    const fl2 = varFlow(k, secLoop, { count: Math.round(14 + N2 * 3), size: 0.032, closed: true });
    const secondary = k.group(
      k.tube(h2, { radius: 0.022, color: COPPER }),
      polyWire(k, sec, { radius: 0.02 }), polyWire(k, secB, { radius: 0.02 }),
      resistor(k, [XS, 0, 0.32], [XS, 0, -0.32], { r: 0.07, label: 'R_L', labelOffset: [30, 0] }),
      fl2.obj,
      k.label([XC, -RC, -ZW - 0.05], 'N_2', { color: '#8a4b12', offset: [0, -22] }),
      k.label([XS, 0, ZW + 0.25], 'i_2(t)', { color: '#e67700', offset: [-30, 16] }),
      k.label([XS, 0, 0], 'v_2(t)', { color: '#333', offset: [-44, 0] }),
      k.label([XS, 0, 0.45], '+', { color: '#333', offset: [-14, 0], size: 18, bg: 'none' }),
      k.label([XS, 0, -0.45], '-', { color: '#333', offset: [-14, 0], size: 18, bg: 'none' }),
    );

    // ── flux Φ(t): dashed mean path on the front face + four arrows (clockwise seen from the front) ──
    const yF = -DY - 0.012;
    const path = [V(-XC, yF, -ZC), V(-XC, yF, ZC), V(XC, yF, ZC), V(XC, yF, -ZC), V(-XC, yF, -ZC)];
    const fa = [
      { c: V(0, yF, ZC), d: V(1, 0, 0) }, { c: V(0, yF, -ZC), d: V(-1, 0, 0) },
      { c: V(-XC, yF, 0.0), d: V(0, 0, 1) }, { c: V(XC, yF, 0.0), d: V(0, 0, -1) },
    ].map((o) => ({ ...o, a: dynArrow(k, COLORS.B, { shaft: 0.03, head: 0.17 }) }));
    const flux = k.group(
      k.line(path, { color: COLORS.B, width: 2.6, dashed: true, dash: 0.08, gap: 0.05 }),
      ...fa.map((o) => o.a.obj),
      k.label([0, yF, ZC], '\\Phi', { color: COLORS.B, offset: [0, 22] }),
    );
    // in the legs the flux arrows would be hidden by the coils: show only the yoke arrows there
    fa[2].a.obj.visible = fa[3].a.obj.visible = false;

    // ── mmf arrows inside the window ──
    const m1 = dynArrow(k, COLORS.J, { shaft: 0.03, head: 0.16, label: 'N_1i_1', labelOffset: [26, 0] });
    const m2 = dynArrow(k, COLORS.J, { shaft: 0.03, head: 0.16, label: 'N_2i_2', labelOffset: [-26, 0] });
    const mmf = k.group(m1.obj, m2.obj);

    // ── dot convention ──
    const dots = k.group(
      k.sphere([p1top.x - 0.1, 0, ZW + 0.12], 0.05, { color: '#111' }),
      k.sphere([p2top.x + 0.1, 0, ZW + 0.12], 0.05, { color: '#111' }),
    );
    // ── leakage flux around the primary (closes through air, does not link N2) ──
    // leakage flux of the primary: goes up through the primary coil and returns through air
    // (across the window, or outside the left leg) without linking N2
    const LB = '#4dabf7';
    const leak = k.group();
    for (const xr of [-0.68, -1.72]) {
      const pts = [V(-XC, 0, -0.58), V(-XC, 0, 0.58), V(xr, 0, 0.58), V(xr, 0, -0.58), V(-XC, 0, -0.58)];
      leak.add(k.line(pts, { color: LB, width: 2.6, dashed: true, dash: 0.06, gap: 0.045 }));
      leak.add(cone(k, V(xr, 0, 0), V(0, 0, -1), 0.09, LB));
    }
    leak.add(k.label([-0.68, 0, -0.2], '\\text{leakage}', { color: '#1c7ed6', size: 14, offset: [36, 0] }));

    // ── eddy currents: solid vs laminated core segment (flux along +z) ──
    const eddy = k.group();
    const ex0 = -1.1, ex1 = 1.1, S = 0.42;
    const block = (cx, laminated) => {
      const g = k.group();
      if (!laminated) g.add(k.box([cx - S, -S, -0.9], [cx + S, S, 0.9], { color: COLORS.core, opacity: 0.4 }));
      else {
        const n = 6, t = (2 * S) / n;
        for (let i = 0; i < n; i++) g.add(k.box([cx - S + i * t + 0.012, -S, -0.9], [cx - S + (i + 1) * t - 0.012, S, 0.9], { color: COLORS.core, opacity: 0.45 }));
      }
      // flux arrows
      g.add(k.arrow([cx, 0, -1.35], [0, 0, 0.45], { color: COLORS.B, head: 0.14, shaft: 0.025 }));
      g.add(k.arrow([cx, 0, 0.95], [0, 0, 0.45], { color: COLORS.B, head: 0.14, shaft: 0.025, label: '\\Phi(t)', labelOffset: [24, 0] }));
      return g;
    };
    const rectLoop = (x0, x1, y0, y1, z) => [V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), V(x0, y0, z)];
    const eddyFlows = [];
    // solid: two large loops
    for (const z of [-0.35, 0.35]) {
      const L = rectLoop(ex0 - S * 0.8, ex0 + S * 0.8, -S * 0.8, S * 0.8, z);
      eddy.add(k.line(L, { color: COLORS.J, width: 3.2 }));
      const f = varFlow(k, L, { count: 10, size: 0.035 }); eddy.add(f.obj); eddyFlows.push(f);
    }
    // laminated: one thin loop per sheet
    {
      const n = 6, t = (2 * S) / n;
      for (const z of [-0.35, 0.35]) for (let i = 0; i < n; i++) {
        const xa = ex1 - S + i * t + 0.03, xb = ex1 - S + (i + 1) * t - 0.03;
        const L = rectLoop(xa, xb, -S * 0.8, S * 0.8, z);
        eddy.add(k.line(L, { color: COLORS.J, width: 2 }));
      }
    }
    eddy.add(block(ex0, false), block(ex1, true),
      k.label([ex0, 0, -1.55], '\\text{solid core: large eddy currents}', { color: '#333', size: 14 }),
      k.label([ex1, 0, -1.55], '\\text{laminated: currents confined to sheets}', { color: '#333', size: 14 }));

    // ── time plot ──
    const plot = timePlot(k, {
      origin: [-1.2, 0.6, -2.2], ex: [1, 0, 0], ey: [0, 0, 1], w: 2.4, h: 0.28,
      curves: [
        { f: (x) => Math.sin(x), color: COLORS.B, label: '\\Phi' },
        { f: (x) => Math.cos(x), color: '#e67700', label: 'v_1,\\ v_2,\\ i_1,\\ i_2', labelOffset: [0, 16], labelAt: TAU },
      ],
    });

    // currents (ideal transformer, resistive load): i2 = v2/RL ∝ cos ωt, i1 = (N2/N1) i2
    const sp2 = 0.55, sp1 = Math.min(1.6, 0.55 * (N2 / N1));
    const update = (wt) => {
      const ph = Math.sin(wt), c = Math.cos(wt);
      for (const o of fa) o.a.set(o.c.clone().addScaledVector(o.d, -0.32 * ph), o.d.clone().multiplyScalar(0.64 * ph));
      // mmf arrows: N1 i1 and N2 i2 are equal for the ideal transformer; both point up (+z) in their legs when i > 0
      m1.set(V(-0.7, 0, -0.32 * c), V(0, 0, 0.64 * c));
      m2.set(V(0.7, 0, -0.32 * c), V(0, 0, 0.64 * c));
      plot.set(wt);
    };
    update(phaseAt(0, p));
    k.tick((dt, t) => {
      const wt = phaseAt(t, p), c = Math.cos(wt);
      update(wt);
      fl1.advance(dt * sp1 * c);
      fl2.advance(dt * sp2 * c);
      for (const f of eddyFlows) f.advance(dt * 0.5 * c);
    });

    return { core, primary, secondary, flux, mmf, dots, leak, eddy, plot: plot.obj };
  },

  steps: [
    {
      title: 'A transformer (Fig. 7-1a)',
      text: 'A primary winding of $N_1$ turns and a secondary of $N_2$ turns on a common ferromagnetic core. The time-varying current $i_1$ drives a flux $\\Phi(t)$ around the core; the flux links the secondary and induces a voltage there.',
      show: ['core', 'primary', 'secondary', 'flux'],
    },
    {
      title: 'The magnetic circuit',
      text: 'For the closed path traced by $\\Phi$ we have, from Eq. (6-101), the mmf balance below. In accordance with Lenz’s law the induced mmf of the secondary, $N_2i_2$, **opposes** the flow of $\\Phi$ created by the mmf of the primary, $N_1i_1$. $\\mathscr{R}$ is the reluctance of the magnetic circuit.',
      math: 'N_1i_1-N_2i_2=\\mathscr{R}\\Phi\\qquad(7\\text{-}7)',
      add: ['mmf'],
    },
    {
      title: 'Reluctance of the core',
      text: 'From Section 6-8, a ferromagnetic core of length $\\ell$, cross-sectional area $S$ and permeability $\\mu$ has reluctance $\\mathscr{R}=\\ell/\\mu S$ (7-8). Substituting it in Eq. (7-7):',
      math: 'N_1i_1-N_2i_2=\\frac{\\ell}{\\mu S}\\,\\Phi\\qquad(7\\text{-}9)',
    },
    {
      title: 'a) Ideal transformer: currents',
      text: 'For an ideal transformer we assume $\\mu\\to\\infty$; the right side of Eq. (7-9) vanishes and $N_1i_1=N_2i_2$. **The ratio of the currents in the primary and secondary windings is equal to the inverse ratio of the numbers of turns.** (Watch the current dots: fewer turns, faster current.)',
      math: '\\boxed{\\frac{i_1}{i_2}=\\frac{N_2}{N_1}}\\qquad(7\\text{-}10)',
      show: ['core', 'primary', 'secondary', 'flux', 'mmf'],
    },
    {
      title: 'Ideal transformer: voltages',
      text: 'Faraday’s law gives the voltages across the windings; the proper signs are taken care of by the polarities designated in Fig. 7-1(a). **The ratio of the voltages across the primary and secondary windings is equal to the turns ratio.**',
      math: '\\begin{gathered}v_1=N_1\\frac{d\\Phi}{dt}\\ (7\\text{-}11),\\qquad v_2=N_2\\frac{d\\Phi}{dt}\\ (7\\text{-}12)\\\\ \\boxed{\\frac{v_1}{v_2}=\\frac{N_1}{N_2}}\\qquad(7\\text{-}13)\\end{gathered}',
      show: ['core', 'primary', 'secondary', 'flux', 'plot'],
    },
    {
      title: 'Impedance transformation',
      text: 'With a load resistance $R_L$ on the secondary, the source sees $(R_1)_{\\text{eff}}=v_1/i_1=(N_1/N_2)v_2\\,/\\,(N_2/N_1)i_2$: the load multiplied by the square of the turns ratio. For a sinusoidal source and a load impedance $Z_L$, likewise $(Z_1)_{\\text{eff}}=(N_1/N_2)^2Z_L$ (7-14b).',
      math: '\\boxed{(R_1)_{\\text{eff}}=\\Big(\\frac{N_1}{N_2}\\Big)^2R_L}\\qquad(7\\text{-}14\\text{a})',
    },
    {
      title: 'b) Real transformer: inductances',
      text: 'From Eq. (7-9) the flux linkages are $\\Lambda_1=N_1\\Phi=\\frac{\\mu S}{\\ell}(N_1^2i_1-N_1N_2i_2)$ and $\\Lambda_2=N_2\\Phi=\\frac{\\mu S}{\\ell}(N_1N_2i_1-N_2^2i_2)$ (7-15, 7-16). In Eqs. (7-11), (7-12) they give (7-17), (7-18), with the self-inductances $L_1$, $L_2$ and the mutual inductance $L_{12}$ (7-19 – 7-21) — consistent with the long-solenoid formula (6-135).',
      math: '\\begin{aligned}v_1&=L_1\\frac{di_1}{dt}-L_{12}\\frac{di_2}{dt},\\quad v_2=L_{12}\\frac{di_1}{dt}-L_2\\frac{di_2}{dt}\\\\ L_1&=\\frac{\\mu S}{\\ell}N_1^2,\\quad L_2=\\frac{\\mu S}{\\ell}N_2^2,\\quad L_{12}=\\frac{\\mu S}{\\ell}N_1N_2\\end{aligned}',
      show: ['core', 'primary', 'secondary', 'flux'],
    },
    {
      title: 'Leakage, coupling, dot convention',
      text: 'With no leakage flux $L_{12}=\\sqrt{L_1L_2}$; an ideal transformer ($\\mu\\to\\infty$) also has infinite inductances. Real transformers have leakage flux ($k<1$), finite inductances, winding resistances, and hysteresis and eddy-current losses (equivalent circuit, Fig. 7-1b: $R_1,R_2$ winding resistances, $X_1,X_2$ leakage reactances, $R_c$ core loss, $X_c$ nonlinear magnetizing reactance). The **dots** mark terminals whose potentials rise and fall together.',
      math: 'L_{12}=k\\sqrt{L_1L_2},\\qquad k<1\\qquad(7\\text{-}22)',
      show: ['core', 'primary', 'secondary', 'flux', 'leak', 'dots'],
    },
    {
      title: 'Eddy currents and laminations',
      text: 'The time-varying flux induces emfs, and hence local **eddy currents**, in the conducting core, normal to the flux. They cause ohmic loss and heating (the principle of induction heating). The loss is reduced by high-$\\mu$, low-$\\sigma$ cores (ferrites) or, at low frequency and high power, by **laminated** cores: thin insulated sheets parallel to the flux confine the eddy currents to each sheet. The total eddy-current loss decreases as the number of laminations increases (Problem P.7-6).',
      show: ['eddy'],
      view: { position: [0.6, -4.6, 2.4], target: [0, 0, -0.15] },
    },
  ],

  results(p) {
    const n = p.N1 / p.N2;
    const V2 = p.V1 / n, I2 = V2 / p.RL, I1 = I2 / n, R1 = n * n * p.RL;
    return [
      { label: 'N_1/N_2', value: fmt(n) },
      { label: 'V_2=V_1N_2/N_1', value: fmtSI(V2, 'V') },
      { label: 'I_2=V_2/R_L', value: fmtSI(I2, 'A') },
      { label: 'I_1=I_2N_2/N_1', value: fmtSI(I1, 'A') },
      { label: '(R_1)_{\\text{eff}}=(N_1/N_2)^2R_L', value: fmtSI(R1, '\\Omega') },
      { label: 'V_1/(R_1)_{\\text{eff}}', value: fmtSI(p.V1 / R1, 'A') },
    ];
  },
};
