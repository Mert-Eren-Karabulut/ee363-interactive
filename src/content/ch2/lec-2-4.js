// Lecture 2-4 — Orthogonal coordinate systems: Cartesian, cylindrical, spherical.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface, sphBlock, cylBlock, deg } from './_helpers.js';

const D = 0.32; // drawn size of a "differential" length (exaggerated)
const DA = 0.28; // drawn differential angle (rad)

function point(p) {
  const f = deg(p.phi);
  const x = p.r * Math.cos(f), y = p.r * Math.sin(f), z = p.z;
  const R = Math.hypot(p.r, z), th = Math.atan2(p.r, z);
  return { f, x, y, z, R, th, P: V(x, y, z) };
}

const surf = (c) => ({ color: c, opacity: 0.16, depthWrite: false });

export default {
  section: '2-4',
  title: 'Orthogonal Coordinate Systems',
  statement: `A point in space is the intersection of three mutually perpendicular surfaces $u_1=$ const, $u_2=$ const, $u_3=$ const. The unit vectors normal to these surfaces are the **base vectors** $\\mathbf{a}_{u_1},\\mathbf{a}_{u_2},\\mathbf{a}_{u_3}$, with $\\mathbf{a}_{u_1}\\times\\mathbf{a}_{u_2}=\\mathbf{a}_{u_3}$.

Move the point $P$ with the sliders ($r$, $\\phi$, $z$). The live values give its coordinates in all three systems.`,
  keyEquations: [
    { tex: 'd\\boldsymbol{\\ell}=\\mathbf{a}_{u_1}h_1du_1+\\mathbf{a}_{u_2}h_2du_2+\\mathbf{a}_{u_3}h_3du_3', note: 'general differential length (2-31); $h_i$ = metric coefficients' },
    { tex: 'dv=h_1h_2h_3\\,du_1du_2du_3', note: 'differential volume (2-33)' },
    { tex: '\\begin{gathered}d\\boldsymbol{\\ell}=\\mathbf{a}_xdx+\\mathbf{a}_ydy+\\mathbf{a}_zdz\\\\ dv=dx\\,dy\\,dz\\end{gathered}', note: 'Cartesian, $h_1=h_2=h_3=1$' },
    { tex: '\\begin{gathered}d\\boldsymbol{\\ell}=\\mathbf{a}_rdr+\\mathbf{a}_\\phi r\\,d\\phi+\\mathbf{a}_zdz\\\\ dv=r\\,dr\\,d\\phi\\,dz\\end{gathered}', note: 'cylindrical, $h_2=r$ (2-52, 2-54)' },
    { tex: 'd\\boldsymbol{\\ell}=\\mathbf{a}_RdR+\\mathbf{a}_\\theta R\\,d\\theta+\\mathbf{a}_\\phi R\\sin\\theta\\,d\\phi', note: 'spherical, $h_2=R$, $h_3=R\\sin\\theta$ (2-66)' },
    { tex: 'dv=R^2\\sin\\theta\\,dR\\,d\\theta\\,d\\phi', note: 'spherical differential volume (2-68)' },
    { tex: '\\begin{gathered}x=r\\cos\\phi=R\\sin\\theta\\cos\\phi\\\\ y=r\\sin\\phi=R\\sin\\theta\\sin\\phi\\\\ z=R\\cos\\theta,\\quad r=R\\sin\\theta\\end{gathered}', note: 'conversions (2-62, 2-69)' },
  ],
  params: [
    { id: 'r', label: 'r', min: 0.5, max: 1.8, step: 0.01, value: 1.3, hint: 'distance from the z-axis' },
    { id: 'phi', label: '\\phi', min: 10, max: 350, step: 1, value: 40, unit: '^\\circ' },
    { id: 'z', label: 'z', min: -0.8, max: 1.6, step: 0.01, value: 1.0 },
  ],
  camera: { position: [5.2, -3.4, 3.4], target: [0.4, 0.4, 0.4] },

  build(k, p) {
    const { f, x, y, z, R, th, P } = point(p);
    const ar = V(Math.cos(f), Math.sin(f), 0);
    const base = V(x, y, 0);

    const pt = k.group(k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P', { offset: [-22, -18] }));
    const proj = k.group(
      k.line([P, base], { color: '#666', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([base, V(x, 0, 0)], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([base, V(0, y, 0)], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
    );

    // ── Cartesian ──
    const span = (a) => [Math.min(0, a) - 0.35, Math.max(0, a) + 0.35];
    const [xa, xb] = span(x), [ya, yb] = span(y), [za, zb] = span(z);
    const cartSurf = k.group(
      k.rect(V(x, ya, za), V(0, yb - ya, 0), V(0, 0, zb - za), { ...surf(COLORS.ax.x), edges: COLORS.ax.x, edgeWidth: 1 }),
      k.rect(V(xa, y, za), V(xb - xa, 0, 0), V(0, 0, zb - za), { ...surf(COLORS.ax.y), edges: COLORS.ax.y, edgeWidth: 1 }),
      k.rect(V(xa, ya, z), V(xb - xa, 0, 0), V(0, yb - ya, 0), { ...surf(COLORS.ax.z), edges: COLORS.ax.z, edgeWidth: 1 }),
      k.label(V(x, ya + 0.15, za + 0.12), 'x=x_1', { color: COLORS.ax.x, size: 15 }),
      k.label(V(xa + 0.15, y, zb - 0.1), 'y=y_1', { color: COLORS.ax.y, size: 15 }),
      k.label(V(xb, yb, z), 'z=z_1', { color: COLORS.ax.z, size: 15 }),
    );
    const cartUnits = k.unitVectors(P, 'cart', { length: 0.6 });
    const cartElem = k.group(
      k.box(P, P.clone().add(V(D, D, D)), { color: COLORS.diff, opacity: 0.35, edges: COLORS.P }),
      k.label(P.clone().add(V(D / 2, -0.06, -0.08)), 'dx', { color: COLORS.P, size: 15 }),
      k.label(P.clone().add(V(D + 0.08, D / 2, -0.06)), 'dy', { color: COLORS.P, size: 15 }),
      k.label(P.clone().add(V(D + 0.1, -0.04, D / 2)), 'dz', { color: COLORS.P, size: 15 }),
    );

    // ── Cylindrical ──
    const zc0 = Math.min(0, z) - 0.3, zc1 = Math.max(0, z) + 0.45;
    const cylSurf = k.group(
      k.cylinder([0, 0, zc0], [0, 0, zc1], p.r, { open: true, ...surf('#1c7ed6'), segments: 72 }),
      k.line(k.circle([0, 0, zc1], p.r), { color: '#1c7ed6', width: 1.2 }),
      k.line(k.circle([0, 0, zc0], p.r), { color: '#1c7ed6', width: 1.2 }),
      k.rect(V(0, 0, zc0), ar.clone().multiplyScalar(p.r + 0.5), V(0, 0, zc1 - zc0), { ...surf('#2f9e44'), edges: '#2f9e44', edgeWidth: 1 }),
      k.disk([0, 0, z], p.r + 0.5, [0, 0, 1], surf('#f08c00')),
      k.label(V(-p.r * Math.cos(f + 0.6), -p.r * Math.sin(f + 0.6), zc1), 'r=r_1', { color: '#1c7ed6', size: 15 }),
      k.label(ar.clone().multiplyScalar(p.r + 0.5).add(V(0, 0, zc1)), '\\phi=\\phi_1', { color: '#2f9e44', size: 15 }),
      k.label(V((p.r + 0.5) * Math.cos(f - 1.2), (p.r + 0.5) * Math.sin(f - 1.2), z), 'z=z_1', { color: '#e67700', size: 15 }),
    );
    const phiArc = k.group(
      k.angleArc(V(0, 0, 0), V(1, 0, 0), ar, 0.45, '\\phi', { color: '#444' }),
      k.line([V(0, 0, 0), base], { color: '#444', width: 1.6 }),
      k.label(base.clone().multiplyScalar(0.6).add(V(0, 0, 0.0)), 'r', { color: '#444', offset: [10, 12] }),
    );
    const cylUnits = k.unitVectors(P, 'cyl', { length: 0.6 });
    const cylElem = k.group(
      cylBlock(k, { r0: p.r, r1: p.r + D, p0: f, p1: f + DA, z0: z, z1: z + D }, { color: COLORS.diff, opacity: 0.4 }, COLORS.P),
      k.label(V((p.r + D / 2) * Math.cos(f), (p.r + D / 2) * Math.sin(f), z - 0.09), 'dr', { color: COLORS.P, size: 15 }),
      k.label(V((p.r + D + 0.12) * Math.cos(f + DA / 2), (p.r + D + 0.12) * Math.sin(f + DA / 2), z + D + 0.05), 'r\\,d\\phi', { color: COLORS.P, size: 15 }),
      k.label(V((p.r + D + 0.1) * Math.cos(f + DA), (p.r + D + 0.1) * Math.sin(f + DA), z + D / 2), 'dz', { color: COLORS.P, size: 15 }),
    );

    // ── Spherical ──
    const S = (RR, t, ph) => V(RR * Math.sin(t) * Math.cos(ph), RR * Math.sin(t) * Math.sin(ph), RR * Math.cos(t));
    const coneL = R + 0.5;
    const sphSurf = k.group(
      paramSurface(k, (t, ph) => S(R, t, ph), [0, Math.PI], [0, 2 * Math.PI], [36, 72], { ...surf('#1c7ed6'), opacity: 0.1 }),
      paramSurface(k, (s, ph) => S(s, th, ph), [0, coneL], [0, 2 * Math.PI], [4, 72], surf('#f08c00')),
      k.line(k.circle([0, 0, coneL * Math.cos(th)], coneL * Math.sin(th)), { color: '#e67700', width: 1.2 }),
      paramSurface(k, (s, t) => S(s, t, f), [0, R + 0.5], [0, Math.PI], [2, 36], surf('#2f9e44')),
      k.line(k.curve((t) => S(R + 0.5, t, f), 0, Math.PI, 40), { color: '#2f9e44', width: 1.2 }),
      k.label(S(R, 2.3, f + 2.2), 'R=R_1', { color: '#1c7ed6', size: 15 }),
      k.label(S(coneL, th, f + Math.PI * 0.75), '\\theta=\\theta_1', { color: '#e67700', size: 15 }),
      k.label(S(R + 0.5, 2.2, f), '\\phi=\\phi_1', { color: '#2f9e44', size: 15 }),
    );
    const thArc = k.group(
      k.line([V(0, 0, 0), P], { color: '#444', width: 1.6 }),
      k.angleArc(V(0, 0, 0), V(0, 0, 1), P, 0.5, '\\theta', { color: '#444' }),
      k.label(P.clone().multiplyScalar(0.55), 'R', { color: '#444', offset: [-14, -10] }),
    );
    const sphUnits = k.unitVectors(P, 'sph', { length: 0.6 });
    const sphElem = k.group(
      sphBlock(k, { R0: R, R1: R + D, t0: th, t1: th + DA * 0.8, p0: f, p1: f + DA }, { color: COLORS.diff, opacity: 0.4 }, COLORS.P),
      k.label(S(R + D / 2, th, f).add(V(0, 0, 0.08)), 'dR', { color: COLORS.P, size: 15 }),
      k.label(S(R + D + 0.12, th + DA * 0.4, f), 'R\\,d\\theta', { color: COLORS.P, size: 15 }),
      k.label(S(R + D + 0.1, th, f + DA * 0.7).add(V(0, 0, 0.1)), 'R\\sin\\theta\\,d\\phi', { color: COLORS.P, size: 15 }),
    );

    // unit vectors change with position: cylindrical triads around a circle
    const ring = [];
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8 + 0.2;
      const q = V(p.r * Math.cos(a), p.r * Math.sin(a), 0);
      ring.push(
        k.arrow(q, V(Math.cos(a), Math.sin(a), 0).multiplyScalar(0.45), { color: COLORS.ax.x, shaft: 0.02, head: 0.12 }),
        k.arrow(q, V(-Math.sin(a), Math.cos(a), 0).multiplyScalar(0.45), { color: COLORS.ax.y, shaft: 0.02, head: 0.12 }),
        k.arrow(q, V(1, 0, 0).multiplyScalar(0.25), { color: '#868e96', shaft: 0.012, head: 0.08, opacity: 0.6 }),
      );
    }
    const q0 = V(p.r * Math.cos(0.2), p.r * Math.sin(0.2), 0);
    const triads = k.group(
      k.line(k.circle([0, 0, 0], p.r), { color: '#adb5bd', width: 1.5 }),
      ...ring,
      k.label(q0.clone().add(V(0.5, 0.05, 0)), '\\mathbf{a}_r', { color: COLORS.ax.x }),
      k.label(q0.clone().add(V(-0.05, 0.5, 0)), '\\mathbf{a}_\\phi', { color: COLORS.ax.y }),
      k.label(q0.clone().add(V(0.35, -0.12, 0)), '\\mathbf{a}_x', { color: '#868e96', size: 14 }),
    );

    return {
      axes: k.axes({ length: 2.2 }),
      pt, proj, cartSurf, cartUnits, cartElem, cylSurf, phiArc, cylUnits, cylElem, sphSurf, thArc, sphUnits, sphElem, triads,
    };
  },

  steps: [
    {
      title: 'Cartesian: three planes',
      text: '$P(x_1,y_1,z_1)$ is where the planes $x=x_1$, $y=y_1$, $z=z_1$ meet. The base vectors are normal to these planes.',
      math: '\\begin{gathered}\\mathbf{a}_x\\times\\mathbf{a}_y=\\mathbf{a}_z,\\quad \\mathbf{a}_y\\times\\mathbf{a}_z=\\mathbf{a}_x\\\\ \\mathbf{a}_z\\times\\mathbf{a}_x=\\mathbf{a}_y\\end{gathered}',
      show: ['axes', 'pt', 'proj', 'cartSurf', 'cartUnits'],
      view: 'home',
    },
    {
      title: 'Cartesian differential element',
      text: 'All three coordinates are lengths ($h_1=h_2=h_3=1$), and $\\mathbf{a}_x,\\mathbf{a}_y,\\mathbf{a}_z$ point the same way everywhere. Each face area is normal to one base vector. (Element drawn enlarged.)',
      math: '\\begin{gathered}d\\boldsymbol{\\ell}=\\mathbf{a}_xdx+\\mathbf{a}_ydy+\\mathbf{a}_zdz\\\\ ds_x=dy\\,dz,\\ \\ ds_y=dx\\,dz\\\\ ds_z=dx\\,dy\\\\ dv=dx\\,dy\\,dz\\end{gathered}',
      show: ['axes', 'pt', 'proj', 'cartElem'],
      view: { position: [3.0, -0.9, 2.55], target: [1.05, 0.9, 1.05] },
    },
    {
      title: 'Cylindrical: cylinder, half-plane, plane',
      text: '$P(r_1,\\phi_1,z_1)$: the cylinder $r=r_1$, the half-plane $\\phi=\\phi_1$ (angle measured from the $xz$-plane) and the plane $z=z_1$.',
      math: '\\begin{gathered}\\mathbf{a}_r\\times\\mathbf{a}_\\phi=\\mathbf{a}_z,\\quad \\mathbf{a}_\\phi\\times\\mathbf{a}_z=\\mathbf{a}_r\\\\ \\mathbf{a}_z\\times\\mathbf{a}_r=\\mathbf{a}_\\phi\\end{gathered}',
      show: ['axes', 'pt', 'proj', 'cylSurf', 'phiArc', 'cylUnits'],
      view: 'home',
    },
    {
      title: 'Cylindrical differential element',
      text: '$\\phi$ is an angle, so a change $d\\phi$ moves $P$ by the length $r\\,d\\phi$ — the metric coefficient is $h_2=r$. (Element drawn enlarged.)',
      math: '\\begin{gathered}d\\boldsymbol{\\ell}=\\mathbf{a}_rdr+\\mathbf{a}_\\phi\\,r\\,d\\phi+\\mathbf{a}_zdz\\\\ ds_r=r\\,d\\phi\\,dz,\\ \\ ds_\\phi=dr\\,dz\\\\ ds_z=r\\,dr\\,d\\phi\\\\ dv=r\\,dr\\,d\\phi\\,dz\\end{gathered}',
      show: ['axes', 'pt', 'proj', 'phiArc', 'cylElem'],
      view: { position: [3.1, -1.1, 2.6], target: [0.95, 0.85, 0.95] },
    },
    {
      title: 'Spherical: sphere, cone, half-plane',
      text: '$P(R_1,\\theta_1,\\phi_1)$: the sphere $R=R_1$, the cone $\\theta=\\theta_1$ about the $+z$-axis, and the half-plane $\\phi=\\phi_1$. Note that $\\mathbf{a}_R$ points away from the *origin*, $\\mathbf{a}_r$ away from the *z-axis*.',
      math: '\\begin{gathered}\\mathbf{a}_R\\times\\mathbf{a}_\\theta=\\mathbf{a}_\\phi,\\quad \\mathbf{a}_\\theta\\times\\mathbf{a}_\\phi=\\mathbf{a}_R\\\\ \\mathbf{a}_\\phi\\times\\mathbf{a}_R=\\mathbf{a}_\\theta\\end{gathered}',
      show: ['axes', 'pt', 'sphSurf', 'thArc', 'sphUnits'],
      view: { position: [5.6, -4.0, 3.2], target: [0, 0, 0.3] },
    },
    {
      title: 'Spherical differential element',
      text: 'Two coordinates are angles: $h_2=R$ and $h_3=R\\sin\\theta$ (the radius of the circle that $P$ traces when $\\phi$ changes).',
      math: '\\begin{gathered}d\\boldsymbol{\\ell}=\\mathbf{a}_RdR+\\mathbf{a}_\\theta R\\,d\\theta+\\mathbf{a}_\\phi R\\sin\\theta\\,d\\phi\\\\ ds_R=R^2\\sin\\theta\\,d\\theta\\,d\\phi\\\\ dv=R^2\\sin\\theta\\,dR\\,d\\theta\\,d\\phi\\end{gathered}',
      show: ['axes', 'pt', 'thArc', 'phiArc', 'proj', 'sphElem'],
      view: { position: [3.3, -1.5, 2.7], target: [0.9, 0.8, 0.9] },
    },
    {
      title: 'Base vectors depend on position',
      text: 'Unlike $\\mathbf{a}_x$ (grey), the directions of $\\mathbf{a}_r$ and $\\mathbf{a}_\\phi$ change with $\\phi$. Converting components therefore needs $\\phi$ at each point:',
      math: '\\begin{bmatrix}A_x\\\\A_y\\\\A_z\\end{bmatrix}=\\begin{bmatrix}\\cos\\phi&-\\sin\\phi&0\\\\ \\sin\\phi&\\cos\\phi&0\\\\0&0&1\\end{bmatrix}\\begin{bmatrix}A_r\\\\A_\\phi\\\\A_z\\end{bmatrix}',
      show: ['axes', 'triads'],
      view: 'top',
    },
  ],

  results(p) {
    const { f, x, y, z, R, th } = point(p);
    const d = (a) => `${Math.round((a * 180) / Math.PI)}^\\circ`;
    return [
      { label: '(x,y,z)', value: `(${fmt(x)},\\,${fmt(y)},\\,${fmt(z)})` },
      { label: '(r,\\phi,z)', value: `(${fmt(p.r)},\\,${d(f)},\\,${fmt(z)})` },
      { label: '(R,\\theta,\\phi)', value: `(${fmt(R)},\\,${d(th)},\\,${d(f)})` },
    ];
  },
};
