// Example 4-2 (Cheng) — E field of a spherical electron cloud from Poisson's and Laplace's equations.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, EPS0 } from '../../engine/math.js';
import { graph } from './_helpers.js';

const RMAX = 3; // graph extends to R = 3b

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export default {
  id: '4-2',
  section: '4-2',
  title: 'Spherical electron cloud: Poisson inside, Laplace outside',
  source: 'slides',
  bookPage: 155,
  statement: `Determine the $\\mathbf{E}$ field both inside and outside a spherical cloud of electrons with a uniform volume charge density $\\rho=-\\rho_0$ (where $\\rho_0$ is a positive quantity) for $0\\le R\\le b$ and $\\rho=0$ for $R>b$, by solving Poisson’s and Laplace’s equations for $V$.

(The same problem was solved with Gauss’s law in Example 3-7.)`,

  params: [
    { id: 'b', label: 'b', min: 0.5, max: 1.2, step: 0.01, value: 0.8, unit: '\\text{cm}', hint: 'radius of the cloud' },
    { id: 'rho0', label: '\\rho_0', min: 0.2, max: 5, step: 0.1, value: 1, unit: '\\mu\\text{C/m}^3' },
  ],
  camera: { position: [1.6, -6.4, 2.6], target: [1.0, 0, 0] },

  build(k, p) {
    const b = p.b;
    // normalised field magnitude |E|/E(b) and potential V/|V(0)|
    const Emag = (R) => (R <= b ? R / b : (b * b) / (R * R));
    const Vn = (R) => (R <= b ? -(1 - (R * R) / (3 * b * b)) : -(2 * b) / (3 * R));

    // the cloud: translucent sphere filled with electrons
    const rand = rng(7);
    const pts = [];
    while (pts.length < 110) {
      const x = (2 * rand() - 1) * b, y = (2 * rand() - 1) * b, z = (2 * rand() - 1) * b;
      if (x * x + y * y + z * z < (0.93 * b) ** 2) pts.push([x, y, z]);
    }
    // the electrons as one instanced mesh (110 separate spheres are slow on a tablet)
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 12, 8), k.material({ color: COLORS.neg }), pts.length);
    const M4 = new THREE.Matrix4();
    pts.forEach((q, i) => dots.setMatrixAt(i, M4.makeTranslation(q[0], q[1], q[2])));
    const cloud = k.group(
      k.sphere([0, 0, 0], b, { color: COLORS.neg, opacity: 0.16, depthWrite: false }),
      k.line(k.circle([0, 0, 0], b, [0, 0, 1], 120), { color: COLORS.neg, width: 2.5 }),
      dots,
      k.label([-0.55 * b, -0.2, 0.75 * b], '\\rho=-\\rho_0', { color: COLORS.neg }),
      k.label([-1.45 * b, 0, 1.05 * b], '\\rho=0', { color: '#555' }),
    );
    const dims = k.group(k.dimension([0, 0, 0], [-b * Math.cos(0.6), -b * Math.sin(0.6), 0], 'b', { color: '#333' }));

    // E arrows in the plane z = 0 (radially inward)
    const ptsIn = [], ptsOut = [];
    for (let i = 0; i < 10; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / 10;
      for (const f of [0.45, 0.95]) ptsIn.push(V(f * b * Math.cos(a), f * b * Math.sin(a), 0));
      for (const f of [1.5, 2.2]) ptsOut.push(V(f * b * Math.cos(a), f * b * Math.sin(a), 0));
    }
    const Efield = (x) => {
      const R = x.length();
      return x.clone().normalize().multiplyScalar(-Emag(R));
    };
    // arrow tail placed so that the arrow is centred on the sample point
    const arrowsAt = (pts) => k.group(...pts.map((q) => {
      const E = Efield(q).multiplyScalar(0.5 * b);
      return k.arrow(q.clone().addScaledVector(E, -0.5), E, { color: COLORS.E, head: Math.min(0.13, 0.5 * E.length()), shaft: 0.022 });
    }));
    const Ein = k.group(arrowsAt(ptsIn), k.label([0.55 * b, -0.55 * b, 0.15], '\\mathbf{E}_i', { color: COLORS.E }));
    const Eout = k.group(arrowsAt(ptsOut), k.label([1.75 * b, -1.75 * b * 0.6, 0.15], '\\mathbf{E}_o', { color: COLORS.E }));

    // profiles drawn in the plane y = 0, standing on the R (= x) axis
    const h = 1.7, y0 = -1.1, y1 = 0.3;
    const origin = [0, 0, -h * (0 - y0) / (y1 - y0)];
    const ticks = [{ v: b, tex: 'b' }, { v: 2 * b, tex: '2b' }, { v: 3 * b, tex: '3b' }];
    const GE = graph(k, {
      origin, ex: [1, 0, 0], ey: [0, 0, 1], w: RMAX * b * 1.0 + 0.3, h, x: [0, RMAX * b + 0.3], y: [y0, y1],
      xlabel: 'R', ylabel: 'E_R', ylabelColor: COLORS.E, xticks: ticks,
      curves: [{ f: (R) => -Emag(R), x: [0, RMAX * b], color: COLORS.E, width: 4 }],
    });
    const Egraph = k.group(GE.group,
      k.label(GE.at(0.45 * b, -0.45), '\\propto -R', { color: COLORS.E, size: 15 }),
      k.label(GE.at(2.0 * b, -0.5), '\\propto -1/R^2', { color: COLORS.E, size: 15 }),
      k.line([GE.at(b, y0), GE.at(b, y1)], { color: '#888', width: 1.2, dashed: true, dash: 0.05, gap: 0.05 }));
    const GV = graph(k, {
      origin, ex: [1, 0, 0], ey: [0, 0, 1], w: RMAX * b + 0.3, h, x: [0, RMAX * b + 0.3], y: [y0, y1],
      xlabel: 'R', ylabel: 'V', ylabelColor: COLORS.equip, xticks: ticks,
      curves: [{ f: Vn, x: [0, RMAX * b], color: COLORS.equip, width: 4 }],
    });
    const Vgraph = k.group(GV.group,
      k.label(GV.at(0.1 * b, -1.0), '-\\frac{\\rho_0b^2}{2\\epsilon_0}', { color: COLORS.equip, size: 14, offset: [-36, 0] }),
      k.label(GV.at(2.2 * b, -0.62), 'V_o=\\frac{Q}{4\\pi\\epsilon_0R}', { color: COLORS.equip, size: 15 }),
      k.line([GV.at(b, y0), GV.at(b, y1)], { color: '#888', width: 1.2, dashed: true, dash: 0.05, gap: 0.05 }));

    const cloudLite = k.group(
      k.disk([0, 0, 0], b, [0, 1, 0], { color: COLORS.neg, opacity: 0.12, depthWrite: false }),
      k.line(k.circle([0, 0, 0], b, [0, 1, 0], 120), { color: COLORS.neg, width: 2.5 }),
      k.label([-0.62 * b, 0, -0.62 * b], '\\rho=-\\rho_0', { color: COLORS.neg }),
    );

    return {
      axes: k.axes({ length: [RMAX * b + 0.7, 1.6, 1.0], labels: true }),
      cloud, dims, cloudLite,
      Ein, Eout,
      Egraph, Vgraph,
    };
  },

  steps: [
    {
      title: 'The electron cloud',
      text: 'A sphere of radius $b$ is filled uniformly with electrons, $\\rho=-\\rho_0$. Outside it $\\rho=0$. There is no variation in $\\theta$ or $\\phi$, so $V=V(R)$ and only the $R$-part of the spherical Laplacian (4-9) survives.',
      show: ['axes', 'cloud', 'dims'],
      view: { position: [1.1, -3.7, 2.3], target: [0.15, 0, 0] },
    },
    {
      title: 'Inside, $0\\le R\\le b$: Poisson’s equation',
      text: 'Here $\\rho=-\\rho_0$, so $\\nabla^2V_i=-\\rho/\\epsilon_0=\\rho_0/\\epsilon_0$.',
      math: '\\frac{1}{R^2}\\frac{d}{dR}\\Big(R^2\\frac{dV_i}{dR}\\Big)=\\frac{\\rho_0}{\\epsilon_0}\\;\\Rightarrow\\;\\frac{d}{dR}\\Big(R^2\\frac{dV_i}{dR}\\Big)=\\frac{\\rho_0}{\\epsilon_0}R^2',
    },
    {
      title: 'Integrate once',
      text: 'One constant of integration, $C_1$, appears.',
      math: '\\frac{dV_i}{dR}=\\frac{\\rho_0}{3\\epsilon_0}R+\\frac{C_1}{R^2}',
    },
    {
      title: '$\\mathbf{E}_i$ — finite at the centre',
      text: '$\\mathbf{E}_i=-\\nabla V_i=-\\mathbf{a}_R\\,dV_i/dR$. Since $\\mathbf{E}_i$ cannot be infinite at $R=0$, $C_1=0$. The field points inward (toward the negative charge) and grows linearly with $R$.',
      math: '\\mathbf{E}_i=-\\mathbf{a}_R\\frac{\\rho_0}{3\\epsilon_0}R,\\qquad 0\\le R\\le b',
      add: ['Ein'],
      // the arrows sit inside the electron cloud: fade the cloud
      focus: ['Ein'],
      view: { position: [0.4, -2.4, 3.2], target: [0, 0, 0] },
    },
    {
      title: 'Outside, $R\\ge b$: Laplace’s equation',
      text: 'With $\\rho=0$ outside, $\\nabla^2V_o=0$ (Laplace’s equation). Integrate once, then $\\mathbf{E}_o=-\\nabla V_o=-\\mathbf{a}_R\\,dV_o/dR$.',
      math: '\\frac{1}{R^2}\\frac{d}{dR}\\Big(R^2\\frac{dV_o}{dR}\\Big)=0\\;\\Rightarrow\\;\\frac{dV_o}{dR}=\\frac{C_2}{R^2},\\quad \\mathbf{E}_o=-\\mathbf{a}_R\\frac{C_2}{R^2}',
      add: ['Eout'],
      focus: ['Ein', 'Eout'],
      view: { position: [0.6, -3.6, 4.4], target: [0, 0, 0] },
    },
    {
      title: 'Continuity at $R=b$',
      text: 'There is no change of medium at $R=b$, so $\\mathbf{E}_i(R=b)=\\mathbf{E}_o(R=b)$. With $Q=-\\rho_0\\tfrac{4\\pi}{3}b^3$ the result is the field of a point charge $Q$: $\\mathbf{E}_o=\\mathbf{a}_RQ/4\\pi\\epsilon_0R^2$.',
      math: '\\begin{aligned}&\\frac{C_2}{b^2}=\\frac{\\rho_0}{3\\epsilon_0}b\\;\\Rightarrow\\;C_2=\\frac{\\rho_0b^3}{3\\epsilon_0}\\\\ &\\mathbf{E}_o=-\\mathbf{a}_R\\frac{\\rho_0b^3}{3\\epsilon_0R^2},\\qquad R\\ge b\\end{aligned}',
      show: ['axes', 'cloudLite', 'Egraph'],
      view: { position: [1.3, -6.2, 0.9], target: [1.25, 0, -0.35] },
    },
    {
      title: 'The potential',
      extra: true,
      text: 'Integrating once more: $V_o=-\\rho_0b^3/3\\epsilon_0R+C_2\'$ with $C_2\'=0$ because $V_o\\to0$ at infinity, and $V_i=\\rho_0R^2/6\\epsilon_0+C_1\'$ with $C_1\'=-\\rho_0b^2/2\\epsilon_0$ from continuity of $V$ at $R=b$.',
      math: '\\begin{aligned}V_i&=-\\frac{\\rho_0}{3\\epsilon_0}\\Big(\\frac{3b^2}{2}-\\frac{R^2}{2}\\Big), && R\\le b\\\\ V_o&=-\\frac{\\rho_0b^3}{3\\epsilon_0R}, && R\\ge b\\end{aligned}',
      hide: ['Egraph'],
      add: ['Vgraph'],
    },
  ],

  results(p) {
    const b = p.b * 1e-2, rho0 = p.rho0 * 1e-6;
    const Q = -rho0 * (4 / 3) * Math.PI * b ** 3;
    return [
      { label: 'Q=-\\rho_0\\tfrac{4\\pi}{3}b^3', value: fmtSI(Q, 'C') },
      { label: '|\\mathbf{E}(b)|=\\rho_0b/3\\epsilon_0', value: fmtSI((rho0 * b) / (3 * EPS0), 'V/m') },
      { label: 'V(0)=-\\rho_0b^2/2\\epsilon_0', value: fmtSI((-rho0 * b * b) / (2 * EPS0), 'V') },
    ];
  },

  answer: '$$\\mathbf{E}_i=-\\mathbf{a}_R\\frac{\\rho_0R}{3\\epsilon_0}\\ (R\\le b),\\qquad \\mathbf{E}_o=-\\mathbf{a}_R\\frac{\\rho_0b^3}{3\\epsilon_0R^2}=\\mathbf{a}_R\\frac{Q}{4\\pi\\epsilon_0R^2}\\ (R\\ge b)$$ the same result as Gauss’s law in Example 3-7.',
};
