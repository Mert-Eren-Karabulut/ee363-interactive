// Lecture 7-6 — Wave equations and their solutions (overview of the procedure).
import * as THREE from 'three';
import { T, PH, TAU, PERIOD, arrowSet, dynArrow, tickWhile, COLORS, V } from './_w-helpers.js';

const D = 0.32;          // half-length of the oscillating source (scene)
const LAM = 0.88;        // spacing of the drawn wave fronts (one wavelength)
const P = V(1.75, 0.75, 0.7); // observation point

export default {
  section: '7-6',
  title: 'Wave Equations and Their Solutions',
  statement: T`Maxwell's equations give a complete description of the relation between electromagnetic fields and charge and current distributions. Their solutions answer all electromagnetic problems, although some are hard to obtain.

For given sources $\rho$ and $\mathbf{J}$ we **first solve the nonhomogeneous wave equations** (7-63) and (7-65) for the potentials $\mathbf{A}$ and $V$; with $\mathbf{A}$ and $V$ known, $\mathbf{E}$ and $\mathbf{B}$ follow from (7-57) and (7-55) **by differentiation**.

The scene: a small time-varying source (charges $\pm q(t)$ with the current between them); its potentials spread out as waves and reach a distant point $P$ later.`,
  keyEquations: [
    { tex: T`\nabla^2\mathbf{A}-\mu\epsilon\frac{\partial^2\mathbf{A}}{\partial t^2}=-\mu\mathbf{J}`, note: 'Eq. (7-63), nonhomogeneous wave equation for the vector potential $\\mathbf{A}$' },
    { tex: T`\nabla^2V-\mu\epsilon\frac{\partial^2V}{\partial t^2}=-\frac{\rho}{\epsilon}`, note: 'Eq. (7-65), nonhomogeneous wave equation for the scalar potential $V$' },
    { tex: T`\mathbf{E}=-\nabla V-\frac{\partial\mathbf{A}}{\partial t}\quad(\mathrm{V/m})`, note: 'Eq. (7-57)' },
    { tex: T`\mathbf{B}=\nabla\times\mathbf{A}`, note: 'Eq. (7-55)' },
  ],
  camera: { position: [4.3, -5.4, 2.6], target: [0.5, 0, 0.1] },

  build(k) {
    // ── source: +q(t) on top, −q(t) at the bottom, current i = dq/dt between them ──
    const red = new THREE.Color(COLORS.pos), blue = new THREE.Color(COLORS.neg);
    const top = k.sphere([0, 0, D], 0.1, { color: COLORS.pos });
    const bot = k.sphere([0, 0, -D], 0.1, { color: COLORS.neg });
    const rod = k.cylinder([0, 0, -D], [0, 0, D], 0.025, { color: '#b08d57', metal: true });
    const cur = arrowSet(k, 1, { color: COLORS.J, shaft: 0.035, head: 0.14 });
    cur.obj.position.y = -0.09;
    const source = k.group(top, bot, rod, cur.obj, k.label([0, 0, D + 0.28], T`\rho,\ \mathbf{J}`, { color: '#333' }));
    tickWhile(k, source, (dt, t) => {
      const ph = (TAU * t) / PERIOD;
      const q = Math.cos(ph), i = -Math.sin(ph);
      top.material.color.lerpColors(blue, red, 0.5 + 0.5 * q);
      bot.material.color.lerpColors(red, blue, 0.5 + 0.5 * q);
      top.scale.setScalar(0.75 + 0.35 * Math.abs(q));
      bot.scale.setScalar(0.75 + 0.35 * Math.abs(q));
      cur.set(0, [0, 0, -0.27 * i], [0, 0, 0.54 * i]);
      cur.commit();
    });

    // ── wave fronts of the potentials: crests leave the source at speed u ──
    const shells = [];
    const fronts = k.group();
    for (let j = 0; j < 3; j++) {
      const s = k.sphere([0, 0, 0], 1, { color: PH.front, opacity: 0.07, segments: 40, depthWrite: false });
      shells.push(s);
      fronts.add(s);
    }
    const ring = [];
    for (let j = 0; j < 3; j++) {
      const r = k.group(
        k.line(k.circle([0, 0, 0], 1, [0, 0, 1], 96), { color: PH.front, width: 2, opacity: 0.75 }),
        k.line(k.circle([0, 0, 0], 1, [0, 1, 0], 96), { color: PH.front, width: 1.6, opacity: 0.5 }),
      );
      ring.push(r);
      fronts.add(r);
    }
    fronts.add(k.label([1.2, 0.4, 2.15], T`V,\ \mathbf{A}\ \text{travel out at}\ u=1/\sqrt{\mu\epsilon}`, { color: PH.front }));
    tickWhile(k, fronts, (dt, t) => {
      const base = ((t % PERIOD) / PERIOD) * LAM;
      for (let j = 0; j < 3; j++) {
        const r = Math.max(0.02, base + j * LAM);
        shells[j].scale.setScalar(r);
        ring[j].scale.setScalar(r);
      }
    });

    // ── observation point P: E and B there, delayed by R/u ──
    const R = P.length();
    const th = Math.acos(P.z / R), phi = Math.atan2(P.y, P.x);
    const aTh = V(Math.cos(th) * Math.cos(phi), Math.cos(th) * Math.sin(phi), -Math.sin(th));
    const aPh = V(-Math.sin(phi), Math.cos(phi), 0);
    const eA = dynArrow(k, COLORS.E, { shaft: 0.035, head: 0.16 });
    const bA = dynArrow(k, COLORS.B, { shaft: 0.035, head: 0.16 });
    const guide = (dir, col, tex) => k.group(
      k.line([P.clone().addScaledVector(dir, -0.62), P.clone().addScaledVector(dir, 0.62)], { color: col, width: 1.5, opacity: 0.45 }),
      k.label(P.clone().addScaledVector(dir, 0.7), tex, { color: col, bg: 'none' }),
    );
    const fields = k.group(
      k.sphere(P, 0.06, { color: '#222' }),
      k.label(P, 'P', { color: '#222', offset: [-20, -12] }),
      k.line([V(0, 0, 0), P], { color: '#666', width: 1.6, dashed: true, dash: 0.07, gap: 0.05 }),
      k.label(P.clone().multiplyScalar(0.62), 'R', { color: '#555', offset: [0, -14] }),
      eA.obj, bA.obj, guide(aTh, COLORS.E, T`\mathbf{E}`), guide(aPh, COLORS.B, T`\mathbf{B}`),
    );
    tickWhile(k, fields, (dt, t) => {
      const a = 0.58 * Math.cos((TAU * t) / PERIOD - (TAU * R) / LAM);
      eA.set(P, aTh.clone().multiplyScalar(a));
      bA.set(P, aPh.clone().multiplyScalar(a));
    });

    return { axes: k.axes({ length: 1.4 }), source, fronts, fields };
  },

  steps: [
    {
      title: 'The complete structure',
      text: T`Maxwell's equations give a complete description of the relation between fields and the charge and current distributions. Special analytical and numerical techniques may help to solve them, but they add nothing to the fundamental structure. The scene shows a small time-varying source: charges $\pm q(t)$ and the current between them.`,
      math: T`\rho,\ \mathbf{J}\ \longrightarrow\ V,\ \mathbf{A}\ \longrightarrow\ \mathbf{E},\ \mathbf{B}`,
      show: ['axes', 'source'],
    },
    {
      title: 'First: potentials from the wave equations',
      text: T`For given $\rho$ and $\mathbf{J}$, first solve the nonhomogeneous wave equations for $\mathbf{A}$ (7-63) and $V$ (7-65). Their solutions are waves: the potentials spread out from the source with velocity $u=1/\sqrt{\mu\epsilon}$.`,
      math: T`\nabla^2\mathbf{A}-\mu\epsilon\frac{\partial^2\mathbf{A}}{\partial t^2}=-\mu\mathbf{J},\qquad\nabla^2V-\mu\epsilon\frac{\partial^2V}{\partial t^2}=-\frac{\rho}{\epsilon}`,
      add: ['fronts'],
    },
    {
      title: 'Then: E and B by differentiation',
      text: T`With $\mathbf{A}$ and $V$ determined, $\mathbf{E}$ follows from (7-57) and $\mathbf{B}$ from (7-55). At the distant point $P$ the fields oscillate with the source, but late: the waves need time to travel the distance $R$ (Section 7-6.1).`,
      math: T`\mathbf{E}=-\nabla V-\frac{\partial\mathbf{A}}{\partial t}\quad(\mathrm{V/m}),\qquad\mathbf{B}=\nabla\times\mathbf{A}`,
      add: ['fields'],
    },
  ],
};
