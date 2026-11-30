// Example 2-2 (Cheng) — lineal velocity of a point on a rotating disk: v = ω × R.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { pathArrows } from './_helpers.js';

const RD = 1.5; // disk radius

export default {
  id: '2-2',
  section: '2-3',
  title: 'Velocity of a point on a rotating disk',
  source: 'book',
  bookPage: 17,
  statement: `A rigid disk rotates about its axis with angular velocity $\\boldsymbol{\\omega}$. The direction of $\\boldsymbol{\\omega}$ is along the axis and follows the right-hand rule: if the fingers of the right hand bend in the direction of rotation, the thumb points along $\\boldsymbol{\\omega}$.

Find the vector expression for the lineal velocity of a point $P$ on the disk at a distance $d$ from the axis.`,
  params: [
    { id: 'w', label: '\\omega', min: 0.5, max: 2, step: 0.05, value: 1, unit: '\\text{rad/s}' },
    { id: 'd', label: 'd', min: 0.3, max: 1.4, step: 0.01, value: 1.1, unit: '\\text{m}' },
    { id: 'h', label: 'h', min: 0.2, max: 1.6, step: 0.01, value: 1.0, unit: '\\text{m}', hint: 'origin O at distance h below the disk' },
  ],
  camera: { position: [3.4, -3.8, 3.0], target: [0, 0, -0.2] },

  build(k, p) {
    const { w, d, h } = p;
    const O = V(0, 0, -h);
    const P = V(d, 0, 0.04);
    const R = P.clone().sub(O);
    const v = V(0, 0, w).cross(R); // = ω d a_y at φ = 0

    const marks = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      marks.push(k.line([V(0.15 * Math.cos(a), 0.15 * Math.sin(a), 0.035), V(RD * Math.cos(a), RD * Math.sin(a), 0.035)], { color: '#868e96', width: 1.2 }));
    }
    const sense = k.circle([0, 0, 0.06], RD + 0.18, [0, 0, 1], 80).slice(0, 26);
    const disk = k.group(
      k.cylinder([0, 0, -0.03], [0, 0, 0.03], RD, { color: '#ced4da', opacity: 0.4, depthWrite: false, segments: 72 }),
      k.line(k.circle([0, 0, 0.035], RD), { color: '#495057', width: 2 }),
      ...marks,
    );
    const omega = k.group(
      k.line([V(0, 0, -h - 0.4), V(0, 0, 1.6)], { color: '#868e96', width: 1.5, dashed: true, dash: 0.08, gap: 0.06 }),
      k.arrow(V(0, 0, 0.05), V(0, 0, 0.55 + 0.35 * w), { color: COLORS.M, shaft: 0.04, label: '\\boldsymbol{\\omega}' }),
      k.line(sense, { color: COLORS.M, width: 3 }), pathArrows(k, sense, [0.98], { color: COLORS.M, size: 0.16 }),
    );

    // everything attached to P rotates with the disk
    const atP = k.group(
      k.sphere(P, 0.06, { color: '#222' }), k.label(P, 'P', { offset: [18, -18] }),
      k.dimension(V(0, 0, 0.05), P.clone().setZ(0.05), 'd', { color: '#444', offset: [0, 0, 0.06] }),
      k.line(k.circle([0, 0, 0.04], d), { color: '#adb5bd', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
    );
    const vel = k.group(k.arrow(P, v.clone().multiplyScalar(0.55), { color: COLORS.u, shaft: 0.035, label: '\\mathbf{v}' }));
    const pos = k.group(
      k.sphere(O, 0.05, { color: '#222' }), k.label(O, 'O', { offset: [-18, 12] }),
      k.arrow(O, R, { color: COLORS.E, shaft: 0.03 }),
      k.label(O.clone().addScaledVector(R, 0.55), '\\mathbf{R}', { color: COLORS.E, offset: [22, 6] }),
      k.angleArc(O, V(0, 0, 1), R, 0.38, '\\theta', { color: '#444' }),
    );
    const plane = k.group(
      k.rect(V(0, 0, -h - 0.2), V(RD + 0.1, 0, 0), V(0, 0, h + 1.2), { color: COLORS.E, opacity: 0.1, depthWrite: false, edges: '#f08c00' }),
      k.label(V(RD * 0.9, 0, 0.9), '\\text{plane of }\\boldsymbol{\\omega},\\mathbf{R}', { color: '#d9480f', size: 14 }),
    );

    // spin the disk and everything attached to P
    const spinning = [disk, atP, vel, pos, plane];
    k.tick((dt, t) => { const a = 0.3 * w * t; for (const g of spinning) g.rotation.z = a; });

    return { axes: k.axes({ length: 1.8 }), disk, omega, atP, vel, pos, plane };
  },

  steps: [
    {
      title: 'The rotating disk and $\\boldsymbol{\\omega}$',
      text: 'The disk turns counter-clockwise when seen from above, so by the right-hand rule $\\boldsymbol{\\omega}$ points up along the axis.',
      show: ['axes', 'disk', 'omega'],
    },
    {
      title: 'A point $P$ at distance $d$ from the axis',
      text: 'From mechanics, $P$ moves on a circle of radius $d$ with speed $\\omega d$; the direction of $\\mathbf{v}$ is tangent to that circle and keeps changing as $P$ moves.',
      math: '|\\mathbf{v}|=\\omega d',
      add: ['atP', 'vel'],
    },
    {
      title: 'Choose an origin $O$ on the axis',
      text: 'Let $\\mathbf{R}$ be the position vector of $P$ from $O$, at angle $\\theta$ from the axis. Then $d=R\\sin\\theta$.',
      math: '|\\mathbf{v}|=\\omega d=\\omega R\\sin\\theta',
      add: ['pos'],
      // O lies below the disk: look from a lower angle and thin the disk so R is seen whole
      style: { disk: { opacity: 0.45 } },
      view: { position: [4.3, -4.7, 1.6], target: [0, 0, -0.05] },
    },
    {
      title: '$\\mathbf{v}$ is perpendicular to the plane of $\\boldsymbol{\\omega}$ and $\\mathbf{R}$',
      text: 'Wherever $P$ is, $\\mathbf{v}$ is normal to the plane containing $\\boldsymbol{\\omega}$ and $\\mathbf{R}$, and its magnitude is $\\omega R\\sin\\theta$ — exactly a cross product, with the right-hand rule giving the correct sense.',
      math: '\\mathbf{v}=\\boldsymbol{\\omega}\\times\\mathbf{R}',
      add: ['plane'],
      style: { disk: { opacity: 0.45 } },
    },
    {
      title: 'Any origin on the axis works',
      text: 'Move $O$ with the slider $h$: $\\mathbf{R}$ and $\\theta$ change, but $R\\sin\\theta=d$ does not, so $\\mathbf{v}=\\boldsymbol{\\omega}\\times\\mathbf{R}$ is unchanged.',
      hide: ['plane'],
      style: { disk: { opacity: 0.45 } },
    },
  ],

  results(p) {
    const R = Math.hypot(p.d, p.h), th = Math.atan2(p.d, p.h);
    return [
      { label: 'R', value: `${fmt(R)}\\ \\text{m}` },
      { label: '\\theta', value: `${fmt((th * 180) / Math.PI)}^\\circ` },
      { label: '\\omega R\\sin\\theta', value: `${fmt(p.w * R * Math.sin(th))}\\ \\text{m/s}` },
      { label: '\\omega d', value: `${fmt(p.w * p.d)}\\ \\text{m/s}` },
    ];
  },

  answer: 'The lineal velocity of $P$ is $$\\mathbf{v}=\\boldsymbol{\\omega}\\times\\mathbf{R},$$ where $\\mathbf{R}$ is the position vector of $P$ from any origin $O$ on the axis; $|\\mathbf{v}|=\\omega R\\sin\\theta=\\omega d$.',
};
