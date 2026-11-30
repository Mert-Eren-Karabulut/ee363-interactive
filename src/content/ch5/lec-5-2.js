// Lecture 5-2 — Current density and Ohm's law.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { particles, rng } from './_helpers.js';

const HALF = 2.0; // half-length of the conductor
const RAD = 0.6; // its radius
const UDT = 1.0; // |u| Δt drawn in the scene

/** Filled polygon (fan) through the given points. */
function fan(k, pts, mat) {
  const c = pts.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / pts.length);
  const pos = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    pos.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return k.mesh(geo, mat);
}

export default {
  section: '5-2',
  title: "Current Density and Ohm's Law",
  statement: `Charge carriers (density $N$, charge $q$ each) moving with velocity $\\mathbf{u}$ carry a **current density** $\\mathbf{J}$ (A/m²). The current through a surface is the flux of $\\mathbf{J}$.

In a conductor the carriers drift under an applied $\\mathbf{E}$, and $\\mathbf{J}=\\sigma\\mathbf{E}$ — the point form of Ohm's law, from which $R=\\ell/\\sigma S$ follows. The slider $\\theta$ tilts $\\mathbf{u}$ (and later the surface) away from the normal.`,
  keyEquations: [
    { tex: 'I=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}\\quad(\\mathrm{A})', note: 'total current through $S$ = flux of $\\mathbf{J}$' },
    { tex: '\\mathbf{J}=\\rho\\mathbf{u}\\quad(\\mathrm{A/m^2})', note: 'convection current density; $\\rho=Nq$ free charge per unit volume, $\\mathbf{u}$ carrier velocity' },
    { tex: '\\mathbf{J}=\\sigma\\mathbf{E}\\quad(\\mathrm{A/m^2})', note: 'point form of Ohm’s law; $\\sigma=-\\rho_e\\mu_e$ conductivity (S/m)' },
    { tex: 'R=\\frac{\\ell}{\\sigma S}\\quad(\\Omega)', note: 'homogeneous conductor, length $\\ell$, uniform cross-section $S$; $G=1/R=\\sigma S/\\ell$ (S)' },
  ],
  params: [
    { id: 'th', label: '\\theta', min: 0, max: 70, step: 1, value: 30, unit: '^\\circ', hint: 'angle between u (or J) and the normal' },
  ],
  camera: { position: [2.6, -3.3, 1.7], target: [-0.3, 0, -0.3] },

  build(k, p) {
    const th = (p.th * Math.PI) / 180;
    const uh = V(Math.sin(th), 0, Math.cos(th)); // direction of u

    // ── A: carriers crossing a surface element Δs ──
    const h = 0.5; // half-side of Δs
    const patch = k.group(
      k.rect([-h, -h, 0], [2 * h, 0, 0], [0, 2 * h, 0], { color: COLORS.diff, opacity: 0.45, edges: COLORS.diff }),
      k.arrow([h - 0.12, h - 0.12, 0], [0, 0, 0.7], { color: COLORS.normal, label: '\\mathbf{a}_n', head: 0.12, shaft: 0.016 }),
      k.label([-h, h, 0.02], '\\Delta s', { color: COLORS.diff, offset: [-20, 0] }),
    );
    // the oblique prism of carriers that will cross Δs in Δt
    const off = uh.clone().multiplyScalar(-UDT);
    const base = [V(-h, -h, 0), V(h, -h, 0), V(h, h, 0), V(-h, h, 0)];
    const low = base.map((q) => q.clone().add(off));
    const prismMat = { color: COLORS.J, opacity: 0.16 };
    const prism = k.group(
      ...[0, 1, 2, 3].map((i) => fan(k, [base[i], base[(i + 1) % 4], low[(i + 1) % 4], low[i]], prismMat)),
      fan(k, low, prismMat),
      ...[0, 1, 2, 3].map((i) => k.line([base[i], low[i]], { color: '#b35900', width: 1.5, dashed: true })),
      k.line([...low, low[0]], { color: '#b35900', width: 1.5, dashed: true }),
      k.dimension(base[0], low[0], '|\\mathbf{u}|\\Delta t', { color: '#b35900', offset: [0, -0.2, 0] }),
    );
    // carriers: rows along u through a lattice of points of the plane z = 0
    const rows = [];
    for (const x of [-0.3, 0.05, 0.4]) for (const y of [-0.35, 0, 0.35]) rows.push([x - 0.05, y]);
    const per = 7, span = 2.8;
    const carriers = particles(k, rows.length * per, (i, t, out) => {
      const [x, y] = rows[Math.floor(i / per)];
      let s = ((i % per) / per) * span + 0.25 * t;
      s = (s % span) - 1.9; // from −1.9 to 0.9 along u
      out.set(x, y, 0).addScaledVector(uh, s);
    }, { r: 0.04, color: COLORS.pos });
    const uArrow = k.arrow(V(-1.7, 0, -0.2), uh.clone().multiplyScalar(0.8), { color: COLORS.u, label: '\\mathbf{u}', head: 0.16, shaft: 0.025 });
    const angle = th > 0.02 ? k.angleArc([-1.7, 0, -0.2], [0, 0, 1], uh, 0.45, '\\theta', { color: '#444' }) : k.group();
    const partA = k.group(carriers, uArrow, angle);

    // ── B: a conductor and a cut surface S (tilted by θ) ──
    const cond = k.cylinder([-HALF, 0, 0], [HALF, 0, 0], RAD, { color: '#c8834a', metal: true, opacity: 0.28 });
    const jl = [];
    for (const [y, z] of [[0, 0], [0.32, 0.2], [-0.32, 0.2], [0, -0.38], [0.36, -0.22], [-0.36, -0.22], [0, 0.42]]) {
      const pts = [[-HALF, y, z], [HALF, y, z]];
      jl.push(k.line(pts, { color: COLORS.J, width: 2.4, opacity: 0.85 }), k.flow(pts, { color: '#e67700', size: 0.035, speed: 0.5, count: 9 }));
    }
    const conductor = k.group(cond);
    // J lines in their own layer, so the electron-drift step can thin them out
    const jlines = k.group(...jl, k.label([HALF + 0.3, 0, 0.35], '\\mathbf{J}', { color: '#b35900' }));
    const ell = Array.from({ length: 64 }, (_, i) => {
      const t = (2 * Math.PI * i) / 64;
      return V(-RAD * Math.sin(t) * Math.tan(th), RAD * Math.cos(t), RAD * Math.sin(t));
    });
    const nS = V(Math.cos(th), 0, Math.sin(th));
    const surface = k.group(
      fan(k, ell, { color: COLORS.gauss, opacity: 0.45 }),
      k.line([...ell, ell[0]], { color: COLORS.gauss, width: 3 }),
      k.arrow([0, 0, 0], nS.clone().multiplyScalar(0.9), { color: COLORS.normal, label: 'd\\mathbf{s}', head: 0.13, shaft: 0.018 }),
      k.label(ell[16].clone().add(V(0, 0, 0.25)), 'S', { color: COLORS.gauss }),
    );

    // ── C: conduction, Ohm's law and resistance ──
    // E drawn above the wire (in front of it, it looked as if it were inside)
    const Earr = [-1.2, 0, 1.2].map((x) => k.arrow([x - 0.3, 0, RAD + 0.3], [0.6, 0, 0], { color: COLORS.E, head: 0.16, shaft: 0.03 }));
    const rnd = rng(5);
    const eBase = Array.from({ length: 40 }, () => [rnd() * 2 * HALF, (rnd() * 2 - 1) * 0.42, (rnd() * 2 - 1) * 0.42, rnd() * 6.28]);
    const electrons = particles(k, eBase.length, (i, t, out) => {
      const [x0, y, z, ph] = eBase[i];
      const x = ((x0 - 0.18 * t) % (2 * HALF) + 2 * HALF) % (2 * HALF) - HALF; // slow drift along −E
      out.set(x + 0.05 * Math.sin(9 * t + ph), y + 0.05 * Math.cos(7 * t + ph), z + 0.05 * Math.sin(8 * t + 2 * ph));
    }, { r: 0.03, color: COLORS.neg });
    const ohm = k.group(...Earr, electrons,
      k.label([1.2 + 0.45, 0, RAD + 0.32], '\\mathbf{E}', { color: COLORS.E }),
      k.label([-0.4, 0, RAD + 0.7], '\\text{electrons drift along }-\\mathbf{E}', { color: COLORS.neg, size: 14 }),
    );
    const terminals = k.group(
      k.disk([-HALF - 0.01, 0, 0], RAD, [-1, 0, 0], { color: COLORS.pos, opacity: 0.6 }),
      k.disk([HALF + 0.01, 0, 0], RAD, [1, 0, 0], { color: COLORS.neg, opacity: 0.6 }),
      k.label([-HALF - 0.25, 0, RAD + 0.15], '1\\ (+)', { color: COLORS.pos }),
      k.label([HALF + 0.25, 0, RAD + 0.15], '2', { color: COLORS.neg }),
      k.dimension([-HALF, 0, -RAD - 0.35], [HALF, 0, -RAD - 0.35], '\\ell', { color: '#444' }),
      k.label([0, 0, -RAD - 0.75], 'V_{12}=E\\ell', { color: '#444' }),
      k.label([-HALF - 0.1, -0.2, -0.15], 'S', { color: '#444', offset: [-16, 0] }),
      k.label([-1.3, 0, 0], '\\sigma', { color: '#8a5a2b', size: 20 }),
    );

    return { patch, prism, partA, conductor, jlines, surface, ohm, terminals };
  },

  steps: [
    {
      title: 'A) Convection current: charges crossing $\\Delta s$',
      text: 'Steady motion of one kind of charge carriers ($N$ per unit volume, charge $q$ each) across an element of surface $\\Delta s$ with velocity $\\mathbf{u}$. In a time $\\Delta t$, those inside the oblique prism of slant length $|\\mathbf{u}|\\Delta t$ cross $\\Delta s$. Tilt $\\mathbf{u}$ with $\\theta$: the prism gets flatter.',
      math: '\\Delta Q=Nq\\,\\mathbf{u}\\cdot\\mathbf{a}_n\\,\\Delta s\\,\\Delta t\\quad(\\mathrm{C})',
      show: ['patch', 'prism', 'partA'],
      view: { position: [2.6, -3.3, 1.7], target: [-0.3, 0, -0.3] },
    },
    {
      title: 'Current density',
      text: 'Current is the rate of change of charge. Writing $\\Delta\\mathbf{s}=\\mathbf{a}_n\\Delta s$:',
      math: '\\begin{gathered}\\Delta I=\\frac{\\Delta Q}{\\Delta t}=Nq\\,\\mathbf{u}\\cdot\\mathbf{a}_n\\Delta s\\\\[4pt] =Nq\\,\\mathbf{u}\\cdot\\Delta\\mathbf{s}\\quad(\\mathrm{A})\\\\[4pt] \\mathbf{J}=Nq\\mathbf{u}\\quad(\\mathrm{A/m^2})\\\\[4pt] \\Delta I=\\mathbf{J}\\cdot\\Delta\\mathbf{s}\\end{gathered}',
    },
    {
      title: 'Current through a surface',
      text: 'The total current flowing through an arbitrary surface $S$ is the flux of $\\mathbf{J}$ through $S$. Tilt the cut with $\\theta$: the area grows as $1/\\cos\\theta$ but $\\mathbf{J}\\cdot d\\mathbf{s}$ shrinks as $\\cos\\theta$ — the same $I$ crosses every cut of the wire.',
      math: 'I=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}\\quad(\\mathrm{A})',
      show: ['conductor', 'jlines', 'surface'],
      view: { position: [3.2, -4.6, 2.4], target: [0, 0, 0] },
    },
    {
      title: 'Convection current density',
      text: '$\\rho=Nq$ is the free charge per unit volume and $\\mathbf{u}$ the velocity of the charge carriers: electron beams, charged particles in a gas — current not governed by Ohm’s law (see Ex. 5-1).',
      math: '\\mathbf{J}=\\rho\\mathbf{u}\\quad(\\mathrm{A/m^2})',
      show: ['patch', 'prism', 'partA'],
      view: { position: [2.6, -3.3, 1.7], target: [-0.3, 0, -0.3] },
    },
    {
      title: 'B) Conduction current',
      text: 'There may be more than one kind of carrier (electrons, holes, ions) drifting with different velocities. Electrons drift with the average velocity $\\mathbf{u}=-\\mu_e\\mathbf{E}$ (m/s), $\\mu_e$ = electron mobility (m²/V·s; copper $3.2\\times10^{-3}$). $\\rho_e=-Ne$ is the charge density of the drifting electrons, a negative quantity.',
      math: '\\begin{gathered}\\mathbf{J}=\\sum_iN_iq_i\\mathbf{u}_i\\quad(\\mathrm{A/m^2})\\\\[4pt] \\mathbf{u}=-\\mu_e\\mathbf{E},\\qquad \\mathbf{J}=-\\rho_e\\mu_e\\mathbf{E}\\end{gathered}',
      show: ['conductor', 'jlines', 'ohm'],
      style: { jlines: { opacity: 0.3 } },
      view: { position: [1.2, -5.6, 1.6], target: [0, 0, 0] },
    },
    {
      title: 'Point form of Ohm’s law',
      text: '$\\sigma=-\\rho_e\\mu_e$ is the conductivity (A/V·m or S/m). Isotropic materials for which this linear relation holds are called **ohmic media**. For semiconductors $\\sigma$ depends on the concentration and mobility of both electrons and holes: $\\sigma=-\\rho_e\\mu_e+\\rho_h\\mu_h$, where in general $\\mu_e\\neq\\mu_h$.',
      math: '\\mathbf{J}=\\sigma\\mathbf{E}\\quad(\\mathrm{A/m^2})',
      style: { jlines: { opacity: 0.3 } },
    },
    {
      title: 'V–I relation of a uniform conductor',
      text: 'A piece of homogeneous material of conductivity $\\sigma$, length $\\ell$ and uniform cross-section $S$. Within the conducting material $\\mathbf{J}=\\sigma\\mathbf{E}$. The voltage between the two terminals and the total current are',
      math: '\\begin{gathered}V_{12}=E\\ell\\quad\\text{or}\\quad E=\\frac{V_{12}}{\\ell}\\\\[4pt] I=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}=JS\\quad\\text{or}\\quad J=\\frac{I}{S}\\end{gathered}',
      show: ['conductor', 'jlines', 'ohm', 'terminals'],
      style: { jlines: { opacity: 0.45 } },
      view: { position: [1.2, -5.6, 1.6], target: [0, 0, -0.1] },
    },
    {
      title: 'Resistance and conductance',
      text: 'Since $\\mathbf{J}=\\sigma\\mathbf{E}$:',
      math: '\\begin{gathered}\\frac{I}{S}=\\sigma\\frac{V_{12}}{\\ell}\\;\\Rightarrow\\;V_{12}=\\Big(\\frac{\\ell}{\\sigma S}\\Big)I=RI\\\\[4pt] R=\\frac{\\ell}{\\sigma S}\\ (\\Omega),\\qquad G=\\frac{1}{R}=\\sigma\\frac{S}{\\ell}\\ (\\mathrm{S})\\end{gathered}',
      style: { jlines: { opacity: 0.45 } },
    },
  ],

  results(p) {
    const c = Math.cos((p.th * Math.PI) / 180);
    return [
      { label: '\\cos\\theta=\\mathbf{a}_u\\cdot\\mathbf{a}_n', value: c.toFixed(3) },
      { label: '\\Delta Q\\,/\\,(Nq|\\mathbf{u}|\\Delta s\\Delta t)', value: c.toFixed(3) },
      { label: '\\text{cut area}/S', value: (1 / c).toFixed(3) },
    ];
  },
};
