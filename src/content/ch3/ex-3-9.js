// Example 3-9 (Cheng) — E on the axis of a uniformly charged circular disk, via the potential.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { plot2D, gridPoints, dots, fan } from './_helpers.js';

const B = 1.0; // disk radius b (drawn)
const Ez = (z) => 1 - z / Math.sqrt(z * z + B * B); // E_z in units of ρs/(2ε0), z > 0
const PO = [1.9, 0, -0.9];

export default {
  id: '3-9',
  section: '3-5',
  title: 'Field on the axis of a charged disk',
  source: 'book',
  statement: `Obtain a formula for the electric field intensity on the axis of a circular disk of radius $b$ that carries a uniform surface charge density $\\rho_s$.

No surface with constant $E_n$ exists, so Gauss's law does not help. Find $V$ first with Eq. (3-62), then $\\mathbf{E}=-\\nabla V$. Move $P$ along the axis with the slider.`,

  params: [
    { id: 'z', label: 'z/b', min: 0.05, max: 3, step: 0.01, value: 0.8 },
  ],
  camera: { position: [2.1, -4.9, 2.0], target: [0.75, 0, 0.45] },

  build(k, p) {
    const z = p.z * B;
    const disk = k.group(
      k.disk([0, 0, 0], B, [0, 0, 1], { color: COLORS.pos, opacity: 0.3, depthWrite: false }),
      k.line(k.circle([0, 0, 0], B), { color: COLORS.pos, width: 2.5 }),
      dots(gridPoints([-B, -B, 0.01], [2 * B, 0, 0], [0, 2 * B, 0], 13, 13).filter((q) => Math.hypot(q.x, q.y) < B * 0.97), { r: 0.022, color: COLORS.pos }),
      k.label([-B * 0.8, -B * 0.6, 0.12], '\\rho_s', { color: COLORS.pos }),
      k.dimension([0, 0, 0.02], [B * Math.cos(-2.2), B * Math.sin(-2.2), 0.02], 'b', { color: '#444' }),
      k.axes({ length: [1.4, 1.4, 2.3] }),
    );
    const P = V(0, 0, z);
    const point = k.group(k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P(0,0,z)', { color: '#222', offset: [-44, 8] }));
    // element ds' = r' dr' dφ' and the ring it belongs to
    const rp = 0.62, ph = 0.55, dr = 0.16, dph = 0.42;
    const ring = [];
    for (let i = 0; i <= 96; i++) { const t = (2 * Math.PI * i) / 96; ring.push(V(rp * Math.cos(t), rp * Math.sin(t), 0.012)); }
    const patch = [];
    for (let i = 0; i <= 8; i++) { const t = ph - dph / 2 + (dph * i) / 8; patch.push(V((rp - dr / 2) * Math.cos(t), (rp - dr / 2) * Math.sin(t), 0.02)); }
    for (let i = 8; i >= 0; i--) { const t = ph - dph / 2 + (dph * i) / 8; patch.push(V((rp + dr / 2) * Math.cos(t), (rp + dr / 2) * Math.sin(t), 0.02)); }
    const Q = V(rp * Math.cos(ph), rp * Math.sin(ph), 0.02);
    const elem = k.group(
      k.line(ring, { color: COLORS.diff, width: 2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([...patch, patch[0]], { color: COLORS.diff, width: 3 }),
      fan(k, patch, { color: COLORS.diff, opacity: 0.8 }),
      k.line([Q, P], { color: '#555', width: 2 }),
      k.label(Q.clone().lerp(P, 0.55), 'R=\\sqrt{z^2+r\'^2}', { color: '#555', offset: [62, 6] }),
      k.label(Q, "ds'=r'dr'd\\phi'", { color: COLORS.diff, offset: [58, -26] }),
      k.line([[0, 0, 0.012], Q.clone().setZ(0.012)], { color: COLORS.diff, width: 1.5 }),
      k.label(Q.clone().multiplyScalar(0.5), "r'", { color: COLORS.diff, offset: [-4, -16] }),
    );
    const Earrow = k.group(
      k.arrow(P, [0, 0, 0.25 + 0.9 * Ez(z)], { color: COLORS.E, glow: true, head: 0.16, label: '\\mathbf{E}', labelOffset: [16, 0] }),
      k.arrow(P.clone().negate(), [0, 0, -(0.25 + 0.9 * Ez(z))], { color: COLORS.E, opacity: 0.5, head: 0.16 }),
      k.label(P.clone().negate(), 'z<0', { color: '#666', offset: [-30, 0] }),
    );
    // E_z(z) compared with the infinite sheet and the point charge
    const sx = 0.6, sy = 1.6;
    const plot = plot2D(k, {
      origin: PO, ex: [1, 0, 0], ey: [0, 0, 1], sx, sy, xRange: [0, 3.2], yRange: [0, 1.2],
      xLabel: 'z/b', yLabel: 'E_z\\ [\\rho_s/2\\epsilon_0]', yLabelColor: COLORS.E,
      xTicks: [{ x: 1, tex: '1' }, { x: 2, tex: '2' }, { x: 3, tex: '3' }],
      yTicks: [{ y: 1, tex: '1' }],
      curves: [
        { fn: () => 1, x0: 0, x1: 3.2, color: '#868e96', width: 2, dashed: true },
        { fn: (x) => 0.5 / (x * x), x0: 0.62, x1: 3.2, color: COLORS.pos, width: 2.5, dashed: true },
        { fn: (x) => Ez(x * B), x0: 0, x1: 3.2, color: COLORS.E, width: 4 },
      ],
    });
    const P2 = plot.userData.P;
    plot.add(k.sphere(P2(p.z, Ez(z)), 0.05, { color: COLORS.E }));
    plot.add(k.label(P2(2.4, 1.0), '\\text{infinite sheet}', { color: '#868e96', size: 14, offset: [0, 14] }));
    plot.add(k.label(P2(1.05, 0.5 / 1.1), '\\frac{Q}{4\\pi\\epsilon_0z^2}', { color: COLORS.pos, size: 14, offset: [30, 14] }));
    return { disk, point, elem, Earrow, plot };
  },

  steps: [
    {
      title: 'A uniformly charged disk',
      text: 'Radius $b$ in the $xy$-plane; field point $P(0,0,z)$ on the axis.',
      show: ['disk', 'point'],
    },
    {
      title: "An element $ds'$",
      text: 'Cylindrical coordinates; the distance from the element to $P$:',
      math: "ds'=r'dr'd\\phi',\\qquad R=\\sqrt{z^2+r'^2}",
      add: ['elem'],
      focus: ['elem', 'point'],
      style: { disk: { opacity: 0.45 } },
      view: { position: [1.5, -3.6, 1.9], target: [0.35, 0.1, 0.3] },
    },
    {
      title: 'The potential on the axis',
      text: 'A scalar integral (Eq. 3-62), referred to infinity:',
      math: "\\begin{aligned}V&=\\frac{\\rho_s}{4\\pi\\epsilon_0}\\int_0^{2\\pi}\\!\\!\\int_0^b\\frac{r'}{(z^2+r'^2)^{1/2}}dr'd\\phi'\\\\&=\\frac{\\rho_s}{2\\epsilon_0}\\big[(z^2+b^2)^{1/2}-|z|\\big]\\end{aligned}",
    },
    {
      title: '$\\mathbf{E}=-\\nabla V$',
      text: 'On the axis only $\\partial V/\\partial z$ matters (by symmetry $E$ has no other component there). For $z<0$ the absolute value $|z|$ gives $-\\mathbf{a}_z\\frac{\\rho_s}{2\\epsilon_0}[1+z(z^2+b^2)^{-1/2}]$: the mirror image below the disk.',
      math: '\\begin{aligned}\\mathbf{E}&=-\\mathbf{a}_z\\frac{\\partial V}{\\partial z}\\\\&=\\mathbf{a}_z\\frac{\\rho_s}{2\\epsilon_0}\\big[1-z(z^2+b^2)^{-1/2}\\big],\\ z>0\\end{aligned}',
      show: ['disk', 'point', 'Earrow'],
      view: 'home',
    },
    {
      title: 'Near and far',
      text: 'Very close to the disk it looks like an infinite sheet, $E\\to\\rho_s/2\\epsilon_0$. Far away ($z\\gg b$) expand $(1+b^2/z^2)^{-1/2}\\cong1-b^2/2z^2$: the disk looks like a point charge $Q=\\pi b^2\\rho_s$.',
      math: '\\mathbf{E}\\cong\\mathbf{a}_z\\frac{\\pi b^2\\rho_s}{4\\pi\\epsilon_0z^2}=\\mathbf{a}_z\\frac{Q}{4\\pi\\epsilon_0z^2},\\quad z\\gg b',
      show: ['disk', 'point', 'Earrow', 'plot'],
      view: { position: [2.7, -7.0, 1.7], target: [1.55, 0, 0.55] },
    },
  ],

  results(p) {
    const z = p.z;
    return [
      { label: 'E_z\\ \\ [\\rho_s/2\\epsilon_0]', value: Ez(z * B).toFixed(4) },
      { label: '\\text{point-charge approx.}', value: (0.5 / (z * z)).toFixed(4) },
      { label: 'V\\ \\ [\\rho_sb/2\\epsilon_0]', value: (Math.sqrt(z * z + 1) - z).toFixed(4) },
    ];
  },

  answer: '$$\\mathbf{E}=\\mathbf{a}_z\\frac{\\rho_s}{2\\epsilon_0}\\Big[1-\\frac{z}{\\sqrt{z^2+b^2}}\\Big],\\quad z>0$$ (and the mirror image for $z<0$). It tends to the infinite-sheet value $\\rho_s/2\\epsilon_0$ as $z\\to0$ and to $Q/4\\pi\\epsilon_0z^2$ for $z\\gg b$.',
};
