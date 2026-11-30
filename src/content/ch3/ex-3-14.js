// Example 3-14 (Cheng) — lucite sheet perpendicular to a uniform field: E, D, P inside.
// Follows the slide: D continuous (normal BC, no free charge) → E_i = E_o/εr → P_i = D_i − ε0E_i.
import { COLORS } from '../../engine/colors.js';
import { gridPoints, dots } from './_helpers.js';

const T = 0.62; // half-thickness of the sheet (x)
const HY = 1.1, HZ = 1.45; // half-sizes of the drawn piece of the sheet
const ROW = { E: 0.95, D: 0.1, P: -0.75 }; // z of the three rows of arrows
const XL = -2.45, XR = 1.15; // start of the left / right outside arrows

export default {
  id: '3-14',
  section: '3-9',
  title: 'Lucite sheet in a uniform electric field',
  source: 'slides',
  statement: `A lucite sheet ($\\epsilon_r=3.2$) is introduced perpendicularly in a uniform electric field $\\mathbf{E}_o=\\mathbf{a}_xE_o$ in free space.

Determine $\\mathbf{E}_i$, $\\mathbf{D}_i$, and $\\mathbf{P}_i$ inside the lucite.`,

  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 3.2, hint: 'lucite: 3.2' },
  ],
  camera: { position: [1.6, -7.6, 2.2], target: [-0.35, 0, 0.05] },

  build(k, p) {
    const er = p.er;
    const sheet = k.group(
      k.box([-T, -HY, -HZ], [T, HY, HZ], { color: COLORS.dielectric, opacity: 0.2, edges: '#1c7c63' }),
      // labels in the mid-plane y = 0 above the sheet, so they stay clear of it from any side
      k.label([0, 0, HZ + 0.25], '\\text{Lucite},\\ \\epsilon_r=' + er.toFixed(1), { color: '#1c7c63' }),
      k.label([-2.1, 0, HZ + 0.25], '\\text{Free space}', { color: '#555', size: 15 }),
      k.label([2.1, 0, HZ + 0.25], '\\text{Free space}', { color: '#555', size: 15 }),
    );

    const L = 1.0; // drawn length of E_o (and of D, in units of ε0E_o)
    const arrowRow = (z, color, outside, inside, labs) => k.group(
      outside ? k.arrow([XL, 0, z], [L, 0, 0], { color, glow: true, label: labs[0], labelOffset: [0, -22] }) : null,
      k.arrow([-inside / 2, 0, z], [inside, 0, 0], { color, glow: true, label: labs[1], labelOffset: [0, -22], head: Math.min(0.22, inside * 0.45) }),
      outside ? k.arrow([XR, 0, z], [L, 0, 0], { color, glow: true, label: labs[2], labelOffset: [0, -22] }) : null,
    );
    const Eout = k.group(
      k.arrow([XL, 0, ROW.E], [L, 0, 0], { color: COLORS.E, glow: true, label: '\\mathbf{E}_o=\\mathbf{a}_xE_o', labelOffset: [0, -22] }),
      k.arrow([XR, 0, ROW.E], [L, 0, 0], { color: COLORS.E, glow: true, label: '\\mathbf{E}_o', labelOffset: [0, -22] }),
    );
    const Ein = k.arrow([-L / er / 2, 0, ROW.E], [L / er, 0, 0], { color: COLORS.E, glow: true, label: '\\mathbf{E}_i', labelOffset: [0, -22], head: Math.min(0.22, (L / er) * 0.45) });
    const Drow = arrowRow(ROW.D, COLORS.D, true, L, ['\\mathbf{D}_o=\\mathbf{a}_x\\epsilon_0E_o', '\\mathbf{D}_i', '\\mathbf{D}_o']);
    const Pin = 1 - 1 / er;
    const Prow = k.group(
      Pin > 0.02 ? k.arrow([-Pin / 2, 0, ROW.P], [Pin, 0, 0], { color: COLORS.P, glow: true, label: '\\mathbf{P}_i', labelOffset: [0, -22], head: Math.min(0.22, Pin * 0.45) }) : null,
      k.label([XL + 0.5, 0, ROW.P], '\\mathbf{P}_o=0', { color: COLORS.P }),
      k.label([XR + 0.5, 0, ROW.P], '\\mathbf{P}_o=0', { color: COLORS.P }),
    );

    // pillbox straddling the left interface
    const pill = k.group(
      k.cylinder([-T - 0.28, 0, ROW.D - 0.42], [-T + 0.28, 0, ROW.D - 0.42], 0.2, { color: COLORS.gauss, opacity: 0.4 }),
      k.label([-T, 0, ROW.D - 0.78], '\\text{pillbox}', { color: COLORS.gauss, size: 15 }),
      k.arrow([-T - 0.28, 0, ROW.D - 0.42], [-0.32, 0, 0], { color: COLORS.normal, head: 0.09, shaft: 0.012 }),
      k.arrow([-T + 0.28, 0, ROW.D - 0.42], [0.32, 0, 0], { color: COLORS.normal, head: 0.09, shaft: 0.012 }),
    );

    // bound surface charges ρps = P·a_n : − on the left face, + on the right face
    const left = gridPoints([-T - 0.03, -HY + 0.15, -HZ + 0.15], [0, 2 * HY - 0.3, 0], [0, 0, 2 * HZ - 0.3], 4, 9);
    const right = left.map((q) => q.clone().setX(T + 0.03));
    const bound = Pin > 0.02 ? k.group(
      dots(left, { r: 0.03, color: COLORS.neg, opacity: 0.3 + 0.6 * Pin }),
      dots(right, { r: 0.03, color: COLORS.pos, opacity: 0.3 + 0.6 * Pin }),
      k.label([-T - 0.1, -HY, -HZ - 0.22], '\\rho_{ps}=-P_i', { color: COLORS.neg }),
      k.label([T + 0.1, -HY, -HZ - 0.22], '\\rho_{ps}=+P_i', { color: COLORS.pos }),
    ) : k.group();

    // E lines: all pass in free space, only 1/εr of them continue inside the sheet
    const lines = [];
    const ends = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const z = -HZ + 0.12 + ((2 * HZ - 0.24) * i) / (n - 1);
      const y = 0.45;
      const through = Math.floor((i + 1) / er) > Math.floor(i / er);
      lines.push(k.line([[XL - 0.3, y, z], [-T, y, z]], { color: COLORS.E, width: 2.2, opacity: 0.8 }));
      lines.push(k.line([[T, y, z], [XR + 1.3, y, z]], { color: COLORS.E, width: 2.2, opacity: 0.8 }));
      if (through) lines.push(k.line([[-T, y, z], [T, y, z]], { color: COLORS.E, width: 2.2, opacity: 0.8 }));
      else ends.push([-T - 0.02, y, z]);
    }
    const Elines = k.group(...lines,
      dots(ends, { r: 0.055, color: COLORS.neg }),
      dots(ends.map(([x, yy, z]) => [-x, yy, z]), { r: 0.055, color: COLORS.pos }));

    return {
      axes: k.axes({ length: 0.6, origin: [XL - 0.2, 0, -HZ] }),
      sheet, Eout, Ein, Drow, Prow, pill, bound, Elines,
    };
  },

  steps: [
    {
      title: 'The sheet in a uniform field',
      text: 'We assume that the lucite sheet does not disturb the original uniform field $\\mathbf{E}_o$. Its faces are perpendicular to the field, so only the **normal** components matter. No free charges exist.',
      show: ['axes', 'sheet', 'Eout'],
    },
    {
      title: 'Boundary condition at the left interface',
      text: 'With no free surface charge, Eq. (3-123) says that the normal component of $\\mathbf{D}$ is continuous (pillbox):',
      math: '\\begin{aligned}\\mathbf{D}_i&=\\mathbf{a}_xD_i=\\mathbf{a}_xD_o\\\\ \\mathbf{D}_i&=\\mathbf{a}_x\\epsilon_0E_o\\end{aligned}',
      add: ['Drow', 'pill'],
      dim: ['Eout'],
    },
    {
      title: 'Electric field inside the sheet',
      text: 'There is no change in $\\mathbf{D}$ across the interface, but $\\mathbf{E}$ is reduced by $\\epsilon_r$:',
      math: '\\mathbf{E}_i=\\frac{1}{\\epsilon}\\mathbf{D}_i=\\frac{1}{\\epsilon_r\\epsilon_0}\\mathbf{D}_i=\\mathbf{a}_x\\frac{E_o}{3.2}',
      hide: ['pill'],
      add: ['Ein'],
      dim: ['Drow'],
    },
    {
      title: 'Polarization inside',
      text: 'The polarization vector is zero outside the sheet ($\\mathbf{P}_o=0$). Inside:',
      math: '\\begin{aligned}\\mathbf{P}_i&=\\mathbf{D}_i-\\epsilon_0\\mathbf{E}_i=\\mathbf{a}_x\\Big(1-\\frac{1}{3.2}\\Big)\\epsilon_0E_o\\\\&=\\mathbf{a}_x\\,0.6875\\,\\epsilon_0E_o\\quad(\\mathrm{C/m^2})\\end{aligned}',
      add: ['Prow'],
    },
    {
      title: 'Why $\\mathbf{E}_i$ is smaller: bound charges',
      extra: true,
      text: 'On the faces $\\rho_{ps}=\\mathbf{P}_i\\cdot\\mathbf{a}_n$: negative on the left face, positive on the right. Field lines of $\\mathbf{E}$ end on the negative bound charges, so only $1/\\epsilon_r$ of them cross the sheet. Change $\\epsilon_r$ with the slider.',
      math: '\\rho_{ps}=\\mp P_i=\\mp0.6875\\,\\epsilon_0E_o',
      show: ['axes', 'sheet', 'bound', 'Elines'],
      view: { position: [-0.4, -8.2, 0.4], target: [-0.4, 0, 0] },
    },
    {
      title: 'Back in free space on the right',
      extra: true,
      text: 'The same boundary condition at the right interface gives back the original $\\mathbf{D}_o$ and $\\mathbf{E}_o$.',
      math: '\\mathbf{D}_o=\\mathbf{D}_i,\\qquad \\mathbf{E}_o=\\frac{\\mathbf{D}_o}{\\epsilon_0}=\\mathbf{a}_xE_o',
      show: ['axes', 'sheet', 'Eout', 'Ein', 'Drow', 'Prow', 'bound'],
      view: 'home',
    },
  ],

  results(p) {
    const r = 1 - 1 / p.er;
    return [
      { label: 'D_i/(\\epsilon_0E_o)', value: '1' },
      { label: 'E_i/E_o=1/\\epsilon_r', value: (1 / p.er).toFixed(4) },
      { label: 'P_i/(\\epsilon_0E_o)=1-1/\\epsilon_r', value: r.toFixed(4) },
    ];
  },

  answer: '$$\\mathbf{D}_i=\\mathbf{a}_x\\epsilon_0E_o,\\qquad \\mathbf{E}_i=\\mathbf{a}_x\\frac{E_o}{3.2},$$ $$\\mathbf{P}_i=\\mathbf{a}_x\\,0.6875\\,\\epsilon_0E_o\\ \\ (\\mathrm{C/m^2})$$ $\\mathbf{D}$ is continuous across the faces; $\\mathbf{E}$ is reduced by the factor $\\epsilon_r$ inside the sheet.',
};
