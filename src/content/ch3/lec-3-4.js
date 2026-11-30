// Lecture 3-4 — Gauss's law and applications: sphere, cylinder and pillbox Gaussian surfaces;
// and why Gauss's law does not help for a dipole.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE } from '../../engine/math.js';
import { spherePoints, gridPoints, dots } from './_helpers.js';

const L = 1.6; // length of the Gaussian cylinder

export default {
  section: '3-4',
  title: "Gauss's Law and Applications",
  statement: `**Gauss's law:** the total outward flux of $\\mathbf{E}$ over any closed surface in free space equals the total charge enclosed divided by $\\epsilon_0$.

It is useful only when symmetry lets us choose a **Gaussian surface** over which the normal component of $\\mathbf{E}$ is constant (or zero). Then $\\oint\\mathbf{E}\\cdot d\\mathbf{s}$ becomes "$E$ times an area". The slider sets the size $r$ of the Gaussian surfaces.`,
  keyEquations: [
    { tex: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=\\frac{Q}{\\epsilon_0}', note: "Gauss's law (3-41)" },
    { tex: '\\mathbf{E}=\\mathbf{a}_R\\frac{q}{4\\pi\\epsilon_0R^2}', note: 'point charge: spherical surface' },
    { tex: '\\mathbf{E}=\\mathbf{a}_r\\frac{\\rho_\\ell}{2\\pi\\epsilon_0r}', note: 'infinite line charge: cylinder (3-40, Ex. 3-5)' },
    { tex: '\\mathbf{E}=\\pm\\mathbf{a}_z\\frac{\\rho_s}{2\\epsilon_0}', note: 'infinite plane charge: pillbox (3-42, Ex. 3-6)' },
  ],
  params: [
    { id: 'r', label: 'r', min: 0.4, max: 1.5, step: 0.01, value: 0.9, hint: 'size of the Gaussian surface' },
  ],
  camera: { position: [3.8, -5.4, 2.6], target: [0, 0, 0] },

  build(k, p) {
    const r = p.r;
    // sphere around a point charge
    const sph = k.group(
      k.charge([0, 0, 0], 1, { r: 0.12 }),
      k.label([0.18, 0, -0.18], 'q', { color: COLORS.pos }),
      k.sphere([0, 0, 0], r, { color: COLORS.gauss, opacity: 0.2, depthWrite: false }),
      k.line(k.circle([0, 0, 0], r, [0, 1, 0], 100), { color: COLORS.gauss, width: 2.5 }),
      k.vectorField((x) => x.clone().normalize(), spherePoints(36, r), { color: COLORS.E, scale: 0.4, mode: 'unit' }),
      k.label([-r * 0.72, 0, r * 0.72], 'S', { color: COLORS.gauss, offset: [-16, 14] }),
      k.dimension([0, 0, 0], [r * Math.cos(-2.5), 0, r * Math.sin(-2.5)], 'R', { color: '#444' }),
    );

    // cylinder around an infinite line charge
    const side = [];
    for (let i = 0; i < 12; i++) for (const z of [-0.5, 0, 0.5]) {
      const ph = (2 * Math.PI * (i + (z === 0 ? 0.5 : 0))) / 12;
      side.push(V(r * Math.cos(ph), r * Math.sin(ph), z * L));
    }
    const cyl = k.group(
      k.cylinder([0, 0, -2.2], [0, 0, 2.2], 0.03, { color: COLORS.pos }),
      k.label([0.1, 0, 1.95], '\\rho_\\ell', { color: COLORS.pos }),
      k.cylinder([0, 0, -L / 2], [0, 0, L / 2], r, { color: COLORS.gauss, opacity: 0.2, depthWrite: false }),
      k.line(k.circle([0, 0, L / 2], r), { color: COLORS.gauss, width: 2.5 }),
      k.line(k.circle([0, 0, -L / 2], r), { color: COLORS.gauss, width: 2.5 }),
      k.vectorField((x) => V(x.x, x.y, 0).normalize(), side, { color: COLORS.E, scale: 0.4, mode: 'unit' }),
      k.arrow([r * 0.45, 0, L / 2], [0, 0, 0.45], { color: COLORS.normal, head: 0.09, shaft: 0.012, label: 'd\\mathbf{s}', labelOffset: [16, 0] }),
      k.arrow([r * 0.45, 0, L / 2], [0.4, 0, 0], { color: COLORS.E, head: 0.1, shaft: 0.016 }),
      k.label([r * 0.45 + 0.45, 0, L / 2 + 0.18], '\\mathbf{E}\\perp d\\mathbf{s}', { color: '#444', size: 15 }),
      k.dimension([r + 0.18, 0, -L / 2], [r + 0.18, 0, L / 2], 'L', { color: '#444' }),
      k.dimension([0, 0, -L / 2], [r * Math.cos(-2.3), r * Math.sin(-2.3), -L / 2], 'r', { color: '#444' }),
    );

    // pillbox on an infinite sheet z = 0
    const A = r;
    const sheet = k.group(
      k.rect([-2, -1.6, 0], [4, 0, 0], [0, 3.2, 0], { color: COLORS.pos, opacity: 0.18, depthWrite: false }),
      dots(gridPoints([-1.85, -1.45, 0.005], [3.7, 0, 0], [0, 2.9, 0], 14, 11), { r: 0.025, color: COLORS.pos }),
      k.label([-1.75, -1.5, 0.12], '\\rho_s', { color: COLORS.pos }),
    );
    const hb = 0.35;
    const topPts = gridPoints([-A / 2 + 0.12, -A / 2 + 0.12, hb], [A - 0.24, 0, 0], [0, A - 0.24, 0], 2, 2);
    const box = k.group(
      sheet,
      k.box([-A / 2, -A / 2, -hb], [A / 2, A / 2, hb], { color: COLORS.gauss, opacity: 0.22, depthWrite: false, edges: COLORS.gauss }),
      k.vectorField(() => V(0, 0, 1), topPts, { color: COLORS.E, scale: 0.5, mode: 'unit' }),
      k.vectorField(() => V(0, 0, -1), topPts.map((q) => q.clone().setZ(-hb)), { color: COLORS.E, scale: 0.5, mode: 'unit' }),
      k.label([A / 2 + 0.3, 0, hb + 0.35], '\\mathbf{a}_z', { color: COLORS.E }),
      k.label([A / 2 + 0.35, 0, -hb - 0.35], '-\\mathbf{a}_z', { color: COLORS.E }),
      k.label([-A / 2 - 0.2, -A / 2, hb + 0.1], '\\text{area } A', { color: COLORS.gauss, size: 15 }),
    );

    // dipole: E·n is not constant on any simple surface
    const d = 0.5;
    const Ed = pointChargesE([{ q: 1, p: [0, 0, d / 2] }, { q: -1, p: [0, 0, -d / 2] }]);
    // Gaussian surface (a surface, not a solid): front wedge cut away so the dipole inside is visible
    const dsGeo = new THREE.SphereGeometry(r + 0.15, 72, 48, Math.PI * 1.065, Math.PI * 1.25);
    dsGeo.rotateX(Math.PI / 2); // poles on z; the 135° gap faces the camera
    const ds = k.mesh(dsGeo, { color: '#ffffff', side: 'double' });
    k.colorMesh(ds, (x) => Ed(x).dot(x.clone().normalize()) * (r + 0.15) ** 3, { map: 'diverging', range: [-1.4, 1.4] });
    const dip = k.group(
      ds,
      k.label([0, 0, r + 0.45], 'E_n\\ \\text{varies}', { color: '#444', occlude: true }),
    );
    const dipCharges = k.group(k.charge([0, 0, d / 2], 1, { r: 0.08 }), k.charge([0, 0, -d / 2], -1, { r: 0.08 }));

    return { axes: k.axes({ length: 0.6, origin: [-1.9, 1.3, -1.2] }), sph, cyl, box, dip, dipCharges };
  },

  steps: [
    {
      title: 'Point charge: a spherical surface',
      text: 'On a sphere centred on $q$, $\\mathbf{E}=\\mathbf{a}_RE_R$ is normal with constant magnitude, and $d\\mathbf{s}=\\mathbf{a}_Rds$.',
      math: '\\begin{aligned}\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}&=E_R(4\\pi R^2)=\\frac{q}{\\epsilon_0}\\\\ E_R&=\\frac{q}{4\\pi\\epsilon_0R^2}\\end{aligned}',
      show: ['sph'],
      view: { position: [2.5, -3.6, 1.7], target: [0, 0, 0] },
    },
    {
      title: 'Infinite line charge: a cylinder',
      text: 'By symmetry $\\mathbf{E}=\\mathbf{a}_rE_r$. On the side $d\\mathbf{s}=\\mathbf{a}_rr\\,d\\phi\\,dz$; on the top and bottom faces $\\mathbf{E}\\cdot d\\mathbf{s}=0$. The charge enclosed is $\\rho_\\ell L$ (Example 3-5).',
      math: '2\\pi rLE_r=\\frac{\\rho_\\ell L}{\\epsilon_0}\\;\\Rightarrow\\;\\mathbf{E}=\\mathbf{a}_r\\frac{\\rho_\\ell}{2\\pi\\epsilon_0r}',
      show: ['cyl'],
      view: 'home',
    },
    {
      title: 'Infinite plane charge: a pillbox',
      text: '$\\mathbf{E}$ is normal to the sheet. Only the top and bottom faces (area $A$) contribute, each $E_zA$; the enclosed charge is $\\rho_sA$ (Example 3-6). $E$ does not depend on the distance from the sheet: point, line and plane sources give $E\\propto1/R^2$, $1/r$ and a constant.',
      math: '2E_zA=\\frac{\\rho_sA}{\\epsilon_0}\\;\\Rightarrow\\;\\mathbf{E}=\\pm\\mathbf{a}_z\\frac{\\rho_s}{2\\epsilon_0}',
      show: ['box'],
      view: 'home',
    },
    {
      title: 'When Gauss\'s law does not help',
      text: 'For a dipole no simple surface has a constant normal component of $\\mathbf{E}$ (colour on the sphere: red outward, blue inward). The flux is zero, but that does not tell us $\\mathbf{E}$. Use Coulomb\'s law or the potential instead.',
      math: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=0\\quad\\text{but}\\quad\\mathbf{E}\\neq0',
      show: ['dip', 'dipCharges'],
      view: { position: [2.3, -3.3, 1.6], target: [0, 0, 0] },
    },
  ],

  results(p) {
    return [
      { label: '4\\pi\\epsilon_0E_R/q', value: `${(1 / p.r ** 2).toFixed(3)}\\ \\mathrm{m^{-2}}` },
      { label: '2\\pi\\epsilon_0E_r/\\rho_\\ell', value: `${(1 / p.r).toFixed(3)}\\ \\mathrm{m^{-1}}` },
      { label: '2\\epsilon_0E_z/\\rho_s', value: '1' },
    ];
  },
};
