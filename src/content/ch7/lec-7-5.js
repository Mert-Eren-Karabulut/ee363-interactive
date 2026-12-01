// Lecture 7-5 — Electromagnetic boundary conditions (Cheng pp. 329–330).
// The integral equations (7-54a…d) applied to a flat closed path abcda (tangential E, H) and to a shallow pillbox
// (normal D, B) at the interface z = 0; a_n2 = +a_z points from medium 2 into medium 1 (as in 3-9 and 6-10).
// All fields vary as cos ωt (the conditions hold at every instant); ∂B/∂t, ∂D/∂t through the path go as −sin ωt.
// Illustrative values (normalised): ε2 = 2ε1, μ2 = 3μ1, E1 = (0.55, 0, 0.85), H1 = (0.8, 0, 0.5); ρs and Js from sliders.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, carriers, chargeDots, mediaLayers, pillbox, pathABCD, W, D } from './_m-helpers.js';

const PX = -1.25; // centre of the path abcda
const QX = 1.35;  // centre of the pillbox
const H0 = 0.42;  // initial height Δh of the path
const EPS2 = 2, MU2 = 3; // ε2/ε1, μ2/μ1

function fields(p) {
  const E1 = V(0.55, 0, 0.85), H1 = V(0.8, 0, 0.5);
  const D1n = E1.z, D2n = D1n - p.rho;          // a_n2·(D1 − D2) = ρs   (units ε1)
  const E2 = V(E1.x, 0, D2n / EPS2);             // E1t = E2t
  const H2 = V(H1.x - p.Js, 0, H1.z / MU2);      // H1t − H2t = Js, B1n = B2n
  const D1 = E1.clone(), D2 = E2.clone().multiplyScalar(EPS2);
  const B1 = H1.clone(), B2 = H2.clone().multiplyScalar(MU2);
  return { E1, E2, H1, H2, D1, D2, B1, B2 };
}

export default {
  section: '7-5',
  title: 'Electromagnetic Boundary Conditions',
  statement: `To solve problems with contiguous regions of different constitutive parameters we need the conditions that $\\mathbf{E}$, $\\mathbf{D}$, $\\mathbf{B}$ and $\\mathbf{H}$ satisfy at the interfaces. They follow from the integral form of Maxwell's equations (7-54a–d), assumed to hold for regions containing discontinuous media, applied as in Sections 3-9 and 6-10:

- a flat closed path with its top and bottom sides in the two media (curl equations) → **tangential** components,
- a shallow pillbox with its faces in the two media (divergence equations) → **normal** components.

Medium 1 is on top, medium 2 below; $\\mathbf{a}_{n2}$ is the outward unit normal from medium 2. The fields oscillate in time: the conditions hold at every instant.`,
  keyEquations: [
    { tex: 'E_{1t}=E_{2t}\\quad(\\mathrm{V/m})', note: 'Eq. (7-66a), from (7-54a)' },
    { tex: '\\mathbf{a}_{n2}\\times(\\mathbf{H}_1-\\mathbf{H}_2)=\\mathbf{J}_s\\quad(\\mathrm{A/m})', note: 'Eq. (7-66b), from (7-54b)' },
    { tex: '\\mathbf{a}_{n2}\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)=\\rho_s\\quad(\\mathrm{C/m^2})', note: 'Eq. (7-66c), from (7-54c)' },
    { tex: 'B_{1n}=B_{2n}\\quad(\\mathrm{T})', note: 'Eq. (7-66d), from (7-54d)' },
  ],
  params: [
    { id: 'rho', label: '\\rho_s', min: -0.8, max: 0.8, step: 0.02, value: 0.5, hint: 'surface charge, in units of ε₁E₁' },
    { id: 'Js', label: 'J_s', min: -0.8, max: 0.8, step: 0.02, value: 0.4, hint: 'surface current along a_y, in units of H₁' },
    animParam,
  ],
  camera: { position: [0.9, -6.5, 1.6], target: [0, 0, -0.05] },

  build(k, p) {
    const f = fields(p);
    const { media, normal, mlabels } = mediaLayers(k, {
      label1: '\\text{Medium 1: }\\epsilon_1,\\mu_1,\\sigma_1',
      label2: '\\text{Medium 2: }\\epsilon_2,\\mu_2,\\sigma_2',
    });
    const osc = [];   // [arrow, kind] with kind 'c' (∝ cos ωt) or 's' (∝ −sin ωt, the time derivatives)
    const A = (at, vec, color, o, kind = 'c') => { const a = oscArrow(k, at, vec, color, { head: 0.16, shaft: 0.026, minLabel: 0.18, ...o }); osc.push([a, kind]); return a.obj; };

    // ── path abcda and the fields along it ──
    const path = pathABCD(k, PX, { w: 0.9, h: H0 });
    let hFrac = 1;
    path.obj.userData.setH = (h) => { path.setH(h); hFrac = h / H0; };
    const P = V(PX - 0.2, 0, 0);
    const sE = 1.1;
    const E = k.group(
      A(P.clone().add(V(0, 0, 0.02)), f.E1.clone().multiplyScalar(sE), COLORS.E, { seg: 1, label: '\\mathbf{E}_1' }),
      A(P.clone().add(V(0, 0, -0.02)), f.E2.clone().multiplyScalar(sE), COLORS.E, { seg: -1, label: '\\mathbf{E}_2', labelTail: true }),
    );
    const Et = k.group(
      A(P.clone().add(V(0, 0, 0.09)), V(sE * f.E1.x, 0, 0), '#d9480f', { seg: 1, label: 'E_{1t}', head: 0.12, shaft: 0.018, labelOffset: [8, 12] }),
      A(P.clone().add(V(0, 0, -0.09)), V(sE * f.E2.x, 0, 0), '#d9480f', { seg: 1, label: 'E_{2t}', head: 0.12, shaft: 0.018, labelOffset: [8, -12] }),
    );
    const sH = 1.0;
    const H = k.group(
      A(P.clone().add(V(0, 0, 0.02)), f.H1.clone().multiplyScalar(sH), COLORS.H, { seg: 1, label: '\\mathbf{H}_1' }),
      A(P.clone().add(V(0, 0, -0.02)), f.H2.clone().multiplyScalar(sH), COLORS.H, { seg: -1, label: '\\mathbf{H}_2', labelTail: true }),
    );
    const Ht = k.group(
      A(P.clone().add(V(0, 0, 0.09)), V(sH * f.H1.x, 0, 0), '#0b7285', { seg: 1, label: 'H_{1t}', head: 0.12, shaft: 0.018, labelOffset: [8, 12] }),
      Math.abs(f.H2.x) > 0.02 ? A(P.clone().add(V(0, 0, -0.09)), V(sH * f.H2.x, 0, 0), '#0b7285', { seg: 1, label: 'H_{2t}', head: 0.12, shaft: 0.018, labelOffset: [8, -12] }) : null,
    );
    // ∂B/∂t (or ∂D/∂t) through the path, along a_y; their flux shrinks with the area Δw·Δh
    const flux = (color, label) => {
      const arr = [-0.28, 0, 0.28].map((dx, i) => oscArrow(k, [PX + dx + 0.05, 0, 0], [0, 1.1, 0], color, { centred: true, head: 0.15, shaft: 0.024, minLabel: 0.25, label: i === 2 ? label : undefined, labelOffset: [12, 6] }));
      return { obj: k.group(...arr.map((a) => a.obj)), set: (s) => arr.forEach((a) => a.set(s * hFrac)) };
    };
    const dB = flux(COLORS.B, '\\partial\\mathbf{B}/\\partial t');
    const dD = flux(COLORS.D, '\\partial\\mathbf{D}/\\partial t');

    // ── surface current Js along a_y (carriers on the interface) ──
    const jsLines = [];
    for (let x = -W + 0.4; x < W - 0.2; x += 0.55) jsLines.push(carriers(k, [[x, -D, 0.012], [x, D, 0.012]], { spacing: 0.36, size: 0.032 }));
    const Js = Math.abs(p.Js) < 0.02
      ? k.group(k.label([W - 0.5, -D, 0], '\\mathbf{J}_s=0', { color: COLORS.J, offset: [0, -16] }))
      : k.group(...jsLines.map((c) => c.obj), A([PX + 1.2, -0.75, 0.03], [0, 0.65 * Math.sign(p.Js), 0], COLORS.J, { label: '\\mathbf{J}_s', head: 0.15, shaft: 0.024 }));

    // ── pillbox and the normal components ──
    const pill = pillbox(k, QX, { r: 0.42, h: 0.28 });
    const Q = V(QX - 0.12, 0, 0);
    const sD = 0.9, hp = 0.14;
    const Dv = k.group(
      A(Q.clone().add(V(0, 0, hp)), f.D1.clone().multiplyScalar(sD), COLORS.D, { seg: 1, label: '\\mathbf{D}_1' }),
      A(Q.clone().add(V(0, 0, -hp)), f.D2.clone().multiplyScalar(sD), COLORS.D, { seg: -1, label: '\\mathbf{D}_2', labelTail: true }),
    );
    const Dn = k.group(
      A(V(QX + 0.75, 0, hp), V(0, 0, sD * f.D1.z), '#9c3604', { seg: 1, label: 'D_{1n}', head: 0.12, shaft: 0.018, labelOffset: [24, 0] }),
      Math.abs(f.D2.z) > 0.02 ? A(V(QX + 0.75, 0, -hp), V(0, 0, sD * f.D2.z), '#9c3604', { seg: -1, label: 'D_{2n}', head: 0.12, shaft: 0.018, labelOffset: [24, 0], labelTail: true }) : null,
    );
    const sB = 0.55;
    const Bv = k.group(
      A(Q.clone().add(V(0, 0, hp)), f.B1.clone().multiplyScalar(sB), COLORS.B, { seg: 1, label: '\\mathbf{B}_1' }),
      A(Q.clone().add(V(0, 0, -hp)), f.B2.clone().multiplyScalar(sB), COLORS.B, { seg: -1, label: '\\mathbf{B}_2', labelTail: true }),
    );
    const Bn = k.group(
      A(V(QX + 0.75, 0, hp), V(0, 0, sB * f.B1.z), '#1864ab', { seg: 1, label: 'B_{1n}', head: 0.12, shaft: 0.018, labelOffset: [24, 0] }),
      A(V(QX + 0.75, 0, -hp), V(0, 0, sB * f.B2.z), '#1864ab', { seg: -1, label: 'B_{2n}', head: 0.12, shaft: 0.018, labelOffset: [24, 0], labelTail: true }),
    );
    // surface charge ρs on the interface
    const qpts = [];
    for (let x = -W + 0.3; x < W - 0.1; x += 0.4) for (const y of [-0.7, -0.2, 0.3, 0.8]) qpts.push([x, y, 0.01]);
    const qd = chargeDots(k, qpts, { r: 0.035 });
    const rho = k.group(qd.obj, k.label([W - 0.35, -D, 0], '\\rho_s', { color: COLORS.pos, offset: [0, 16] }));

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), c = Math.cos(ph), s = -Math.sin(ph);
      for (const [a, kind] of osc) a.set(kind === 'c' ? c : s);
      dB.set(p.anim ? s : 1); dD.set(p.anim ? s : 1);
      qd.set(Math.min(1, Math.abs(p.rho) / 0.5) * Math.sign(p.rho || 0) * c);
      for (const j of jsLines) j.set(0.12 * Math.sign(p.Js) * Math.sin(ph));
    });

    return { media, normal, mlabels, path: path.obj, E, Et, dB: dB.obj, H, Ht, dD: dD.obj, Js, pill, Dv, Dn, Bv, Bn, rho };
  },

  steps: [
    {
      title: 'Two media and the integral equations',
      text: 'Boundary conditions are derived by applying the integral form of Maxwell\'s equations (7-54a, b, c, d) to a small region at the interface of two media, in the same manner as for the static fields in Sections 3-9 and 6-10. $\\mathbf{a}_{n2}$ is the outward unit normal from medium 2.',
      show: ['media', 'mlabels', 'normal'],
    },
    {
      title: 'Flat closed path: tangential $\\mathbf{E}$',
      text: 'Apply Eq. (7-54a) to the flat closed path $abcda$: top side $ab$ in medium 1, bottom side $cd$ in medium 2, both of length $\\Delta w$. Unlike the static case, a time-varying magnetic flux $\\partial\\mathbf{B}/\\partial t$ passes through the area bounded by the path.',
      math: '\\oint_{abcda}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}',
      show: ['media', 'normal', 'path', 'E', 'Et', 'dB'],
      view: { position: [-3.5, -3.3, 1.3], target: [-1.05, 0, -0.02] },
      onEnter({ layers }) { layers.path.userData.setH(H0); },
    },
    {
      title: 'Let $\\Delta h\\to0$',
      text: 'As the height of the path approaches zero, the area bounded by it approaches zero and the surface integral of $\\partial\\mathbf{B}/\\partial t$ vanishes (watch the flux arrows shrink). Only the two sides $\\Delta w$ remain: the same result as Eq. (3-118) for static electric fields.',
      math: '\\begin{aligned}&E_{1t}\\Delta w-E_{2t}\\Delta w=0\\\\ &E_{1t}=E_{2t}\\quad(\\mathrm{V/m})\\qquad(7\\text{-}66a)\\end{aligned}',
      onEnter({ layers, k, animate }) {
        const set = layers.path.userData.setH;
        if (!animate) { set(0.05); return; }
        k.tween(1.8, (u) => set(H0 - (H0 - 0.05) * u));
      },
    },
    {
      title: 'Tangential $\\mathbf{H}$ (7-66b)',
      text: 'Apply Eq. (7-54b) to the same path. As $\\Delta h\\to0$ the surface integral of $\\partial\\mathbf{D}/\\partial t$ vanishes too, but a surface current $\\mathbf{J}_s$ flowing in the interface still crosses the path. The result is the same as Eq. (6-111) for static magnetic fields. Try the $J_s$ slider.',
      math: '\\mathbf{a}_{n2}\\times(\\mathbf{H}_1-\\mathbf{H}_2)=\\mathbf{J}_s\\quad(\\mathrm{A/m})',
      show: ['media', 'normal', 'path', 'H', 'Ht', 'dD', 'Js'],
      view: { position: [-3.5, -3.3, 1.3], target: [-1.05, 0, -0.02] },
      onEnter({ layers, k, animate }) {
        const set = layers.path.userData.setH;
        if (!animate) { set(0.05); return; }
        set(H0);
        k.tween(2.2, (u) => set(H0 - (H0 - 0.05) * Math.max(0, (u - 0.25) / 0.75)));
      },
    },
    {
      title: 'Pillbox: normal $\\mathbf{D}$ (7-66c)',
      text: 'Apply Eq. (7-54c) to a shallow pillbox with its faces $\\Delta S$ in the two media. As its height goes to zero only the faces contribute, and the enclosed charge is the surface charge $\\rho_s\\Delta S$. Same as Eq. (3-121a). Try the $\\rho_s$ slider.',
      math: '\\mathbf{a}_{n2}\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)=\\rho_s\\quad(\\mathrm{C/m^2})',
      show: ['media', 'normal', 'pill', 'Dv', 'Dn', 'rho'],
      view: { position: [2.4, -5.4, 1.3], target: [1.1, 0, 0] },
    },
    {
      title: 'Normal $\\mathbf{B}$ (7-66d)',
      text: 'Apply Eq. (7-54d) to the same pillbox. There are no magnetic charges, so the normal component of $\\mathbf{B}$ is continuous; the same as Eq. (6-107) for static magnetic fields, because we start from the same divergence equation.',
      math: 'B_{1n}=B_{2n}\\quad(\\mathrm{T})',
      show: ['media', 'normal', 'pill', 'Bv', 'Bn'],
      view: { position: [2.4, -5.4, 1.3], target: [1.1, 0, 0] },
    },
    {
      title: 'Four general statements',
      text: '- **1.** The tangential component of an $\\mathbf{E}$ field is continuous across an interface.\n- **2.** The tangential component of an $\\mathbf{H}$ field is discontinuous across an interface where a surface current exists, the amount of discontinuity being determined by Eq. (7-66b).\n- **3.** The normal component of a $\\mathbf{D}$ field is discontinuous across an interface where a surface charge exists, the amount of discontinuity being determined by Eq. (7-66c).\n- **4.** The normal component of a $\\mathbf{B}$ field is continuous across an interface.',
      show: ['media', 'mlabels', 'normal', 'E', 'Et', 'pill', 'Dv', 'rho'],
      view: 'home',
      onEnter({ layers }) { layers.path.userData.setH(0.05); },
    },
    {
      title: 'They are not independent',
      text: 'The two divergence equations can be derived from the two curl equations and the equation of continuity. Hence, in the time-varying case, the condition on tangential $\\mathbf{E}$ (7-66a) is equivalent to that on normal $\\mathbf{B}$ (7-66d), and the condition on tangential $\\mathbf{H}$ (7-66b) is equivalent to that on normal $\\mathbf{D}$ (7-66c). Specifying both tangential $\\mathbf{E}$ and normal $\\mathbf{B}$ at a boundary would be redundant and, if we are not careful, could result in contradictions.',
      math: '\\begin{aligned}&(7\\text{-}66a)\\;\\Leftrightarrow\\;(7\\text{-}66d)\\\\ &(7\\text{-}66b)\\;\\Leftrightarrow\\;(7\\text{-}66c)\\end{aligned}',
      show: ['media', 'mlabels', 'normal', 'H', 'Ht', 'Js', 'pill', 'Bv'],
    },
  ],

  results(p) {
    const f = fields(p);
    return [
      { label: 'E_{1t}=E_{2t}', value: `${fmt(f.E1.x)}` },
      { label: 'D_{1n}-D_{2n}=\\rho_s', value: `${fmt(f.D1.z)}-(${fmt(f.D2.z)})=${fmt(f.D1.z - f.D2.z)}` },
      { label: 'H_{1t}-H_{2t}=J_s', value: `${fmt(f.H1.x)}-(${fmt(f.H2.x)})=${fmt(f.H1.x - f.H2.x)}` },
      { label: 'B_{1n}=B_{2n}', value: `${fmt(f.B1.z)}` },
    ];
  },
};
