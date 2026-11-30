// Lecture 4-4.2 — Line charge and parallel conducting cylinder (Figs. 4-5, 4-8).
// Cross-section in the scene xy-plane; the cylinder axis is the z-axis.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { lineCharge, linesE, linesV } from './_helpers.js';

const H = 0.9; // half-length of the piece of cylinder drawn
const X0 = -2.4, X1 = 3.4, Y0 = -2.4, Y1 = 2.4;

export default {
  section: '4-4.2',
  title: 'Line Charge and Parallel Conducting Cylinder',
  statement: `A line charge $\\rho_\\ell$ lies at distance $d$ from the axis of a parallel conducting circular cylinder of radius $a$ (both infinitely long). An image line charge $-\\rho_\\ell$ at the **inverse point** $d_i=a^2/d$ makes the cylinder surface an equipotential.

Move the point $M$ around the cylinder: the ratio $r_i/r$ stays equal to $a/d$.`,
  keyEquations: [
    { tex: '\\rho_i=-\\rho_\\ell', note: 'trial image line charge (4-38)' },
    { tex: 'V_M=\\frac{\\rho_\\ell}{2\\pi\\epsilon_0}\\ln\\frac{r_i}{r}', note: 'potential at $M$ on the cylinder (4-40); equipotential if $r_i/r=$ const (4-41)' },
    { tex: '\\frac{r_i}{r}=\\frac{d_i}{a}=\\frac{a}{d}\\;\\Rightarrow\\;d_i=\\frac{a^2}{d}', note: 'similar triangles $OMP_i$ and $OPM$ (4-42, 4-43)' },
    { tex: 'a=\\Big|\\frac{2kb}{k^2-1}\\Big|,\\quad c=\\frac{k^2+1}{k^2-1}b,\\quad c^2=a^2+b^2', note: 'equipotential circles $r_2/r_1=k$ of a pair $\\pm\\rho_\\ell$ at $x=\\pm b$ (4-51–4-53)' },
  ],
  params: [
    { id: 'a', label: 'a', min: 0.5, max: 1.2, step: 0.01, value: 0.9, hint: 'cylinder radius' },
    { id: 'd', label: 'd', min: 1.3, max: 2.8, step: 0.01, value: 2.0, hint: 'distance of ρℓ from the axis' },
    { id: 'phiM', label: '\\phi_M', min: 0, max: 360, step: 1, value: 60, unit: '^\\circ', hint: 'position of M on the cylinder' },
  ],
  camera: { position: [1.4, -5.6, 4.4], target: [0.5, 0, 0] },

  build(k, p) {
    const a = p.a, d = Math.max(p.d, a + 0.2), di = (a * a) / d;
    const cs = [{ l: 1, x: d, y: 0 }, { l: -1, x: di, y: 0 }];
    const E = linesE(cs), Vf = linesV(cs);

    // cut-away: solid below the cross-section plane z = 0 (its top face is the cross-section), a faint
    // ghost above it (so the image line charge inside the cylinder stays visible)
    const cylGhost = k.cylinder([0, 0, 0], [0, 0, H], a, { color: COLORS.conductor, opacity: 0.16, depthWrite: false, segments: 96 });
    const cyl = k.group(
      k.cylinder([0, 0, -H], [0, 0, 0], a, { color: COLORS.conductor, metal: true, segments: 96 }),
      k.line(k.circle([0, 0, 0.002], a, [0, 0, 1], 120), { color: '#495057', width: 3 }),
      k.label([-a * 0.78 - 0.12, -a * 0.78 - 0.12, 0.02], '\\text{conducting cylinder}', { color: '#333', size: 14, occlude: true }),
    );
    const line = lineCharge(k, [d, 0, -H], [d, 0, H], +1, { label: '\\rho_\\ell' });
    const image = lineCharge(k, [di, 0, -H], [di, 0, H], -1, { label: '-\\rho_\\ell', labelOffset: [-24, 20] });

    // geometry of Fig. 4-5b
    const ph = (p.phiM * Math.PI) / 180;
    const M = V(a * Math.cos(ph), a * Math.sin(ph), 0.01);
    const O = V(0, 0, 0.01), P = V(d, 0, 0.01), Pi = V(di, 0, 0.01);
    const geo = k.group(
      k.line([O, M], { color: '#333', width: 2 }),
      k.line([O, P], { color: '#333', width: 1.5 }),
      k.line([M, P], { color: COLORS.pos, width: 2.5 }),
      k.line([M, Pi], { color: COLORS.neg, width: 2.5 }),
      k.sphere(M, 0.045, { color: '#111' }),
      k.label(M.clone().multiplyScalar(1.18), 'M', { color: '#111' }),
      k.label(O, 'O', { color: '#111', offset: [-16, -12] }),
      k.label(P, 'P', { color: COLORS.pos, offset: [0, 18] }),
      k.label(Pi, 'P_i', { color: COLORS.neg, offset: [18, -16] }),
      k.label(M.clone().add(P).multiplyScalar(0.5), 'r', { color: COLORS.pos }),
      k.label(M.clone().add(Pi).multiplyScalar(0.5), 'r_i', { color: COLORS.neg, offset: [14, 0] }),
      k.label(M.clone().multiplyScalar(0.55), 'a', { color: '#333', offset: [-16, 8] }),
      k.dimension([0, -0.32, 0.01], [di, -0.32, 0.01], 'd_i', { color: COLORS.neg }),
      k.dimension([0, -a - 0.35, 0.01], [d, -a - 0.35, 0.01], 'd', { color: '#333' }),
    );

    // equipotentials and E lines outside the cylinder
    const outside = (q) => q.x * q.x + q.y * q.y >= a * a;
    const Vout = k.scalarPlane((q) => (outside(q) ? Vf(q.x, q.y) : NaN), {
      origin: [X0, Y0, -0.003], u: [X1 - X0, 0, 0], v: [0, Y1 - Y0, 0], n: [150, 120], holes: true, map: 'diverging', range: [-2, 2], opacity: 0.75,
      contours: [-0.45, -0.3, -0.15, 0, 0.2, 0.45, 0.8, 1.3], contourColor: COLORS.equip, contourWidth: 2,
    });
    for (const layer of ['Vout', 'Vall']) k.legend('diverging', [-2, 2], 'V\\,/\\,(\\rho_\\ell/2\\pi\\epsilon_0)', { layer });
    const seeds = [];
    for (let i = 0; i < 20; i++) { const t = (2 * Math.PI * (i + 0.5)) / 20; seeds.push([d + 0.07 * Math.cos(t), 0.07 * Math.sin(t), 0.005]); }
    const Eout = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.015, maxSteps: 1500, arrows: 1, bounds: [[X0, Y0, -1], [X1, Y1, 1]], stop: (q) => q.x * q.x + q.y * q.y < a * a });

    // whole plane: the two families of circles (Fig. 4-8)
    const Vall = k.scalarPlane((q) => Vf(q.x, q.y), {
      origin: [X0, Y0, -0.003], u: [X1 - X0, 0, 0], v: [0, Y1 - Y0, 0], n: [150, 120], map: 'diverging', range: [-2, 2], opacity: 0.75,
      contours: [-1.3, -0.8, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.8, 1.3], contourColor: COLORS.equip, contourWidth: 2,
    });
    const Eall = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.2, direction: 'forward', step: 0.015, maxSteps: 2500, arrows: 2, bounds: [[X0 - 2, Y0 - 2, -1], [X1 + 2, Y1 + 2, 1]], stop: (q) => Math.hypot(q.x - di, q.y) < 0.06 });
    const mid = (d + di) / 2;
    const yAxisV0 = k.group(
      k.line([[mid, Y0, 0.006], [mid, Y1, 0.006]], { color: COLORS.equip, width: 3, dashed: true, dash: 0.08, gap: 0.06 }),
      k.label([mid, Y1 - 0.2, 0.01], 'V=0', { color: COLORS.equip, offset: [26, 0] }),
    );

    return {
      axes: k.axes({ length: [X1, Y1 - 0.2, H + 0.4], labels: true }),
      cyl, cylGhost, line, image, geo, Vout, Eout, Vall, Eall, yAxisV0,
    };
  },

  steps: [
    {
      title: 'Line charge near a conducting cylinder (Fig. 4-5a)',
      text: 'A line charge $\\rho_\\ell$ (C/m) runs parallel to a conducting cylinder of radius $a$, at distance $d$ from its axis.',
      show: ['axes', 'cyl', 'cylGhost', 'line'],
      view: 'home',
    },
    {
      title: 'Where can the image be?',
      text: 'It must be a parallel line charge **inside** the cylinder (outside the region of interest), and by symmetry on the line $OP$, at some $d_i$. As a trial (an intelligent guess) take $\\rho_i=-\\rho_\\ell$.',
      math: '\\rho_i=-\\rho_\\ell',
      add: ['image'],
    },
    {
      title: 'Potential on the cylinder',
      text: 'With $V=\\frac{\\rho_\\ell}{2\\pi\\epsilon_0}\\ln\\frac{r_0}{r}$ for one line charge (reference chosen equidistant from both lines), a point $M$ on the surface has the potential below. The surface is an equipotential if $r_i/r$ is the same for every $M$.',
      math: 'V_M=\\frac{\\rho_\\ell}{2\\pi\\epsilon_0}\\ln\\frac{r_i}{r}',
      add: ['geo'],
      view: 'top',
    },
    {
      title: 'The inverse point',
      text: 'Choose $P_i$ so that triangles $OMP_i$ and $OPM$ are similar (common angle at $O$). Then $r_i/r=a/d$ for every $M$ — move $\\phi_M$ and check the live values.',
      math: '\\frac{r_i}{r}=\\frac{d_i}{a}=\\frac{a}{d}\\;\\Rightarrow\\;\\boxed{d_i=\\frac{a^2}{d}}',
    },
    {
      title: 'Field outside the cylinder',
      text: '$\\rho_\\ell$ and its image now give $V$ and $\\mathbf{E}$ everywhere outside. The equipotentials (purple) include the cylinder itself; the field lines end on it at right angles, on the induced negative charge.',
      show: ['axes', 'cyl', 'line', 'Vout', 'Eout'],
      view: { position: [0.9, -3.4, 6.2], target: [0.5, 0, 0] },
    },
    {
      title: 'Two families of circles (Fig. 4-8)',
      text: 'Around a pair $\\pm\\rho_\\ell$ every equipotential $r_2/r_1=k$ is a circle, and so is every field line. The midplane is $V=0$ ($k=1$). Any such circle can be replaced by a conducting cylinder: this solves the two-wire line (Example 4-4), wires of different radii, and an off-centre conductor in a tunnel.',
      show: ['axes', 'line', 'image', 'Vall', 'Eall', 'yAxisV0'],
      view: 'top',
    },
  ],

  results(p) {
    const a = p.a, d = Math.max(p.d, a + 0.2), di = (a * a) / d;
    const ph = (p.phiM * Math.PI) / 180;
    const Mx = a * Math.cos(ph), My = a * Math.sin(ph);
    const r = Math.hypot(Mx - d, My), ri = Math.hypot(Mx - di, My);
    return [
      { label: 'd_i=a^2/d', value: fmt(di) },
      { label: 'r_i/r\\ \\text{at }M', value: fmt(ri / r, 4) },
      { label: 'a/d', value: fmt(a / d, 4) },
    ];
  },
};
