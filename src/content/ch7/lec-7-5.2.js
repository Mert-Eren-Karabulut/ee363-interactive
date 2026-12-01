// Lecture 7-5.2 — Interface between a dielectric and a perfect conductor (Cheng pp. 331–332, Table 7-4, Fig. 7-8).
// Medium 1 (dielectric) above a gently curved surface z = f(x) of medium 2 (perfect conductor); a_n2 is the outward
// normal from the conductor. ρs ∝ cos ωt: E1 is normal to the surface and flips between pointing away from it
// (ρs > 0, Fig. 7-8a) and into it (ρs < 0, Fig. 7-8b). Js ∝ sin ωt along a_y: H1 = Js × a_n2 is tangential (Fig. 7-8c).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, carriers, chargeDots, profileSolid, W, D, T } from './_m-helpers.js';

const AMP = 0.28;
const f = (x) => AMP * Math.cos((Math.PI * x) / W);            // conductor surface
const fp = (x) => -AMP * (Math.PI / W) * Math.sin((Math.PI * x) / W);
const nrm = (x) => V(-fp(x), 0, 1).normalize();                   // a_n2 (outward from medium 2)
const tan = (x) => V(1, 0, fp(x)).normalize();                    // tangent in the xz-plane (= a_y × a_n2)
const S = (x, y = 0, up = 0) => V(x, y, f(x)).addScaledVector(nrm(x), up);

const TABLE = '\\begin{array}{l|l}\\text{Medium 1}&\\text{Medium 2}\\\\\\hline E_{1t}=0&E_{2t}=0\\\\ \\mathbf{a}_{n2}\\times\\mathbf{H}_1=\\mathbf{J}_s&H_{2t}=0\\\\ \\mathbf{a}_{n2}\\cdot\\mathbf{D}_1=\\rho_s&D_{2n}=0\\\\ B_{1n}=0&B_{2n}=0\\end{array}';

export default {
  section: '7-5.2',
  title: 'Interface between a Dielectric and a Perfect Conductor',
  statement: `A **perfect conductor** has an infinite conductivity. In its interior the electric field is zero, and in a time-varying situation $\\mathbf{B}$ and $\\mathbf{H}$ are zero too; any charges reside on the surface. At an interface between a lossless dielectric (medium 1) and a perfect conductor (medium 2) the general conditions (7-66a–d) reduce to those of **Table 7-4**, where $\\mathbf{a}_{n2}$ is the outward normal **from medium 2**.

The surface charge $\\rho_s$ and surface current $\\mathbf{J}_s$ oscillate in time: watch $\\mathbf{E}_1$ stay normal and $\\mathbf{H}_1$ stay tangential to the conductor surface (Fig. 7-8).`,
  keyEquations: [
    { tex: 'E_{1t}=0,\\qquad E_{2t}=0', note: 'Eq. (7-68a): medium 1 side, medium 2 side' },
    { tex: '\\mathbf{a}_{n2}\\times\\mathbf{H}_1=\\mathbf{J}_s,\\qquad H_{2t}=0', note: 'Eq. (7-68b)' },
    { tex: '\\mathbf{a}_{n2}\\cdot\\mathbf{D}_1=\\rho_s,\\qquad D_{2n}=0', note: 'Eq. (7-68c)' },
    { tex: 'B_{1n}=0,\\qquad B_{2n}=0', note: 'Eq. (7-68d)' },
    { tex: '|\\mathbf{E}_1|=E_{1n}=\\frac{\\rho_s}{\\epsilon_1}', note: 'Eq. (7-69): $\\mathbf{E}_1$ normal to the conductor surface' },
    { tex: '|\\mathbf{H}_1|=|\\mathbf{H}_{1t}|=|\\mathbf{J}_s|', note: 'Eq. (7-70): $\\mathbf{H}_1$ tangential, direction from (7-68b)' },
  ],
  params: [animParam],
  camera: { position: [0.9, -6.4, 2.1], target: [0, 0, 0] },

  build(k, p) {
    const media = k.group(
      profileSolid(k, { x0: -W, x1: W, bottom: (x) => f(x) + 0.03, top: () => T, y0: -D, y1: D }, { color: '#b7cfee', opacity: 0.4, side: 'back', edges: '#9fb6d3', order: 0 }),
      profileSolid(k, { x0: -W, x1: W, bottom: () => -T, top: f, y0: -D, y1: D }, { color: COLORS.conductor, metal: true, edges: '#868e96' }),
      k.label([-W + 1.05, -D, T - 0.25], '\\text{Medium 1 (dielectric): }\\epsilon_1', { color: '#1c4f8a' }),
      k.label([-W + 1.15, -D, -T + 0.25], '\\text{Medium 2 (perfect conductor)}', { color: '#343a40' }),
    );
    const inside = k.group(k.label([0.2, -D, -0.85], '\\mathbf{E}_2=0,\\ \\mathbf{H}_2=0,\\ \\mathbf{D}_2=0,\\ \\mathbf{B}_2=0', { color: '#212529', size: 19 }));

    // a_n2 at a few points of the curved surface
    const an2 = k.group(...[-1.7, 0, 1.7].map((x, i) => k.arrow(S(x, -0.55, 0.01), nrm(x).multiplyScalar(0.6), { color: COLORS.normal, head: 0.14, shaft: 0.018, label: i === 0 ? '\\mathbf{a}_{n2}' : undefined })));

    // surface charge (∝ cos ωt) and E1 normal to the surface
    const qp = [];
    for (let x = -W + 0.25; x < W - 0.1; x += 0.36) for (const y of [-0.75, -0.3, 0.15, 0.6]) qp.push(S(x, y, 0.035));
    const qd = chargeDots(k, qp, { r: 0.04 });
    const rho = k.group(qd.obj, k.label(S(W - 0.3, -D, 0), '\\rho_s', { color: COLORS.pos, offset: [0, 18] }));
    const Ea = [-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((x, i) => oscArrow(k, S(x, 0, 0.05), nrm(x).multiplyScalar(0.85), COLORS.E, { seg: 1, head: 0.17, shaft: 0.026, minLabel: 0.25, label: i === 4 ? '\\mathbf{E}_1' : undefined, labelOffset: [14, 0] }));
    const E1 = k.group(...Ea.map((a) => a.obj));

    // surface current Js = a_y Js (∝ sin ωt) and H1 = Js × a_n2, tangential, just above the surface
    const jl = [];
    for (let x = -W + 0.45; x < W - 0.2; x += 0.6) jl.push(carriers(k, [S(x, -D, 0.02), S(x, D, 0.02)], { spacing: 0.33, size: 0.034 }));
    const JsA = oscArrow(k, S(0.95, -0.5, 0.05), [0, 0.7, 0], COLORS.J, { head: 0.15, shaft: 0.024, minLabel: 0.2, label: '\\mathbf{J}_s', labelOffset: [12, 4] });
    const Js = k.group(...jl.map((c) => c.obj), JsA.obj);
    const Ha = [-1.5, -0.3, 0.9, 2.0].map((x, i) => oscArrow(k, S(x, 0.0, 0.16), tan(x).multiplyScalar(0.8), COLORS.H, { centred: true, head: 0.17, shaft: 0.026, minLabel: 0.25, label: i === 1 ? '\\mathbf{H}_1' : undefined, labelOffset: [0, 14] }));
    const H1 = k.group(...Ha.map((a) => a.obj));

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), c = Math.cos(ph), s = p.anim ? Math.sin(ph) : 1;
      qd.set(c);
      for (const a of Ea) a.set(c);
      JsA.set(s);
      for (const a of Ha) a.set(s);
      for (const j of jl) j.set(-0.15 * Math.cos(ph));
    });

    return { media, inside, an2, rho, E1, Js, H1 };
  },

  steps: [
    {
      title: 'A perfect conductor',
      text: 'A perfect conductor has an infinite conductivity. Good conductors such as silver, copper, gold and aluminum have conductivities of the order of $10^7$ S/m (Appendix B-4). Superconductors, at cryogenic temperatures, have essentially infinite conductivities (in excess of $10^{20}$ S/m). To simplify the analytical solution of field problems, good conductors are often considered perfect conductors in regard to boundary conditions.',
      math: '\\sigma_2\\to\\infty',
      show: ['media'],
    },
    {
      title: 'No fields inside',
      text: 'In the interior of a perfect conductor the electric field is zero (otherwise it would produce an infinite current density), and any charges reside on the surface only. The interrelationship between $(\\mathbf{E},\\mathbf{D})$ and $(\\mathbf{B},\\mathbf{H})$ through Maxwell\'s equations ensures that $\\mathbf{B}$ and $\\mathbf{H}$ are also zero in the interior in a *time-varying* situation. (In the static case a steady current produces a static magnetic field that does not affect the electric field, so $\\mathbf{B}$ and $\\mathbf{H}$ need not be zero.)',
      math: '\\mathbf{E}_2=0,\\quad\\mathbf{H}_2=0,\\quad\\mathbf{D}_2=0,\\quad\\mathbf{B}_2=0',
      add: ['inside'],
    },
    {
      title: 'Table 7-4',
      text: 'With all fields zero in medium 2, Eqs. (7-66a–d) reduce to Eqs. (7-68a–d). When applying (7-68b) and (7-68c), the reference unit normal must be the **outward normal from medium 2**, $\\mathbf{a}_{n2}$, to avoid an error in sign.',
      math: TABLE,
      show: ['media', 'an2'],
    },
    {
      title: '$\\mathbf{E}$ is normal to the conductor',
      text: 'From (7-68a) and (7-68c), $\\mathbf{E}$ is normal to the conductor surface, and points away from (into) it when the surface charges are positive (negative): Figs. 7-8(a) and 7-8(b). Watch the arrows flip as $\\rho_s$ changes sign (red: positive, blue: negative).',
      math: '|\\mathbf{E}_1|=E_{1n}=\\frac{\\rho_s}{\\epsilon_1}\\qquad(7\\text{-}69)',
      show: ['media', 'rho', 'E1'],
    },
    {
      title: '$\\mathbf{H}$ is tangential',
      text: 'Similarly, (7-68b) and (7-68d) show that $\\mathbf{H}_1$ is tangential to the interface, with a magnitude equal to that of the surface current density. Its direction follows from (7-68b), $\\mathbf{a}_{n2}\\times\\mathbf{H}_1=\\mathbf{J}_s$: Fig. 7-8(c).',
      math: '|\\mathbf{H}_1|=|\\mathbf{H}_{1t}|=|\\mathbf{J}_s|\\qquad(7\\text{-}70)',
      show: ['media', 'an2', 'Js', 'H1'],
      view: { position: [3.4, -5.2, 2.6], target: [0, 0, 0] },
    },
    {
      title: 'Finite conductivity: no surface current',
      text: 'As mentioned in Section 6-10, currents in media with finite conductivities are expressed by volume current densities, and the surface current density for currents through an infinitesimal thickness is zero. Then (7-66b) leads to the condition that the tangential component of $\\mathbf{H}$ is continuous across an interface with a conductor having a finite conductivity.',
      math: 'H_{1t}=H_{2t}\\qquad(\\sigma_2\\ \\text{finite})',
      show: ['media', 'an2'],
      view: 'home',
    },
    {
      title: 'Why boundary conditions matter',
      text: 'General solutions of Maxwell\'s equations carry little meaning until they are adapted to physical problems, each with a given region and associated boundary conditions. Maxwell\'s equations are partial differential equations; their solutions contain integration constants that are determined from the boundary conditions, so that each solution is unique for each given problem.',
      show: ['media', 'rho', 'E1', 'Js', 'H1'],
    },
  ],
};
