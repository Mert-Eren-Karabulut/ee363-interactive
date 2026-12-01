// Lecture 7-2.4 — A moving circuit in a time-varying magnetic field: E' = E + u×B, general Faraday law,
// derivation of dΦ/dt for a moving contour (Fig. 7-5), V' = −dΦ/dt, Examples 7-2 / 7-3 revisited.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { TAU, dynArrow, ring, gridXY, uniformB, railGeometry, sweptArea, faradayDisk, COPPER } from './_f-helpers.js';

const UXB = '#7048e8';

// Fig. 7-5: contour C1 at time t, C2 at t + Δt
const R1 = 1.0, R2 = 1.18;
const SH = V(0.35, 0, 0.75);           // u Δt (translation of the centre)
const TILT = 0.18;                      // C2 is also tilted a little (rotation / distortion)
const c1 = (t) => V(R1 * Math.cos(t), R1 * Math.sin(t), 0);
const c2 = (t) => V(R2 * Math.cos(t), R2 * Math.sin(t) * Math.cos(TILT), R2 * Math.sin(t) * Math.sin(TILT)).add(SH);

/** Ruled surface between two closed curves given as parametric functions (side surface S3). */
function band(k, f1, f2, opts) {
  const n = 96, pos = [];
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n, b = (TAU * (i + 1)) / n;
    const p = [f1(a), f1(b), f2(b), f2(a)];
    pos.push(...[p[0], p[1], p[2], p[0], p[2], p[3]].flatMap((q) => [q.x, q.y, q.z]));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return k.mesh(geo, opts);
}

/** Flat surface spanned by a closed curve (fan from its centroid). */
function cap(k, f, c, opts) {
  const n = 96, pos = [];
  for (let i = 0; i < n; i++) {
    const a = f((TAU * i) / n), b = f((TAU * (i + 1)) / n);
    pos.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return k.mesh(geo, opts);
}

const curvePts = (f, n = 120) => Array.from({ length: n + 1 }, (_, i) => f((TAU * i) / n));

export default {
  section: '7-2.4',
  title: 'A Moving Circuit in a Time-Varying Magnetic Field',
  statement: `When a conducting circuit moves (translation, rotation, distortion) in a magnetic field that also changes with time, both effects induce an emf: a **transformer emf** due to $\\partial\\mathbf{B}/\\partial t$ and a **motional emf** due to the motion in $\\mathbf{B}$. Their sum is again $-d\\Phi/dt$.

The animated loop moves, turns and changes size while $\\mathbf{B}=\\mathbf{a}_zB(t)$ changes (slowed down).`,
  keyEquations: [
    { tex: '\\mathbf{F}=q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B})', note: "Eq. (7-31), Lorentz's force equation (laboratory observer)" },
    { tex: "\\mathbf{E}'=\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B}", note: 'Eq. (7-32), field seen by an observer moving with $q$' },
    { tex: "\\oint_C\\mathbf{E}'\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}+\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})", note: "Eq. (7-34), general form of Faraday's law: transformer emf + motional emf" },
    { tex: 'ds_3=d\\boldsymbol{\\ell}\\times\\mathbf{u}\\,\\Delta t', note: 'Eq. (7-38), element of the side surface swept by $C$' },
    { tex: '\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}-\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}', note: 'Eq. (7-41)' },
    { tex: "\\mathcal{V}'=\\oint_C\\mathbf{E}'\\cdot d\\boldsymbol{\\ell}", note: 'Eq. (7-42), emf induced in circuit $C$ measured in the moving frame' },
    { tex: "\\mathcal{V}'=-\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=-\\frac{d\\Phi}{dt}\\quad(\\mathrm{V})", note: 'Eq. (7-43)' },
  ],
  camera: { position: [3.6, -5.0, 2.6], target: [0, 0, 0.35] },

  build(k) {
    // ── Lorentz force / moving observer ──
    const Q = V(0, 0, 0.3), u = V(0.9, 0, 0), Bv = V(0, 0, 0.8), Ev = V(0.15, 0.25, 0.45);
    const uxb = u.clone().cross(Bv); // (0, −0.72, 0)
    const Ep = Ev.clone().add(uxb);
    const lorentz = k.group(
      k.charge(Q, 1, { r: 0.1 }),
      k.arrow(Q, u, { color: COLORS.u, label: '\\mathbf{u}', head: 0.15, shaft: 0.024 }),
      k.arrow(Q, Bv, { color: COLORS.B, label: '\\mathbf{B}', head: 0.15, shaft: 0.024 }),
      k.arrow(Q, Ev, { color: COLORS.E, label: '\\mathbf{E}', head: 0.15, shaft: 0.024, labelOffset: [-14, 6] }),
      k.arrow(Q, uxb, { color: UXB, label: '\\mathbf{u}\\times\\mathbf{B}', head: 0.15, shaft: 0.024, labelOffset: [-30, -6] }),
      k.arrow(Q, Ep, { color: COLORS.D, label: "\\mathbf{E}'=\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B}", head: 0.17, shaft: 0.03, labelOffset: [-70, 0] }),
      k.line([Q.clone().add(Ev), Q.clone().add(Ep)], { color: '#868e96', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([Q.clone().add(uxb), Q.clone().add(Ep)], { color: '#868e96', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
    );

    // ── time-varying B and the moving loop ──
    const Bpts = gridXY(-1.6, 1.6, 5, -1.4, 1.4, 4, -0.6);
    const Barr = Bpts.map(() => dynArrow(k, COLORS.B, { shaft: 0.022, head: 0.15 }));
    const Bt = k.group(...Barr.map((a) => a.obj), k.label([1.6, 1.4, 0.5], '\\mathbf{B}(t)', { color: COLORS.B, offset: [14, 10] }));

    const loopPts = ring(1, 0, 96);
    const loopGeo = k.group(
      k.tube(loopPts, { radius: 0.03, color: COPPER, closed: true }),
      k.disk([0, 0, 0], 1, [0, 0, 1], { color: COLORS.gauss, opacity: 0.22 }),
      ...[0.4, 3.5].map((t) => k.arrow(V(Math.cos(t), Math.sin(t), 0), V(-Math.sin(t), Math.cos(t), 0).multiplyScalar(0.35), { color: COLORS.diff, head: 0.12, shaft: 0.018 })),
      k.arrow([0, 0, 0], [0, 0, 0.6], { color: COLORS.normal, head: 0.12, shaft: 0.02, label: 'd\\mathbf{s}' }),
    );
    const loopObj = k.group(loopGeo);
    const uL = dynArrow(k, COLORS.u, { shaft: 0.03, head: 0.17, label: '\\mathbf{u}' });
    const moving = k.group(loopObj, uL.obj, k.label([0, 0, -0.9], '\\text{transformer emf}+\\text{motional emf}', { color: '#333', size: 15 }));

    // ── Fig. 7-5 ──
    const C1 = k.line(curvePts(c1), { color: COLORS.amp, width: 3.5, dashed: true, dash: 0.09, gap: 0.06 });
    const C2 = k.line(curvePts(c2), { color: COLORS.amp, width: 3.5 });
    const cen2 = SH.clone();
    const tA = -0.45; // where u Δt, dℓ and ds3 are drawn
    const pA = c1(tA), pB = c2(tA), dlA = V(-Math.sin(tA), Math.cos(tA), 0);
    const fig = k.group(
      C1, C2,
      k.label(c1(2.5), 'C_1\\ (t)', { color: COLORS.amp, offset: [-36, -6] }),
      k.label(c2(2.2), 'C_2\\ (t+\\Delta t)', { color: COLORS.amp, offset: [-52, 8] }),
      k.arrow(pA, pB.clone().sub(pA), { color: COLORS.u, head: 0.12, shaft: 0.018, label: '\\mathbf{u}\\Delta t', labelOffset: [26, 0] }),
      k.arrow(pA, dlA.clone().multiplyScalar(0.32), { color: COLORS.diff, head: 0.1, shaft: 0.016, label: 'd\\boldsymbol{\\ell}', labelOffset: [-4, -16] }),
      k.arrow([-0.2, 0.3, -1.0], [0, 0, 2.4], { color: COLORS.B, head: 0.16, shaft: 0.026, label: '\\mathbf{B}' }),
    );
    const S12 = k.group(
      cap(k, c1, V(0, 0, 0), { color: COLORS.gauss, opacity: 0.22 }),
      cap(k, c2, cen2, { color: COLORS.gauss, opacity: 0.22 }),
      k.label(c1(3.6).multiplyScalar(0.6), 'S_1', { color: COLORS.gauss }),
      k.label(c2(3.4).sub(cen2).multiplyScalar(0.55).add(cen2), 'S_2', { color: COLORS.gauss }),
      k.arrow([0.25, -0.35, 0], [0, 0, 0.5], { color: COLORS.normal, head: 0.11, shaft: 0.018, label: 'd\\mathbf{s}_1', labelOffset: [18, 0] }),
      k.arrow(cen2.clone().add(V(0.25, -0.35, -0.06)), V(0, -Math.sin(TILT), Math.cos(TILT)).multiplyScalar(0.5), { color: COLORS.normal, head: 0.11, shaft: 0.018, label: 'd\\mathbf{s}_2', labelOffset: [18, 0] }),
    );
    // side surface S3 and one element ds3 = dℓ × u Δt
    const ds3 = dlA.clone().multiplyScalar(0.32).cross(pB.clone().sub(pA));
    const el = [pA, pA.clone().addScaledVector(dlA, 0.32), c2(tA + 0.32 / R1), pB];
    const elGeo = new THREE.BufferGeometry();
    elGeo.setAttribute('position', new THREE.Float32BufferAttribute([el[0], el[1], el[2], el[0], el[2], el[3]].flatMap((q) => [q.x, q.y, q.z]), 3));
    elGeo.computeVertexNormals();
    const mid = el.reduce((a, q) => a.add(q), V()).multiplyScalar(0.25);
    const S3 = k.group(
      band(k, c1, c2, { color: '#74c0fc', opacity: 0.2 }),
      k.mesh(elGeo, { color: COLORS.diff, opacity: 0.75, polygonOffset: -1 }),
      k.arrow(mid, ds3.clone().normalize().multiplyScalar(0.55), { color: COLORS.diff, head: 0.12, shaft: 0.02, label: 'd\\mathbf{s}_3', labelOffset: [20, -4] }),
      k.label(c1(1.2).lerp(c2(1.2), 0.5), 'S_3', { color: '#1c7ed6', offset: [14, 0] }),
    );
    // outward normal on S1 (opposite to ds1) for the divergence theorem
    const outward = k.group(
      k.arrow([-0.35, 0.25, 0], [0, 0, -0.55], { color: '#c92a2a', head: 0.11, shaft: 0.018, label: '\\text{outward}=-d\\mathbf{s}_1', labelOffset: [0, -16] }),
    );

    // ── Example 7-2 revisited: rails, growing area h·u·t ──
    const H = 1.2;
    const rg = railGeometry(k, { H, L: 3.2, x0: 1.0 });
    const area = sweptArea(k, H);
    const railBs = uniformB(k, [0, 0, 1], gridXY(0.4, 2.8, 4, 0.2, 1.0, 2, -0.3), { scale: 0.55, opacity: 0.5 });
    const rails = k.group(rg.rails, rg.R, rg.bar, area.obj, railBs,
      k.label([0.6, 0.6, 0], '\\Phi=B_0(hut)', { color: COLORS.gauss }));
    rails.position.set(-1.4, -0.6, 0);

    // ── Example 7-3 revisited: Faraday disk, wedge of angle ωt ──
    const fd = faradayDisk(k, 1.1, { xT: -1.9 });
    const diskBs = k.group(...[0.6, 2.2, 3.9, 5.3].map((t) => k.arrow([1.45 * Math.cos(t), 1.45 * Math.sin(t), -0.6], [0, 0, 1.3], { color: COLORS.B, head: 0.14, shaft: 0.02, opacity: 0.7 })),
      k.label([1.45 * Math.cos(5.3), 1.45 * Math.sin(5.3), 0.75], '\\mathbf{B}=\\mathbf{a}_zB_0', { color: COLORS.B, offset: [30, 0] }));
    const disk = k.group(fd.fixed, fd.rotor, fd.radial, fd.wedge, diskBs,
      k.label([-0.4, -1.1, 0.06], '\\Phi=B_0(\\omega t)\\dfrac{b^2}{2}', { color: COLORS.gauss, offset: [-40, -40] }));

    // ── animation ──
    const q = new THREE.Quaternion(), ax = V(1, 0, 0);
    k.tick((dt, t) => {
      const w = (TAU * t) / 6;
      const b = 0.65 + 0.35 * Math.sin(w * 1.3);
      Barr.forEach((a, i) => a.set(Bpts[i], V(0, 0, 1.2 * b)));
      // moving loop: translation, rotation about x, change of size
      const cx = 0.6 * Math.sin(w), cz = 0.45 + 0.25 * Math.sin(2 * w), s = 0.85 + 0.15 * Math.sin(w + 1), ang = 0.35 * Math.sin(w);
      loopObj.position.set(cx, 0, cz);
      loopObj.quaternion.copy(q.setFromAxisAngle(ax, ang));
      loopObj.scale.set(s, s, s);
      const vx = 0.6 * Math.cos(w), vz = 0.5 * Math.cos(2 * w);
      uL.set(V(cx + 1.05 * s, 0, cz), V(vx, 0, vz).multiplyScalar(0.9));
      // rails
      const x = 0.35 + 2.6 * ((t / 5) % 1);
      rg.setBar(x); area.set(x);
      // disk
      fd.setAngle(((TAU * t) / 8) % TAU);
    });

    return { axes: k.axes({ length: 0.8, origin: [-1.9, -1.5, -0.6] }), lorentz, Bt, moving, fig, S12, S3, outward, rails, disk };
  },

  steps: [
    {
      title: "Lorentz's force and the moving observer",
      text: 'A charge $q$ moving with velocity $\\mathbf{u}$ where both $\\mathbf{E}$ and $\\mathbf{B}$ exist feels, as measured by a laboratory observer, the Lorentz force (7-31). To an observer moving with $q$ there is no apparent motion: the force is interpreted as caused by an electric field $\\mathbf{E}\'$ (7-32), or $\\mathbf{E}=\\mathbf{E}\'-\\mathbf{u}\\times\\mathbf{B}$ (7-33).',
      math: "\\mathbf{F}=q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B}),\\qquad\\mathbf{E}'=\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B}",
      show: ['lorentz'],
      view: { position: [3.0, -3.6, 2.0], target: [0.2, -0.2, 0.5] },
    },
    {
      title: "General form of Faraday's law",
      text: 'For a conducting circuit with contour $C$ and surface $S$ moving with velocity $\\mathbf{u}$ in a field $(\\mathbf{E},\\mathbf{B})$, use Eq. (7-33) in Eq. (7-2). The left side is the emf in the **moving** frame; the first term on the right is the **transformer emf** (time variation of $\\mathbf{B}$), the second the **motional emf** (motion of the circuit in $\\mathbf{B}$). The division between them depends on the frame of reference.',
      math: "\\boxed{\\oint_C\\mathbf{E}'\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}+\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})}\\qquad(7\\text{-}34)",
      show: ['axes', 'Bt', 'moving'],
      view: 'home',
    },
    {
      title: 'A moving contour (Fig. 7-5)',
      text: 'The contour moves from $C_1$ at time $t$ to $C_2$ at $t+\\Delta t$ in a changing $\\mathbf{B}$; the motion may include translation, rotation and distortion. The time rate of change of the flux through the contour:',
      math: '\\begin{aligned}\\frac{d\\Phi}{dt}&=\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}\\\\ &=\\lim_{\\Delta t\\to0}\\frac{1}{\\Delta t}\\Big[\\int_{S_2}\\mathbf{B}(t+\\Delta t)\\cdot d\\mathbf{s}_2-\\int_{S_1}\\mathbf{B}(t)\\cdot d\\mathbf{s}_1\\Big]\\qquad(7\\text{-}35)\\end{aligned}',
      show: ['axes', 'fig', 'S12'],
    },
    {
      title: 'Taylor expansion of B(t + Δt)',
      text: '$\\mathbf{B}(t+\\Delta t)=\\mathbf{B}(t)+\\frac{\\partial\\mathbf{B}(t)}{\\partial t}\\Delta t+\\text{H.O.T.}$ (7-36), the higher-order terms containing $(\\Delta t)^2$ and higher. Substituting in (7-35), with $\\mathbf{B}$ written for $\\mathbf{B}(t)$:',
      math: '\\begin{aligned}\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=&\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}\\\\ &+\\lim_{\\Delta t\\to0}\\frac{1}{\\Delta t}\\Big[\\int_{S_2}\\mathbf{B}\\cdot d\\mathbf{s}_2-\\int_{S_1}\\mathbf{B}\\cdot d\\mathbf{s}_1+\\text{H.O.T.}\\Big]\\qquad(7\\text{-}37)\\end{aligned}',
    },
    {
      title: 'The side surface S₃',
      text: 'In going from $C_1$ to $C_2$ the circuit covers a region bounded by $S_1$, $S_2$ and $S_3$. The side surface $S_3$ is the area swept out by the contour in $\\Delta t$; an element of it (pink) is spanned by $d\\boldsymbol{\\ell}$ and $\\mathbf{u}\\Delta t$:',
      math: 'd\\mathbf{s}_3=d\\boldsymbol{\\ell}\\times\\mathbf{u}\\,\\Delta t\\qquad(7\\text{-}38)',
      add: ['S3'],
      focus: ['S3', 'fig'],
    },
    {
      title: 'Divergence theorem for B',
      text: 'Apply the divergence theorem for $\\mathbf{B}$ at time $t$ to this region. **Outward** normals must be used, hence the minus sign on the $d\\mathbf{s}_1$ term (red arrow). With (7-38) and $\\nabla\\cdot\\mathbf{B}=0$ the flux through $S_3$ becomes a line integral around $C$:',
      math: '\\begin{aligned}&\\int_V\\nabla\\cdot\\mathbf{B}\\,dv=\\int_{S_2}\\!\\mathbf{B}\\cdot d\\mathbf{s}_2-\\int_{S_1}\\!\\mathbf{B}\\cdot d\\mathbf{s}_1+\\int_{S_3}\\!\\mathbf{B}\\cdot d\\mathbf{s}_3\\qquad(7\\text{-}39)\\\\ &\\int_{S_2}\\!\\mathbf{B}\\cdot d\\mathbf{s}_2-\\int_{S_1}\\!\\mathbf{B}\\cdot d\\mathbf{s}_1=-\\Delta t\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\qquad(7\\text{-}40)\\end{aligned}',
      add: ['outward'],
    },
    {
      title: "Faraday's law for a moving circuit",
      text: 'Combining (7-37) and (7-40) gives (7-41), the negative of the right side of (7-34). With the emf measured in the moving frame, $\\mathcal{V}\'=\\oint_C\\mathbf{E}\'\\cdot d\\boldsymbol{\\ell}$ (7-42), Faraday\u2019s law has the same form as for a stationary circuit — **it applies to a stationary circuit as well as a moving one.** The division into transformer and motional emf is not unique, but their sum always equals $-d\\Phi/dt$; a high-impedance voltmeter reads it.',
      math: "\\begin{gathered}\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}-\\oint_C(\\mathbf{u}\\times\\mathbf{B})\\cdot d\\boldsymbol{\\ell}\\qquad(7\\text{-}41)\\\\ \\boxed{\\mathcal{V}'=-\\frac{d}{dt}\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=-\\frac{d\\Phi}{dt}\\quad(\\mathrm{V})}\\qquad(7\\text{-}43)\\end{gathered}",
      show: ['axes', 'Bt', 'moving'],
    },
    {
      title: 'Example 7-2 again, with (7-43)',
      text: 'For the sliding bar of Fig. 7-3 the flux through the circuit grows with the area $h\\cdot ut$ (green). Eq. (7-43) gives the same open-circuit voltage as the flux-cutting calculation (7-25).',
      math: '\\Phi=\\int_S\\mathbf{B}\\cdot d\\mathbf{s}=B_0(hut),\\qquad V_0=-\\frac{d\\Phi}{dt}=-uB_0h\\quad(\\mathrm{V})',
      show: ['rails'],
      view: { position: [0.6, -3.4, 4.4], target: [0.2, 0, 0] },
    },
    {
      title: 'Example 7-3 again, with (7-43)',
      text: 'For the Faraday disk the flux linking the circuit $122\'341\'1$ is the flux through the wedge-shaped area $2\'342\'$ (green), whose angle $\\omega t$ grows as the disk turns. Again the result agrees with (7-30).',
      math: "\\Phi=B_0\\int_0^b\\!\\!\\int_0^{\\omega t}r\\,d\\phi\\,dr=B_0(\\omega t)\\frac{b^2}{2},\\qquad V_0=-\\frac{d\\Phi}{dt}=-\\frac{\\omega B_0b^2}{2}",
      show: ['disk'],
      view: { position: [2.0, -3.8, 3.0], target: [-0.3, 0, 0] },
    },
    {
      title: 'A rotating loop in a changing field',
      text: 'Example 7-4: a rectangular loop rotating in a time-varying $\\mathbf{B}$ — both terms of (7-34) contribute, and the total agrees with $-d\\Phi/dt$ from (7-43).',
      show: ['axes', 'Bt', 'moving'],
      view: 'home',
      examples: ['7-4'],
    },
  ],
};
