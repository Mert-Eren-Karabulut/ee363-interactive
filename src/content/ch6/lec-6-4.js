// Lecture 6-4 — The Biot–Savart law.
import { COLORS } from '../../engine/colors.js';
import { V, biotSavartPolyline, fmt } from '../../engine/math.js';
import { COPPER } from './_a-helpers.js';

const P = V(0.35, -0.25, 1.15); // field point

/** Closed circuit C' (rounded rectangle in the xy-plane), counter-clockwise seen from +z. */
function circuit(n = 240) {
  const out = [];
  const a = 1.25, b = 0.85;
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    const c = Math.cos(t), s = Math.sin(t);
    // superellipse-like rounded rectangle
    const e = 2 / 5;
    out.push(V(a * Math.sign(c) * Math.abs(c) ** e, b * Math.sign(s) * Math.abs(s) ** e, 0));
  }
  return out;
}

export default {
  section: '6-4',
  title: 'The Biot–Savart Law and Applications',
  statement: `For a thin wire, $\\mathbf{J}\\,dv'=I\\,d\\boldsymbol{\\ell}'$ and the vector potential becomes a line integral around the closed circuit $C'$. Taking its curl gives the **Biot–Savart law**: every current element $I\\,d\\boldsymbol{\\ell}'$ contributes a $d\\mathbf{B}$ perpendicular to both $d\\boldsymbol{\\ell}'$ and $\\mathbf{a}_R$.

Primed coordinates are source points; unprimed ones are the field point. $\\mathbf{a}_R$ points **from the source to the field point**. Move the element along $C'$ with the slider.`,
  keyEquations: [
    { tex: "\\mathbf{A}=\\frac{\\mu_0 I}{4\\pi}\\oint_{C'}\\frac{d\\boldsymbol{\\ell}'}{R}\\quad(\\mathrm{Wb/m})", note: 'vector potential of a thin closed circuit' },
    { tex: "\\mathbf{B}=\\frac{\\mu_0 I}{4\\pi}\\oint_{C'}\\frac{d\\boldsymbol{\\ell}'\\times\\mathbf{a}_R}{R^2}\\quad(\\mathrm{T})", note: 'Biot–Savart law' },
    { tex: "d\\mathbf{B}=\\frac{\\mu_0 I}{4\\pi}\\Big(\\frac{d\\boldsymbol{\\ell}'\\times\\mathbf{a}_R}{R^2}\\Big)=\\frac{\\mu_0 I}{4\\pi}\\Big(\\frac{d\\boldsymbol{\\ell}'\\times\\mathbf{R}}{R^3}\\Big)", note: 'field of a current element' },
    { tex: "\\nabla\\Big(\\frac1R\\Big)=-\\frac{\\mathbf{R}}{R^3}=-\\mathbf{a}_R\\frac{1}{R^2}", note: '$\\nabla$ acts on the field point (unprimed)' },
  ],
  params: [
    { id: 's', label: "s'", min: 0, max: 1, step: 0.005, value: 0.12, hint: "position of I dℓ' along C'" },
  ],
  camera: { position: [3.4, -4.4, 3.0], target: [0, 0, 0.4] },

  build(k, p) {
    const C = circuit();
    const Btot = biotSavartPolyline(C, 1, false);
    const n = C.length - 1;
    const i = Math.min(n - 1, Math.floor(p.s * n));
    const src = C[i].clone().lerp(C[i + 1], 0.5);
    const dl = C[i + 1].clone().sub(C[i]).normalize();
    const R = P.clone().sub(src);
    const aR = R.clone().normalize();
    const dB = dl.clone().cross(aR).divideScalar(R.lengthSq());
    // reference: max |dl × aR|/R² over the circuit, for a stable arrow scale
    let mx = 0;
    for (let j = 0; j < n; j++) {
      const q = C[j].clone().lerp(C[j + 1], 0.5);
      const d = C[j + 1].clone().sub(C[j]).normalize();
      const r = P.clone().sub(q);
      mx = Math.max(mx, d.cross(r.clone().normalize()).length() / r.lengthSq());
    }
    const dBlen = 0.25 + 0.6 * (dB.length() / mx);

    const circ = k.group(
      k.wire(C, { radius: 0.035, color: COPPER, I: 1, count: 18, closed: true, dotSize: 0.05 }),
      k.label(C[Math.round(n * 0.62)], "C'", { color: COPPER, offset: [-18, 14] }),
      k.label(C[Math.round(n * 0.3)], 'I', { color: COLORS.J, offset: [0, -18] }),
    );
    const pointP = k.group(k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P(x,y,z)', { offset: [-34, -12], bg: 'none' }));
    const elem = k.group(
      k.sphere(src, 0.04, { color: COLORS.diff }),
      k.arrow(src.clone().addScaledVector(dl, -0.3), dl.clone().multiplyScalar(0.65), { color: COLORS.diff, label: "I\\,d\\boldsymbol{\\ell}'", head: 0.13, shaft: 0.02 }),
      k.label(src, "(x',y',z')", { offset: [36, 24], size: 14, bg: 'none', color: '#555' }),
    );
    const Rv = k.group(
      k.arrow(src, R, { color: '#444', head: 0.12, shaft: 0.012 }),
      k.label(src.clone().lerp(P, 0.5), '\\mathbf{R}', { color: '#444', offset: [-14, 0] }),
      k.arrow(src, aR.clone().multiplyScalar(0.4), { color: COLORS.normal, head: 0.1, shaft: 0.018, label: '\\mathbf{a}_R', labelOffset: [-22, -12] }),
    );
    const dA = k.group(
      k.arrow(P, dl.clone().multiplyScalar(0.5), { color: COLORS.A, label: 'd\\mathbf{A}\\parallel d\\boldsymbol{\\ell}\'', head: 0.13 }),
    );
    const dBg = k.group(
      k.arrow(P, dB.clone().normalize().multiplyScalar(dBlen), { color: COLORS.B, label: 'd\\mathbf{B}', head: 0.15 }),
    );
    // field of the single element: circles coaxial with dℓ', through P and nearby
    const axisPt = src.clone().addScaledVector(dl, R.dot(dl));
    const rho = P.distanceTo(axisPt);
    const ringsEl = [];
    const elemField = (x) => {
      const r = x.clone().sub(src);
      const d = r.length();
      return dl.clone().cross(r).divideScalar(d * d * d);
    };
    const ringPts = [];
    for (const [off, rr] of [[0, rho], [0, rho * 0.55], [R.dot(dl) * -1, rho * 0.8]]) {
      const c = src.clone().addScaledVector(dl, off === 0 ? R.dot(dl) : 0);
      ringsEl.push(k.line(k.circle(c, rr, dl, 72), { color: COLORS.B, width: 2, dashed: true, dash: 0.06, gap: 0.05 }));
      for (let j = 0; j < 10; j++) ringPts.push(k.circle(c, rr, dl, 10)[j]);
    }
    const elemF = k.group(...ringsEl, k.vectorField(elemField, ringPts, { color: COLORS.B, scale: 0.22, mode: 'log' }),
      k.label(src.clone().addScaledVector(dl, -0.55), "\\text{axis of } d\\boldsymbol{\\ell}'", { color: COLORS.diff, size: 14, bg: 'none' }),
      k.line([src.clone().addScaledVector(dl, -0.6), src.clone().addScaledVector(dl, R.dot(dl) + 0.4)], { color: COLORS.diff, width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }));

    // total field: lines of the whole circuit and B at P
    const seeds = [];
    for (const x of [-0.85, -0.4, 0, 0.4, 0.85]) seeds.push([x, 0, 0]);
    for (const y of [-0.45, 0.45]) seeds.push([0, y, 0]);
    const lines = k.fieldLines(Btot, seeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.04, maxSteps: 700, bounds: [[-4, -4, -3.5], [4, 4, 4]], opacity: 0.8 });
    const BP = Btot(P);
    const total = k.group(lines, k.arrow(P, BP.clone().normalize().multiplyScalar(0.7), { color: COLORS.B, label: '\\mathbf{B}=\\oint d\\mathbf{B}', head: 0.17, shaft: 0.04 }));

    return { axes: k.axes({ length: 1.5, labels: true }), circ, pointP, elem, Rv, dA, dBg, elemF, total };
  },

  steps: [
    {
      title: 'A closed circuit $C\'$ carrying $I$',
      text: 'Steady currents flow in closed paths. We want $\\mathbf{B}$ at the field point $P$.',
      show: ['axes', 'circ', 'pointP'],
    },
    {
      title: 'Current element and the distance vector $\\mathbf{R}$',
      text: 'A source point $(x\',y\',z\')$ on $C\'$ carries the element $I\\,d\\boldsymbol{\\ell}\'$. $\\mathbf{R}$ goes from the source point to the field point.',
      math: "\\mathbf{J}\\,dv'=JS\\,d\\ell'=I\\,d\\boldsymbol{\\ell}'",
      add: ['elem', 'Rv'],
    },
    {
      title: 'First $\\mathbf{A}$: each $d\\mathbf{A}$ is parallel to $d\\boldsymbol{\\ell}\'$',
      math: "\\mathbf{A}=\\frac{\\mu_0 I}{4\\pi}\\oint_{C'}\\frac{d\\boldsymbol{\\ell}'}{R}",
      text: 'The contribution of each element to $\\mathbf{A}$ points along the element and falls off as $1/R$.',
      add: ['dA'],
    },
    {
      title: 'Then $\\mathbf{B}=\\nabla\\times\\mathbf{A}$: the Biot–Savart law',
      text: 'Using $\\nabla\\times(f\\mathbf{G})=f\\nabla\\times\\mathbf{G}+(\\nabla f)\\times\\mathbf{G}$ with $f=1/R$, $\\mathbf{G}=d\\boldsymbol{\\ell}\'$: $\\nabla\\times d\\boldsymbol{\\ell}\'=0$ (unprimed $\\nabla$), so only $\\nabla(1/R)\\times d\\boldsymbol{\\ell}\'$ is left. $d\\mathbf{B}$ is perpendicular to both $d\\boldsymbol{\\ell}\'$ and $\\mathbf{R}$.',
      math: "d\\mathbf{B}=\\frac{\\mu_0 I}{4\\pi}\\,\\frac{d\\boldsymbol{\\ell}'\\times\\mathbf{a}_R}{R^2}",
      hide: ['dA'],
      add: ['dBg'],
    },
    {
      title: 'The field of one element',
      text: 'An element alone makes circles of $d\\mathbf{B}$ around its own axis, with $|d\\mathbf{B}|\\propto\\sin\\theta/R^2$ ($\\theta$ = angle between $d\\boldsymbol{\\ell}\'$ and $\\mathbf{R}$). Drag $s\'$ to move the element: $d\\mathbf{B}$ at $P$ turns and changes length.',
      add: ['elemF'],
      view: { position: [2.8, -3.6, 3.4], target: [0.2, -0.2, 0.5] },
    },
    {
      title: 'Add all elements: $\\mathbf{B}=\\oint_{C\'}d\\mathbf{B}$',
      text: 'The total field at $P$ is the vector sum over the whole circuit. Biot–Savart is harder to use than Ampère’s law, but it works when no symmetric path exists.',
      math: "\\mathbf{B}=\\frac{\\mu_0 I}{4\\pi}\\oint_{C'}\\frac{d\\boldsymbol{\\ell}'\\times\\mathbf{a}_R}{R^2}\\quad(\\mathrm{T})",
      show: ['axes', 'circ', 'pointP', 'total'],
      view: 'home',
    },
  ],

  results(p) {
    const C = circuit();
    const n = C.length - 1;
    const i = Math.min(n - 1, Math.floor(p.s * n));
    const src = C[i].clone().lerp(C[i + 1], 0.5);
    const dl = C[i + 1].clone().sub(C[i]).normalize();
    const R = P.clone().sub(src);
    const th = (Math.acos(Math.max(-1, Math.min(1, dl.dot(R.clone().normalize())))) * 180) / Math.PI;
    return [
      { label: 'R', value: fmt(R.length(), 3) + '\\,\\text{m}' },
      { label: "\\theta\\ (d\\boldsymbol{\\ell}',\\mathbf{R})", value: `${th.toFixed(0)}^\\circ` },
      { label: '|d\\mathbf{B}|\\propto\\sin\\theta/R^2', value: fmt(Math.sin((th * Math.PI) / 180) / R.lengthSq(), 3) },
    ];
  },
};
