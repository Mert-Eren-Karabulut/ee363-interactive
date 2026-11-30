// Lecture 3-8 — Electric flux density D and the dielectric constant.
// A dielectric slab between charged plates (fixed free charge ±ρs): D is the same everywhere,
// E is reduced by εr inside the slab, P = D − ε0E lives only in the slab, bound charges on its faces.
import { COLORS } from '../../engine/colors.js';
import { gridPoints, dots, plateZ } from './_helpers.js';

const HX = 2.0, HY = 0.8, ZP = 1.05, ZS = 0.42; // plate half-width/depth, plate height, slab half-thickness
const COL = { D: -1.25, E: 0, P: 1.25 }; // x of the three arrow columns
const LA = 0.52; // drawn length of D (and of E in vacuum)

export default {
  section: '3-8',
  title: 'Electric Flux Density and Dielectric Constant',
  statement: `Inside a dielectric the divergence of $\\mathbf{E}$ involves both free and bound charge. Defining the **electric flux density** (electric displacement) $\\mathbf{D}=\\epsilon_0\\mathbf{E}+\\mathbf{P}$ removes the bound charge from the equations: $\\nabla\\cdot\\mathbf{D}$ depends only on the free charge.

Scene: plates with fixed free charge $\\pm\\rho_s$ and a dielectric slab between them. Change $\\epsilon_r$ and compare the three columns $\\mathbf{D}$, $\\mathbf{E}$, $\\mathbf{P}$.`,
  keyEquations: [
    { tex: '\\nabla\\cdot\\mathbf{E}=\\frac{1}{\\epsilon_0}(\\rho+\\rho_p)', note: 'free + bound charge (3-95)' },
    { tex: '\\mathbf{D}=\\epsilon_0\\mathbf{E}+\\mathbf{P}\\quad(\\mathrm{C/m^2})', note: '(3-97)' },
    { tex: '\\nabla\\cdot\\mathbf{D}=\\rho,\\qquad\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=Q', note: "free charge only; Gauss's law (3-98, 3-100)" },
    { tex: '\\mathbf{P}=\\epsilon_0\\chi_e\\mathbf{E}', note: 'linear isotropic medium; $\\chi_e$ electric susceptibility (3-101)' },
    { tex: '\\mathbf{D}=\\epsilon_0(1+\\chi_e)\\mathbf{E}=\\epsilon_0\\epsilon_r\\mathbf{E}=\\epsilon\\mathbf{E}', note: '(3-102)' },
    { tex: '\\epsilon_r=1+\\chi_e=\\frac{\\epsilon}{\\epsilon_0}', note: 'relative permittivity, dielectric constant (3-103)' },
  ],
  params: [
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 4 },
  ],
  camera: { position: [0.5, -6.3, 0.9], target: [0, 0, 0] },

  build(k, p) {
    const er = p.er;
    const plates = k.group(
      plateZ(k, [0, 0, ZP + 0.03], HX, HY, 0.06),
      plateZ(k, [0, 0, -ZP - 0.03], HX, HY, 0.06),
    );
    const top = gridPoints([-HX + 0.12, -HY + 0.12, ZP - 0.03], [2 * HX - 0.24, 0, 0], [0, 2 * HY - 0.24, 0], 14, 4);
    const free = k.group(
      dots(top, { r: 0.035, color: COLORS.pos }),
      dots(top.map((q) => q.clone().setZ(-ZP + 0.03)), { r: 0.035, color: COLORS.neg }),
      k.label([HX + 0.45, 0, ZP + 0.05], '+\\rho_s', { color: COLORS.pos, occlude: true }),
      k.label([HX + 0.45, 0, -ZP - 0.05], '-\\rho_s', { color: COLORS.neg, occlude: true }),
    );
    const slab = k.group(
      k.box([-HX, -HY, -ZS], [HX, HY, ZS], { color: COLORS.dielectric, opacity: 0.1 + 0.03 * er, depthWrite: false, edges: '#1c7c63' }),
      k.label([HX + 0.4, 0, 0], '\\epsilon_r', { color: '#1c7c63', occlude: true }),
    );
    const Pn = 1 - 1 / er; // |P| / ρs  = |ρps| / ρs
    const face = gridPoints([-HX + 0.15, -HY + 0.15, ZS + 0.02], [2 * HX - 0.3, 0, 0], [0, 2 * HY - 0.3, 0], Math.max(2, Math.round(14 * Pn)), 4);
    const bound = Pn > 0.02 ? k.group(
      dots(face, { r: 0.03, color: COLORS.neg }),
      dots(face.map((q) => q.clone().setZ(-ZS - 0.02)), { r: 0.03, color: COLORS.pos }),
      k.label([HX + 0.45, 0, ZS], '-\\rho_{ps}', { color: COLORS.neg, occlude: true }),
      k.label([HX + 0.45, 0, -ZS], '+\\rho_{ps}', { color: COLORS.pos, occlude: true }),
    ) : k.group();

    // arrow columns: centred in each region (upper gap, slab, lower gap); all pointing −z
    const zc = [(ZP + ZS) / 2, 0, -(ZP + ZS) / 2];
    const col = (x, lens, color) => k.group(...lens.map((L, i) => L > 0.02 ? k.arrow([x, -HY - 0.02, zc[i] + L / 2], [0, 0, -L], { color, glow: true, head: Math.min(0.16, L * 0.45), shaft: 0.03 }) : null));
    const D = k.group(col(COL.D, [LA, LA, LA], COLORS.D), k.label([COL.D, -HY, ZP + 0.3], '\\mathbf{D}', { color: COLORS.D, size: 20 }));
    const E = k.group(col(COL.E, [LA, LA / er, LA], COLORS.E), k.label([COL.E, -HY, ZP + 0.3], '\\mathbf{E}', { color: COLORS.E, size: 20 }));
    const P = k.group(col(COL.P, [0, LA * Pn, 0], COLORS.P), k.label([COL.P, -HY, ZP + 0.3], '\\mathbf{P}', { color: COLORS.P, size: 20 }),
      k.label([COL.P, -HY, zc[0]], '0', { color: COLORS.P }), k.label([COL.P, -HY, zc[2]], '0', { color: COLORS.P }));

    // Gaussian pillbox from inside the upper plate down into the slab
    const pill = k.group(
      k.box([-1.9, -0.45, 0.15], [-0.65, 0.45, ZP + 0.04], { color: COLORS.gauss, opacity: 0.25, depthWrite: false, edges: COLORS.gauss }),
      k.label([-1.95, -0.45, 0.25], 'S', { color: COLORS.gauss, offset: [-12, 0] }),
    );

    return { plates, free, slab, bound, D, E, P, pill };
  },

  steps: [
    {
      title: 'Free and bound charges',
      text: 'Free charge $\\pm\\rho_s$ sits on the plates. The slab polarizes and bound charges $\\mp\\rho_{ps}$ appear on its faces. $\\mathbf{E}$ is produced by both kinds:',
      math: '\\nabla\\cdot\\mathbf{E}=\\frac{1}{\\epsilon_0}(\\rho+\\rho_p)',
      show: ['plates', 'free', 'slab', 'bound'],
    },
    {
      title: 'The electric flux density $\\mathbf{D}$',
      text: 'With $\\rho_p=-\\nabla\\cdot\\mathbf{P}$ we get $\\nabla\\cdot(\\epsilon_0\\mathbf{E}+\\mathbf{P})=\\rho$. $\\mathbf{D}$ sees only the free charge, so here it is the same in the gaps and in the slab: $D=\\rho_s$.',
      math: '\\mathbf{D}=\\epsilon_0\\mathbf{E}+\\mathbf{P},\\qquad\\nabla\\cdot\\mathbf{D}=\\rho',
      add: ['D'],
    },
    {
      title: '$\\mathbf{E}$ is reduced in the dielectric',
      text: 'The bound charges partly cancel the field of the free charges inside the slab.',
      math: 'E_{\\text{gap}}=\\frac{\\rho_s}{\\epsilon_0},\\qquad E_{\\text{slab}}=\\frac{\\rho_s}{\\epsilon_0\\epsilon_r}=\\frac{D}{\\epsilon}',
      add: ['E'],
    },
    {
      title: 'Polarization: $\\mathbf{P}=\\mathbf{D}-\\epsilon_0\\mathbf{E}$',
      text: '$\\mathbf{P}$ exists only in the dielectric. Its value equals the bound surface charge density on the faces.',
      math: 'P=\\epsilon_0\\chi_eE=\\Big(1-\\frac{1}{\\epsilon_r}\\Big)\\rho_s=\\rho_{ps}',
      add: ['P'],
      style: { D: { opacity: 0.5 }, E: { opacity: 0.5 }, free: { opacity: 0.5 } },
    },
    {
      title: "Gauss's law for $\\mathbf{D}$",
      text: 'The flux of $\\mathbf{D}$ out of $S$ equals the **free** charge inside, although $S$ also encloses bound charge. $\\epsilon_0$ does not appear.',
      math: '\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=Q\\quad(\\mathrm{C})',
      show: ['plates', 'free', 'slab', 'bound', 'D', 'pill'],
      style: { plates: { opacity: 0.35 }, slab: { opacity: 0.5 } },
    },
    {
      title: 'Linear, isotropic, homogeneous: a simple medium',
      text: '$\\chi_e$ (and so $\\epsilon_r$) is a constant. Air: $\\epsilon_r=1.00059$; Table 3-1 lists others. For anisotropic crystals $\\epsilon$ is a tensor and $\\mathbf{D}\\not\\parallel\\mathbf{E}$.',
      math: '\\mathbf{D}=\\epsilon_0(1+\\chi_e)\\mathbf{E}=\\epsilon_0\\epsilon_r\\mathbf{E}=\\epsilon\\mathbf{E}',
      show: ['plates', 'free', 'slab', 'bound', 'D', 'E', 'P'],
    },
  ],

  results(p) {
    return [
      { label: '\\chi_e=\\epsilon_r-1', value: (p.er - 1).toFixed(2) },
      { label: 'D/\\rho_s', value: '1' },
      { label: '\\epsilon_0E_{\\text{slab}}/\\rho_s=1/\\epsilon_r', value: (1 / p.er).toFixed(3) },
      { label: 'P/\\rho_s=\\rho_{ps}/\\rho_s', value: (1 - 1 / p.er).toFixed(3) },
    ];
  },
};
