// Lecture 6-13 — Magnetic forces: a charged particle in a uniform B (helix), and Lorentz's force equation.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';
import { dynArrow, fixBuild } from './_b-helpers.js';

const QE = 1.602e-19, ME = 9.109e-31, MP = 1.673e-27, U0 = 1e6; // live values: |u| = 10⁶ m/s

/** Integrate m du/dt = q(E + u×B) (scene units: |u| = 1, B along z, |q|/m = 1) with the Boris scheme. */
function trajectory(p) {
  const th = (p.th * Math.PI) / 180, s = p.q === 'p' ? 1 : -1;
  const B = V(0, 0, p.B), E = V(0, p.E, 0); // E along y → drift along E×B = a_x… (for B along z: a_y×a_z = a_x)
  let u = V(Math.sin(th), 0, Math.cos(th)), x = V(0, 0, 0);
  const w = p.B; // |q|B/m
  const T = Math.min(3.2 * (2 * Math.PI) / w, 4.6 / Math.max(0.05, Math.abs(Math.cos(th))), 4.6 / Math.max(0.05, p.E / p.B), 30);
  const n = Math.min(4000, Math.ceil(T / 0.01)), dt = T / n;
  const pts = [x.clone()], vel = [u.clone()];
  for (let i = 0; i < n; i++) {
    const h = (s * dt) / 2;
    const um = u.clone().addScaledVector(E, h);
    const t = B.clone().multiplyScalar(h), sv = t.clone().multiplyScalar(2 / (1 + t.lengthSq()));
    const up = um.clone().add(um.clone().cross(t));
    const uplus = um.clone().add(up.cross(sv));
    u = uplus.addScaledVector(E, h);
    x = x.clone().addScaledVector(u, dt);
    pts.push(x.clone()); vel.push(u.clone());
  }
  // centre the path
  const c = pts.reduce((a, q) => a.add(q), V()).multiplyScalar(1 / pts.length);
  for (const q of pts) q.sub(c);
  return { pts, vel, dt, s, B, E, T };
}

export default fixBuild({
  section: '6-13',
  title: 'Magnetic Forces and Torques',
  statement: `A charge $q$ moving with velocity $\\mathbf{u}$ in a magnetic field $\\mathbf{B}$ feels a force perpendicular to both. It bends the path but never changes the speed.

Here $\\mathbf{B}=\\mathbf{a}_zB$ is uniform; the particle starts with its velocity at angle $\\theta$ to $\\mathbf{B}$. Live values are for an electron or proton with $u=10^6$ m/s.`,
  keyEquations: [
    { tex: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}\\quad(\\mathrm{N})', note: 'magnetic force on a moving charge' },
    { tex: '\\mathbf{F}=q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B})', note: "Lorentz's force equation" },
    { tex: 'r=\\frac{mu_\\perp}{|q|B},\\qquad \\omega=\\frac{|q|B}{m}', note: 'radius and angular frequency of the circular part of the motion' },
  ],
  params: [
    { id: 'th', label: '\\theta', min: 0, max: 90, step: 1, value: 60, unit: '^\\circ', hint: 'angle between u and B' },
    { id: 'B', label: 'B', min: 0.6, max: 3, step: 0.05, value: 1.5, unit: '\\text{mT}' },
    { id: 'q', type: 'select', title: 'Charge', options: [{ value: 'e', label: 'electron ($q<0$)' }, { value: 'p', label: 'proton ($q>0$)' }], value: 'e' },
    { id: 'E', label: 'E', min: 0, max: 1, step: 0.02, value: 0, hint: 'electric field along a_y (relative units)' },
  ],
  camera: { position: [5.2, -6.2, 2.2], target: [0, 0, 0] },

  build(k, p) {
    const tr = trajectory(p);
    const path = k.line(tr.pts, { color: '#868e96', width: 2.5 });
    // field: a lattice of B arrows
    const lat = [];
    for (const x of [-2, 0, 2]) for (const y of [-2, 0, 2]) lat.push(V(x, y, -2.6));
    const field = k.group(
      k.vectorField(() => V(0, 0, 1), lat, { color: COLORS.B, scale: 0.7, mode: 'unit', opacity: 0.6 }),
      ...[-2, 0, 2].flatMap((x) => [-2, 2].map((y) => k.line([[x, y, -2.6], [x, y, 2.6]], { color: COLORS.B, width: 1.2, opacity: 0.35 }))),
      k.label([2, 2, -1.7], '\\mathbf{B}=\\mathbf{a}_zB', { color: COLORS.B }),
    );
    const Efield = p.E > 0.01 ? k.group(
      k.vectorField(() => V(0, 1, 0), [-1.5, 0, 1.5].map((x) => V(x, -2.4, 2.2)), { color: COLORS.E, scale: 0.6, mode: 'unit' }),
      k.label([1.5, -1.8, 2.2], '\\mathbf{E}', { color: COLORS.E }),
    ) : k.group();

    // the particle with its u and F arrows, animated along the precomputed path
    const ball = k.sphere([0, 0, 0], 0.11, { color: tr.s > 0 ? COLORS.pos : COLORS.neg, rough: 0.35 });
    const sign = k.label([0, 0, 0], tr.s > 0 ? '+' : '−', { plain: true, cls: 'sign', color: '#fff', bg: 'none' });
    ball.add(sign);
    const ua = dynArrow(k, COLORS.u, { label: '\\mathbf{u}', shaft: 0.03, head: 0.2 });
    const Fa = dynArrow(k, COLORS.F, { label: '\\mathbf{F}', shaft: 0.035, head: 0.22 });
    const particle = k.group(ball, ua.obj, Fa.obj);
    const N = tr.pts.length;
    const place = (t) => {
      const i = Math.floor(((t / 6) * N) % N);
      const x = tr.pts[i], u = tr.vel[i];
      ball.position.copy(x);
      ua.set(x, u.clone().multiplyScalar(0.9));
      const F = u.clone().cross(tr.B).add(tr.E).multiplyScalar(tr.s);
      Fa.set(x, F.clone().normalize().multiplyScalar(Math.min(1.3, 1.1 * F.length() / Math.max(p.B, 1e-6))));
    };
    place(0);
    k.tick((dt, t) => place(t));

    // projection of the circular motion on the xy-plane
    const proj = k.line(tr.pts.map((q) => V(q.x, q.y, -2.6)), { color: '#adb5bd', width: 1.6, dashed: true, dash: 0.06, gap: 0.05 });
    return { field, Efield, path, particle, proj };
  },

  steps: [
    {
      title: 'Magnetic force on a moving charge',
      text: '$\\mathbf{F}_m$ is perpendicular to both $\\mathbf{u}$ and $\\mathbf{B}$ (right-hand rule, reversed for $q<0$). Watch the force arrow: it always points toward the axis of the motion.',
      math: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}\\quad(\\mathrm{N})',
      show: ['field', 'particle'],
    },
    {
      title: 'No work is done',
      text: 'Since $\\mathbf{F}_m\\perp\\mathbf{u}$, $\\mathbf{F}_m\\cdot\\mathbf{u}=0$: a static magnetic field changes the direction of motion but not the speed or the kinetic energy.',
      math: 'dW=\\mathbf{F}_m\\cdot d\\boldsymbol{\\ell}=q(\\mathbf{u}\\times\\mathbf{B})\\cdot\\mathbf{u}\\,dt=0',
      add: ['path'],
    },
    {
      title: 'Circle in the plane normal to B',
      text: 'The component $u_\\perp=u\\sin\\theta$ turns at a constant rate: a circle (dashed projection) of radius $r$. Set $\\theta=90^\\circ$ for pure circular motion; increase $B$ for a smaller circle.',
      math: '\\frac{mu_\\perp^2}{r}=|q|u_\\perp B\\;\\Rightarrow\\;r=\\frac{mu_\\perp}{|q|B},\\quad\\omega=\\frac{|q|B}{m}',
      add: ['proj'],
    },
    {
      title: 'Helix along B',
      text: 'The component $u_\\parallel=u\\cos\\theta$ is not affected, so the particle spirals along $\\mathbf{B}$ with pitch $2\\pi u_\\parallel/\\omega$. Switch the sign of the charge: the sense of rotation reverses.',
      math: '\\text{pitch}=\\frac{2\\pi m u\\cos\\theta}{|q|B}',
    },
    {
      title: "Lorentz's force equation",
      text: 'With an electric field as well (slider $E$, along $\\mathbf{a}_y$) the total force is $q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B})$. The orbit now drifts sideways with velocity $\\mathbf{E}\\times\\mathbf{B}/B^2$ — the same direction for both signs of charge.',
      math: '\\mathbf{F}=q(\\mathbf{E}+\\mathbf{u}\\times\\mathbf{B})',
      add: ['Efield'],
    },
  ],

  results(p) {
    const m = p.q === 'p' ? MP : ME, B = p.B * 1e-3, th = (p.th * Math.PI) / 180;
    const r = (m * U0 * Math.sin(th)) / (QE * B), w = (QE * B) / m;
    return [
      { label: 'r', value: fmtSI(r, 'm') },
      { label: 'f=\\omega/2\\pi', value: fmtSI(w / (2 * Math.PI), 'Hz') },
      { label: '\\text{pitch}', value: fmtSI((2 * Math.PI * U0 * Math.cos(th)) / w, 'm') },
    ];
  },
});
