// Lecture 4-5 — Boundary-value problems in Cartesian coordinates: separation of variables.
// Scene: a product solution V(x, y) = X(x) Y(y) (k_z = 0) drawn as a surface, with its two factors
// drawn on the back walls; and the hyperbolic/exponential functions of Fig. 4-14.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { graph, surfaceGrid } from './_helpers.js';

const W = 2.4; // x and y range [0, W]

const TYPES = {
  sinsinh: { X: (k, x) => Math.sin(k * x), Y: (k, y) => Math.sinh(k * y), tx: '\\sin kx', ty: '\\sinh ky' },
  sinexp: { X: (k, x) => Math.sin(k * x), Y: (k, y) => Math.exp(-k * y), tx: '\\sin kx', ty: 'e^{-ky}' },
  coscosh: { X: (k, x) => Math.cos(k * x), Y: (k, y) => Math.cosh(k * y), tx: '\\cos kx', ty: '\\cosh ky' },
  linear: { X: (k, x) => x, Y: (k, y) => y, tx: 'A_0x+B_0', ty: 'A_0\'y+B_0\'' },
};

export default {
  section: '4-5',
  title: 'Boundary-Value Problems in Cartesian Coordinates',
  statement: `When the boundaries coincide with coordinate surfaces, Laplace’s equation can be solved by **separation of variables**: $V=X(x)Y(y)Z(z)$, each factor obeying an ordinary differential equation. Problems are of **Dirichlet** type (potential given on the boundaries), **Neumann** type (normal derivative given) or **mixed**.

Pick a product solution: if it oscillates in one direction it must be hyperbolic/exponential in the other ($k_x^2+k_y^2=0$).`,
  keyEquations: [
    { tex: 'V(x,y,z)=X(x)Y(y)Z(z)', note: 'product solution (4-82)' },
    { tex: '\\frac{1}{X}\\frac{d^2X}{dx^2}+\\frac{1}{Y}\\frac{d^2Y}{dy^2}+\\frac{1}{Z}\\frac{d^2Z}{dz^2}=0', note: 'each term depends on one variable only, so each is a constant (4-83)' },
    { tex: '\\frac{d^2X}{dx^2}+k_x^2X=0,\\ \\ \\dots\\qquad k_x^2+k_y^2+k_z^2=0', note: 'separation constants (4-86–4-89)' },
    { tex: '\\begin{array}{c|c|l}k_x^2&k_x&X(x)\\ \\ (\\text{exponential form})\\\\\\hline 0&0&A_0x+B_0\\\\ +&k&A_1\\sin kx+B_1\\cos kx\\\\ &&\\quad(C_1e^{jkx}+D_1e^{-jkx})\\\\ -&jk&A_2\\sinh kx+B_2\\cosh kx\\\\ &&\\quad(C_2e^{kx}+D_2e^{-kx})\\end{array}', note: 'Table 4-1: possible solutions of $X\'\'(x)+k_x^2X(x)=0$; $e^{\\pm jkx}=\\cos kx\\pm j\\sin kx$, $e^{\\pm kx}=\\cosh kx\\pm\\sinh kx$' },
  ],
  params: [
    { id: 'type', type: 'select', title: 'Product solution $X(x)Y(y)$', value: 'sinsinh', options: [
      { value: 'sinsinh', label: '$\\sin kx\\,\\sinh ky$' },
      { value: 'sinexp', label: '$\\sin kx\\,e^{-ky}$' },
      { value: 'coscosh', label: '$\\cos kx\\,\\cosh ky$' },
      { value: 'linear', label: '$xy$ ($k=0$)' },
    ] },
    { id: 'k', label: 'k', min: 0.5, max: 4, step: 0.05, value: Math.PI / W * 1.0, hint: 'separation constant' },
  ],
  camera: { position: [5.4, -4.4, 3.6], target: [1.1, 1.1, 0.4] },

  build(k, p) {
    const T = TYPES[p.type] ?? TYPES.sinsinh;
    const kk = p.k;
    const Xf = (x) => T.X(kk, x), Yf = (y) => T.Y(kk, y);
    // normalise so that |V| ≤ 1 on the drawn square
    let mx = 1e-9, my = 1e-9;
    for (let i = 0; i <= 200; i++) { const t = (W * i) / 200; mx = Math.max(mx, Math.abs(Xf(t))); my = Math.max(my, Math.abs(Yf(t))); }
    const zs = 1.2;
    const f = (x, y) => (Xf(x) / mx) * (Yf(y) / my);
    // opaque surface + a light grid on it (the near-zero part is white and would vanish into the background)
    const surf = k.group(
      k.surfacePlot(f, { x: [0, W], y: [0, W], n: [60, 60], zScale: zs, map: 'diverging', range: [-1, 1], opacity: 1 }),
      surfaceGrid(k, f, { x: [0, W], y: [0, W], nx: 8, ny: 8, zScale: zs, z0: 0.008, color: '#495057', opacity: 0.35, width: 1.2 }),
    );
    k.legend('diverging', [-1, 1], 'V\\ (\\text{normalised})', { layer: 'surf' });

    // the two factors, drawn on the walls y = W (X(x)) and x = 0 (Y(y))
    const factors = k.group(
      k.line([[0, W, 0], [W, W, 0]], { color: '#888', width: 1.2 }),
      k.line(k.curve((x) => [x, W + 0.02, zs * Xf(x) / mx], 0, W, 160), { color: COLORS.D, width: 4 }),
      k.label([W * 0.5, W + 0.05, zs * 1.25], `X(x)=${T.tx}`, { color: COLORS.D }),
      k.line([[0, 0, 0], [0, W, 0]], { color: '#888', width: 1.2 }),
      k.line(k.curve((y) => [-0.02, y, zs * Yf(y) / my], 0, W, 160), { color: COLORS.H, width: 4 }),
      k.label([-0.05, W * 0.35, zs * 1.25], `Y(y)=${T.ty}`, { color: COLORS.H }),
    );

    // Fig. 4-14: cosh, sinh, e^{±kx} — drawn in a vertical plane behind the square
    const G = graph(k, {
      origin: [-0.4, W + 1.6, -1.2], ex: [1, 0, 0], ey: [0, 0, 1], w: 3.2, h: 2.6, x: [-2.2, 2.2], y: [-2.6, 3.4],
      xlabel: 'kx', xticks: [{ v: -2, tex: '-2' }, { v: 2, tex: '2' }], yticks: [{ v: 1, tex: '1' }, { v: 3, tex: '3' }],
      curves: [
        { f: Math.cosh, color: COLORS.B, width: 3.5 },
        { f: Math.sinh, color: COLORS.E, width: 3.5 },
        { f: Math.exp, color: '#666', width: 2, dashed: true },
        { f: (x) => Math.exp(-x), color: '#666', width: 2, dashed: true },
      ],
    });
    const hyper = k.group(G.group,
      k.label(G.at(1.75, 3.0), '\\cosh kx', { color: COLORS.B, size: 15, offset: [30, 0] }),
      k.label(G.at(1.95, 2.2), '\\sinh kx', { color: COLORS.E, size: 15, offset: [34, -6] }),
      k.label(G.at(-1.7, 3.0), 'e^{-kx}', { color: '#555', size: 15, offset: [-26, 0] }),
      k.label(G.at(1.3, 3.4), 'e^{kx}', { color: '#555', size: 15, offset: [-22, 0] }),
    );

    return { axes: k.axes({ length: [W + 0.5, W + 0.5, 1.7], labels: true }), surf, factors, hyper };
  },

  steps: [
    {
      title: 'Separation of variables',
      text: 'For boundaries on coordinate planes, try a product of one-variable functions in Laplace’s equation (4-81).',
      math: '\\begin{aligned}&\\frac{\\partial^2V}{\\partial x^2}+\\frac{\\partial^2V}{\\partial y^2}+\\frac{\\partial^2V}{\\partial z^2}=0\\\\ &V(x,y,z)=X(x)Y(y)Z(z)\\end{aligned}',
      show: ['axes', 'surf', 'factors'],
      view: 'home',
    },
    {
      title: 'Each term is a constant',
      text: 'After dividing by $XYZ$ each term depends on a different variable. Differentiating with respect to $x$ shows $X\'\'/X$ cannot vary: it is a **separation constant** $-k_x^2$.',
      math: '\\frac{1}{X}\\frac{d^2X}{dx^2}=-k_x^2\\;\\Rightarrow\\;\\frac{d^2X}{dx^2}+k_x^2X=0',
    },
    {
      title: 'The constants are linked',
      text: 'Likewise for $Y$ and $Z$; the three constants must satisfy (4-89). With no $z$-variation ($k_z=0$), $k_y^2=-k_x^2$: one direction is oscillatory, the other hyperbolic. Switch the product solution and vary $k$.',
      math: 'k_x^2+k_y^2+k_z^2=0',
    },
    {
      title: 'Table 4-1: possible solutions of $X\'\'+k_x^2X=0$',
      text: '$k_x=0$: straight line. $k_x$ real: $\\sin kx$, $\\cos kx$ (period $2\\pi/k$). $k_x=jk$: $\\sinh kx$, $\\cosh kx$. The exponential forms are related by $e^{\\pm jkx}=\\cos kx\\pm j\\sin kx$, $\\cos kx=\\frac12(e^{jkx}+e^{-jkx})$, $\\sin kx=\\frac1{2j}(e^{jkx}-e^{-jkx})$; $e^{\\pm kx}=\\cosh kx\\pm\\sinh kx$, $\\cosh kx=\\frac12(e^{kx}+e^{-kx})$, $\\sinh kx=\\frac12(e^{kx}-e^{-kx})$.',
      math: '\\begin{aligned}k_x^2=0:&\\ \\ X=A_0x+B_0\\\\ k_x^2>0:&\\ \\ X=A_1\\sin kx+B_1\\cos kx\\\\ &\\phantom{\\ \\ X}=C_1e^{jkx}+D_1e^{-jkx}\\\\ k_x^2<0:&\\ \\ X=A_2\\sinh kx+B_2\\cosh kx\\\\ &\\phantom{\\ \\ X}=C_2e^{kx}+D_2e^{-kx}\\end{aligned}',
    },
    {
      title: 'Hyperbolic and exponential functions (Fig. 4-14)',
      text: '$\\cosh kx$ is an even function of $x$ (equal to 1 at $x=0$), $\\sinh kx$ an odd function of $x$; both grow without bound. $e^{-kx}$ (circled on the slide) decays: the natural choice when $V\\to0$ as $x\\to\\infty$.',
      show: ['hyper'],
      view: { position: [1.2, W + 1.6 - 7, 0.2], target: [1.2, W + 1.6, 0.15] },
    },
    {
      title: 'Boundary conditions choose the functions',
      text: '- $V=0$ at $x=0$ → $\\sin kx$; symmetric about $x=0$ → $\\cos kx$.\n- $V\\to0$ as $y\\to\\infty$ → $e^{-ky}$ (Example 4-6).\n- $V=0$ at $y=a$ → $\\sinh k(y-a)$ (Example 4-7).\n- The remaining condition is met by a Fourier series of such products.',
      show: ['axes', 'surf', 'factors'],
      view: 'home',
    },
  ],

  results(p) {
    return [
      { label: 'k', value: fmt(p.k) },
      { label: '\\text{period of }\\sin kx=2\\pi/k', value: fmt((2 * Math.PI) / p.k) },
      { label: 'k_y^2=-k_x^2', value: p.type === 'linear' ? '0' : `-${fmt(p.k * p.k)}` },
    ];
  },
};
