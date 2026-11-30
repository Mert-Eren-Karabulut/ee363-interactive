// Lecture 4-4 — Method of images: point charge above a grounded conducting plane (Fig. 4-3).
// Cheng puts the plane at y = 0 with y upward; scene uses the y-up mapping cy(x, y, z) → (x, −z, y).
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE } from '../../engine/math.js';
import { cy, chengAxes, imageCharge } from './_helpers.js';

const PX = 2.6, PZ = 1.8; // half-size of the drawn plane (Cheng x, z)

export default {
  section: '4-4',
  title: 'Method of Images',
  statement: `Some problems with conductors are hard to solve directly, but the conducting surfaces can be **replaced by image charges** placed *outside* the region of interest, chosen so that the original boundary conditions still hold. By the uniqueness theorem the resulting potential is *the* solution in that region.

Here: a positive point charge $Q$ at height $d$ above a large grounded plane (Fig. 4-3).`,
  keyEquations: [
    { tex: '\\frac{\\partial^2V}{\\partial x^2}+\\frac{\\partial^2V}{\\partial y^2}+\\frac{\\partial^2V}{\\partial z^2}=0', note: 'the formal problem (4-36): $y>0$, except at $Q$' },
    { tex: 'V(x,0,z)=0,\\quad V\\xrightarrow{R\\to0}\\frac{Q}{4\\pi\\epsilon_0R},\\quad V\\xrightarrow{\\infty}0', note: 'conditions the solution must satisfy' },
    { tex: 'V=\\frac{Q}{4\\pi\\epsilon_0R}+\\frac{1}{4\\pi\\epsilon_0}\\int_S\\frac{\\rho_s}{R_1}\\,ds', note: 'direct approach — needs the unknown induced $\\rho_s$' },
    { tex: 'V=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_+}-\\frac{1}{R_-}\\Big)', note: 'image solution, valid for $y\\ge0$ (4-37); $R_\\pm=[x^2+(y\\mp d)^2+z^2]^{1/2}$' },
  ],
  params: [
    { id: 'd', label: 'd', min: 0.4, max: 1.6, step: 0.01, value: 1.0, hint: 'height of Q above the plane' },
  ],
  camera: { position: [4.4, -8.0, 3.6], target: [0, 0, 0.6] },

  build(k, p) {
    const d = p.d;
    const q = cy(0, d, 0), qi = cy(0, -d, 0);
    const E = pointChargesE([{ q: 1, p: q }, { q: -1, p: qi }]);

    const plane = k.group(
      k.box(cy(-PX, -0.07, PZ), cy(PX, 0, -PZ), { color: COLORS.conductor, metal: true }),
      k.label(cy(PX - 0.4, -0.25, PZ), '\\text{grounded plane},\\ V=0', { color: '#333', size: 15 }),
    );
    const ghostPlane = k.rect(cy(-PX, 0, PZ), [2 * PX, 0, 0], [0, 2 * PZ, 0], { color: COLORS.conductor, opacity: 0.18, edges: '#888' });
    const charge = k.group(k.charge(q, 1, { r: 0.11 }), k.label(V(...q).add(V(0.05, 0, 0.25)), 'Q\\ (0,d,0)', { color: COLORS.pos, offset: [30, 0] }));
    const image = k.group(imageCharge(k, qi, -1, { r: 0.11 }), k.label(V(...qi).add(V(0.05, 0, -0.25)), '-Q\\ (0,-d,0)', { color: COLORS.neg, offset: [34, 0] }));
    const dim = k.group(
      k.dimension(cy(-0.35, 0, 0), cy(-0.35, d, 0), 'd', { color: '#333' }),
    );
    const dimImg = k.dimension(cy(-0.35, -d, 0), cy(-0.35, 0, 0), 'd', { color: '#333' });

    // field lines in the plane z = 0 (Cheng) and, fainter, in the plane x = 0
    const seedsXY = [], seedsZY = [];
    for (let i = 0; i < 16; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 16;
      seedsXY.push(V(...q).add(V(0.12 * Math.cos(t), 0, 0.12 * Math.sin(t))));
      if (i % 2 === 0) seedsZY.push(V(...q).add(V(0, 0.12 * Math.cos(t), 0.12 * Math.sin(t))));
    }
    const optsUp = { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.025, maxSteps: 900, arrows: 2, bounds: [[-3.4, -2.2, -0.001], [3.4, 2.2, 3.2]], stop: (x) => x.z < 0 };
    const linesUp = k.group(
      k.fieldLines(E, seedsXY, optsUp),
      k.fieldLines(E, seedsZY, { ...optsUp, opacity: 0.45, arrows: 1 }),
    );
    const linesFull = k.fieldLines(E, seedsXY, { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.025, maxSteps: 1400, arrows: 3, bounds: [[-4, -3, -4], [4, 3, 4]], stop: (x) => x.distanceTo(V(...qi)) < 0.1 });

    // induced surface charge on the plane, normalised by Q/(2πd²)
    const rho = k.scalarPlane((pt) => -(d ** 3) / Math.pow(pt.x * pt.x + pt.y * pt.y + d * d, 1.5), {
      origin: cy(-PX, 0.004, PZ), u: [2 * PX, 0, 0], v: [0, 2 * PZ, 0], n: [90, 70], map: 'diverging', range: [-1, 1],
    });
    k.legend('diverging', [-1, 1], '\\rho_s\\,/\\,(Q/2\\pi d^2)', { layer: 'rho' });
    const rhoLbl = k.label(cy(1.3, 0.05, 1.0), '\\rho_s<0', { color: COLORS.neg });

    // potential in the region y > 0 on the plane z = 0, with equipotentials
    const Vf = (pt) => 1 / Math.max(0.05, pt.distanceTo(V(...q))) - 1 / pt.distanceTo(V(...qi));
    const Vslice = k.scalarPlane(Vf, {
      origin: [-PX, 0.002, 0.005], u: [2 * PX, 0, 0], v: [0, 0, 2.6], n: [110, 70], map: 'potential', range: [0, 2.2], opacity: 0.7,
      contours: [0.08, 0.18, 0.35, 0.6, 1.0, 1.6], contourColor: COLORS.equip, contourWidth: 2,
    });

    return {
      axes: chengAxes(k, { origin: cy(-PX - 0.2, 0, PZ), length: [0.8, 2.3, 0.7] }),
      plane, ghostPlane, charge, image, dim, dimImg,
      linesUp, linesFull, rho, rhoLbl, Vslice,
    };
  },

  steps: [
    {
      title: 'The problem (Fig. 4-3a)',
      text: 'A positive point charge $Q$ sits at $(0,d,0)$ above a large grounded conducting plane $y=0$. We want $V$ for $y>0$. Formally: solve Laplace’s equation (4-36) for $y>0$, except at $Q$.',
      show: ['axes', 'plane', 'charge', 'dim'],
    },
    {
      title: 'Conditions on the solution',
      text: '- $V(x,0,z)=0$ on the plane.\n- Near $Q$, $V\\to Q/4\\pi\\epsilon_0R$.\n- Far from $Q$, $V\\to0$.\n- $V$ is even in $x$ and in $z$.\n\nIt is hard to guess a $V$ that meets all of these directly.',
    },
    {
      title: 'Induced charge — the direct way is hard',
      text: '$Q$ induces negative charge on the plane (most of it right below $Q$). Then $V$ is the sum of the potentials of $Q$ and of $\\rho_s$, but $\\rho_s$ is unknown until $V$ is known.',
      math: 'V=\\frac{Q}{4\\pi\\epsilon_0R}+\\frac{1}{4\\pi\\epsilon_0}\\int_S\\frac{\\rho_s}{R_1}\\,ds',
      add: ['rho', 'rhoLbl'],
    },
    {
      title: 'Replace the plane by an image charge',
      text: 'Remove the conductor and put an **image charge** $-Q$ at $(0,-d,0)$. On the plane $y=0$ every point is equidistant from $Q$ and $-Q$, so $V=0$ there — the boundary condition is still met. The field of the pair is that of two charges $2d$ apart.',
      show: ['axes', 'ghostPlane', 'charge', 'image', 'dim', 'dimImg', 'linesFull'],
      view: { position: [4.2, -7.4, 0.6], target: [0, 0, 0] },
    },
    {
      title: 'Unique, therefore correct',
      text: 'The pair satisfies Laplace’s equation for $y>0$ (except at $Q$) and all four conditions. By the uniqueness theorem it is **the** solution in $y>0$. The purple lines are equipotentials.',
      math: 'V(x,y,z)=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_+}-\\frac{1}{R_-}\\Big)',
      show: ['axes', 'plane', 'charge', 'linesUp', 'Vslice'],
      view: { position: [1.8, -6.6, 1.6], target: [0, 0, 0.6] },
    },
    {
      title: 'Only valid in $y>0$',
      text: 'The image is *outside* the region of interest and cannot be used to compute $V$ or $\\mathbf{E}$ for $y<0$: below the grounded plane both are zero. The field lines end on the induced negative charge, meeting the plane at right angles.',
      show: ['axes', 'plane', 'charge', 'linesUp', 'rho'],
      view: 'home',
    },
  ],
};
