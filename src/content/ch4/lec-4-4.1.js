// Lecture 4-4.1 — Point charge and conducting planes (plane, and planes meeting at α = π/n).
// Cheng's cross-sections lie in the xy-plane with y up; scene mapping cy(x, y, z) → (x, −z, y).
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE } from '../../engine/math.js';
import { cy, chengAxes, imageCharge, halfPlate, occludeLabels } from './_helpers.js';

const RP = 2.5; // radial size of the plates
const ZP = 1.2; // half-depth of the plates (Cheng z)

/** Real charge (index 0) and its 2n−1 images for a wedge of angle π/n; positions in Cheng (x, y). */
function wedgeCharges(n, r0, phi0) {
  const a = Math.PI / n, out = [];
  for (let k = 0; k < n; k++) {
    out.push({ q: +1, phi: phi0 + 2 * k * a });
    out.push({ q: -1, phi: -phi0 + 2 * k * a });
  }
  return out.map((c) => ({ q: c.q, x: r0 * Math.cos(c.phi), y: r0 * Math.sin(c.phi) }));
}

function buildWedge(k, n, p) {
  const alpha = Math.PI / n;
  const phi0 = p.f * alpha, r0 = p.r0;
  const cs = wedgeCharges(n, r0, phi0);
  const sc = cs.map((c) => ({ q: c.q, p: cy(c.x, c.y, 0) }));
  const E = pointChargesE(sc);
  const inWedge = (x, y) => {
    let ph = Math.atan2(y, x);
    if (ph < -1e-9) ph += 2 * Math.PI;
    return ph >= -1e-9 && ph <= alpha + 1e-9;
  };

  // conductors: half-planes at φ = 0 and φ = α (for n = 1 these form one infinite plane)
  // solid plates (thickness 0.06) lying outside the wedge, their faces exactly on φ = 0 and φ = α
  const cond = k.group(halfPlate(k, 0, { len: RP, depth: ZP, side: -1, edges: '#6c757d' }), halfPlate(k, alpha, { len: RP, depth: ZP, side: +1, edges: '#6c757d' }));

  // real charge and images
  const real = k.group(k.charge(sc[0].p, 1, { r: 0.1 }), k.label(V(...sc[0].p).add(V(0, 0, 0.24)), 'Q', { color: COLORS.pos }));
  const imgs = k.group(...sc.slice(1).map((c, i) => imageCharge(k, c.p, c.q, { r: 0.1, opacity: 0.5 })));
  // dashed construction lines between real charge and images (circle of radius r0)
  imgs.add(k.line(k.circle([0, 0, 0], r0, [0, 1, 0], 120), { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.05 }));

  // field lines inside the wedge
  const seeds = [];
  for (let i = 0; i < 18; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / 18;
    seeds.push(V(...sc[0].p).add(V(0.11 * Math.cos(t), 0, 0.11 * Math.sin(t))));
  }
  const lines = k.fieldLines(E, seeds, {
    color: COLORS.E, width: 2.6, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1,
    bounds: [[-3.2, -1, -3.2], [3.2, 1, 3.2]], stop: (x) => !inWedge(x.x, x.z),
  });

  // potential in the wedge (Cheng xy-plane), NaN outside
  const Vf = (pt) => (inWedge(pt.x, pt.z) ? sc.reduce((s, c) => s + c.q / Math.max(0.06, pt.distanceTo(V(...c.p))), 0) : NaN);
  const Vsl = k.scalarPlane(Vf, {
    origin: [-RP, 0.003, -RP], u: [2 * RP, 0, 0], v: [0, 0, 2 * RP], n: [120, 120], holes: true, map: 'potential', range: [0, 3], opacity: 0.7,
    contours: [0.1, 0.25, 0.5, 0.9, 1.6, 2.6], contourColor: COLORS.equip, contourWidth: 2,
  });

  // induced charge on the plates: ρs = ε0 E·a_n (a_n into the wedge), normalised by its largest magnitude
  const En = (pt, an) => { const e = E(pt.clone()); return e.x * an[0] + e.z * an[1]; };
  const platesN = n === 1 ? [[0, [0, 1]], [Math.PI, [0, 1]]] : [[0, [0, 1]], [alpha, [Math.sin(alpha), -Math.cos(alpha)]]];
  let M = 1e-9;
  for (const [phi, an] of platesN) for (let i = 1; i <= 200; i++) {
    const r = (RP * i) / 200;
    M = Math.max(M, Math.abs(En(V(r * Math.cos(phi), 0, r * Math.sin(phi)), an)));
  }
  const rho = k.group(...platesN.map(([phi, an]) => k.scalarPlane((pt) => En(pt, an) / M, {
    origin: V(...cy(0, 0, ZP)).add(V(an[0] * 0.006, 0, an[1] * 0.006)), u: V(RP * Math.cos(phi), 0, RP * Math.sin(phi)), v: V(0, 2 * ZP, 0), n: [80, 40], map: 'diverging', range: [-1, 1],
  })));
  const arc = n > 1 ? k.angleArc([0, 0, 0], [1, 0, 0], [Math.cos(alpha), 0, Math.sin(alpha)], 0.5, `\\alpha=${n === 2 ? '90' : n === 3 ? '60' : '45'}^\\circ`, { color: '#333' }) : k.group();
  // labels hide behind the (opaque) plates when the scene is turned around
  return { cond: occludeLabels(k.group(cond, arc)), real: occludeLabels(real), imgs, lines, Vsl, rho };
}

export default {
  section: '4-4.1',
  title: 'Point Charge and Conducting Planes',
  statement: `For a point charge $Q$ at distance $d$ above a grounded plane, the image $-Q$ at the mirror point gives the potential in the upper half-space. The same idea works for two grounded half-planes meeting at an angle $\\alpha=\\pi/n$: then $2n-1$ image charges, placed by repeated mirroring, make both planes zero-potential.

Move the charge with the sliders; the field lines always meet the conductors at right angles.`,
  keyEquations: [
    { tex: 'V(x,y,z)=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_+}-\\frac{1}{R_-}\\Big)', note: 'point charge above a grounded plane, $y>0$ (4-37); $R_\\pm=[x^2+(y\\mp d)^2+z^2]^{1/2}$' },
    { tex: '\\rho_s=-\\epsilon_0\\frac{\\partial V}{\\partial y}\\Big|_{y=0}=-\\frac{Qd}{2\\pi(x^2+d^2+z^2)^{3/2}}', note: 'induced charge on the plane (Problem P.4-5); its total is $-Q$' },
    { tex: '\\rho_\\ell\\ \\text{above the plane}\\ \\longrightarrow\\ \\text{image}\\ -\\rho_\\ell', note: 'line charge parallel to a grounded plane' },
    { tex: '\\alpha=\\frac{\\pi}{n}\\ \\Rightarrow\\ 2n-1\\ \\text{images}', note: 'grounded half-planes at angle $\\alpha$ (Example 4-3: $n=2$, 3 images)' },
  ],
  params: [
    { id: 'r0', label: 'r_0', min: 0.6, max: 1.9, step: 0.01, value: 1.2, hint: 'distance of Q from the edge (origin)' },
    { id: 'f', label: '\\phi_0/\\alpha', min: 0.15, max: 0.85, step: 0.01, value: 0.5, hint: 'angular position of Q' },
  ],
  camera: { position: [0.8, -7.8, 1.6], target: [0, 0, 0.4] },

  build(k, p) {
    const out = { axes: chengAxes(k, { origin: [0, 0, 0], length: [2.9, 2.9, 1.2] }) };
    for (const n of [1, 2, 3]) {
      const w = buildWedge(k, n, p);
      for (const [name, obj] of Object.entries(w)) out[name + n] = obj;
    }
    for (const layer of ['rho1', 'rho2', 'rho3']) k.legend('diverging', [-1, 1], '\\rho_s/|\\rho_s|_{\\max}', { layer });
    return out;
  },

  steps: [
    {
      title: 'Point charge above a grounded plane',
      text: 'With the image $-Q$ the potential for $y>0$ is (4-37); $\\mathbf{E}=-\\nabla V$ is exactly the field of the pair $\\pm Q$, $2d$ apart. Here $d=r_0\\sin\\phi_0$.',
      math: 'V=\\frac{Q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_+}-\\frac{1}{R_-}\\Big)',
      show: ['axes', 'cond1', 'real1', 'imgs1', 'lines1'],
      style: { cond1: { opacity: 0.35 } },
    },
    {
      title: 'Equipotentials',
      text: 'Purple: equipotentials in the region $y>0$. The plane itself is the $V=0$ surface; the equipotentials around $Q$ are not circles centred on $Q$ — they are pushed away from the plane.',
      hide: ['imgs1'],
      add: ['Vsl1'],
    },
    {
      title: 'Induced surface charge',
      text: '$\\rho_s=\\epsilon_0E_y$ on the plane (blue = negative). It is largest right below $Q$, and its total is exactly $-Q$: all the flux of $Q$ ends on the plane.',
      math: '\\rho_s=-\\frac{Qd}{2\\pi(x^2+d^2+z^2)^{3/2}}',
      show: ['axes', 'cond1', 'real1', 'lines1', 'rho1'],
      view: { position: [2.6, -5.8, 3.6], target: [0, 0, 0.3] },
    },
    {
      title: 'Two perpendicular planes ($\\alpha=90^\\circ$)',
      text: 'One mirror image is not enough: $-Q$ below fixes the horizontal plane but not the vertical one. Mirroring both images again gives a **third** image $+Q$; the four charges make both half-planes zero-potential. (Example 4-3.)',
      show: ['axes', 'cond2', 'real2', 'imgs2', 'lines2'],
      style: { cond2: { opacity: 0.35 } },
      view: 'home',
    },
    {
      title: 'Field and potential inside the corner',
      text: 'Only the first quadrant is the region of interest. The lines bend to meet both plates at right angles.',
      show: ['axes', 'cond2', 'real2', 'lines2', 'Vsl2'],
    },
    {
      title: 'Planes at $\\alpha=60^\\circ$: five images',
      text: 'For $\\alpha=\\pi/n$ the images lie on the circle of radius $r_0$, alternating in sign: $2n-1=5$ images for $n=3$. If $\\pi/\\alpha$ is not an integer, the images would land inside the region and the method fails.',
      show: ['axes', 'cond3', 'real3', 'imgs3', 'lines3'],
      style: { cond3: { opacity: 0.35 } },
    },
    {
      title: 'Induced charge on the corner',
      text: 'Both plates carry negative charge, concentrated near the charge, and very little deep in the corner where the field is weak.',
      show: ['axes', 'cond3', 'real3', 'lines3', 'rho3'],
      view: { position: [2.6, -5.8, 3.6], target: [0, 0, 0.6] },
    },
  ],

  results(p) {
    const d = p.r0 * Math.sin(p.f * Math.PI);
    return [
      { label: 'd\\ (\\text{plane})=r_0\\sin\\phi_0', value: d.toFixed(2) },
      { label: '\\text{images for }\\alpha=\\pi/n', value: '2n-1' },
    ];
  },
};
