// Course structure, following D. K. Cheng, "Field and Wave Electromagnetics" (2nd ed.)
// `sub: true` marks a subsection (shown indented). `bookPage` is the printed page in Cheng.
// Lecture pages and examples are discovered automatically from src/content/** —
// they attach to a section through their `section` field.

export const chapters = [
  {
    n: 2,
    title: 'Vector Analysis',
    blurb: 'Coordinate systems, gradient, divergence, curl and the integral theorems.',
    sections: [
      { id: '2-3', title: 'Products of Vectors', bookPage: 14 },
      { id: '2-4', title: 'Orthogonal Coordinate Systems', bookPage: 20 },
      { id: '2-5', title: 'Integrals Containing Vector Functions', bookPage: 37 },
      { id: '2-6', title: 'Gradient of a Scalar Field', bookPage: 42 },
      { id: '2-7', title: 'Divergence of a Vector Field', bookPage: 46 },
      { id: '2-8', title: 'Divergence Theorem', bookPage: 50 },
      { id: '2-9', title: 'Curl of a Vector Field', bookPage: 54 },
      { id: '2-10', title: "Stokes's Theorem", bookPage: 58 },
      { id: '2-11', title: 'Two Null Identities', bookPage: 61 },
      { id: '2-12', title: "Helmholtz's Theorem", bookPage: 63 },
    ],
  },
  {
    n: 3,
    title: 'Static Electric Fields',
    blurb: "Coulomb's and Gauss's laws, potential, dielectrics, capacitance, energy and forces.",
    sections: [
      { id: '3-2', title: 'Fundamental Postulates of Electrostatics in Free Space', bookPage: 74 },
      { id: '3-3', title: "Coulomb's Law", bookPage: 77 },
      { id: '3-4', title: "Gauss's Law and Applications", bookPage: 87 },
      { id: '3-5', title: 'Electric Potential', bookPage: 92 },
      { id: '3-6', title: 'Conductors in Static Electric Field', bookPage: 100 },
      { id: '3-7', title: 'Dielectrics in Static Electric Field', bookPage: 105 },
      { id: '3-8', title: 'Electric Flux Density and Dielectric Constant', bookPage: 109 },
      { id: '3-8.1', title: 'Dielectric Strength', bookPage: 114, sub: true },
      { id: '3-9', title: 'Boundary Conditions for Electrostatic Fields', bookPage: 116 },
      { id: '3-10', title: 'Capacitance and Capacitors', bookPage: 121 },
      { id: '3-11', title: 'Electrostatic Energy and Forces', bookPage: 133 },
      { id: '3-11.1', title: 'Electrostatic Energy in Terms of Field Quantities', bookPage: 137, sub: true },
      { id: '3-11.2', title: 'Electrostatic Forces', bookPage: 140, sub: true },
    ],
  },
  {
    n: 4,
    title: 'Solution of Electrostatic Problems',
    blurb: "Poisson's and Laplace's equations, the method of images, boundary-value problems.",
    sections: [
      { id: '4-2', title: "Poisson's and Laplace's Equations", bookPage: 152 },
      { id: '4-3', title: 'Uniqueness of Electrostatic Solutions', bookPage: 157 },
      { id: '4-4', title: 'Method of Images', bookPage: 159 },
      { id: '4-4.1', title: 'Point Charge and Conducting Planes', bookPage: 161, sub: true },
      { id: '4-4.2', title: 'Line Charge and Parallel Conducting Cylinder', bookPage: 162, sub: true },
      { id: '4-4.3', title: 'Point Charge and Conducting Sphere', bookPage: 170, sub: true },
      { id: '4-4.4', title: 'Charged Sphere and Grounded Plane', bookPage: 172, sub: true },
      { id: '4-5', title: 'Boundary-Value Problems in Cartesian Coordinates', bookPage: 174 },
      { id: '4-6', title: 'Boundary-Value Problems in Cylindrical Coordinates', bookPage: 183 },
      { id: '4-7', title: 'Boundary-Value Problems in Spherical Coordinates', bookPage: 188 },
    ],
  },
  {
    n: 5,
    title: 'Steady Electric Currents',
    blurb: "Current density, Ohm's law, continuity, Joule's law and resistance.",
    sections: [
      { id: '5-1', title: 'Types of Current', bookPage: 198 },
      { id: '5-2', title: "Current Density and Ohm's Law", bookPage: 199 },
      { id: '5-3', title: "Electromotive Force and Kirchhoff's Voltage Law", bookPage: 205 },
      { id: '5-4', title: "Equation of Continuity and Kirchhoff's Current Law", bookPage: 208 },
      { id: '5-5', title: "Power Dissipation and Joule's Law", bookPage: 210 },
      { id: '5-6', title: 'Boundary Conditions for Current Density', bookPage: 211 },
      { id: '5-7', title: 'Resistance Calculations', bookPage: 215 },
    ],
  },
  {
    n: 6,
    title: 'Static Magnetic Fields',
    blurb: 'Biot–Savart and Ampère, magnetization, magnetic circuits, inductance, energy, forces and torques.',
    sections: [
      { id: '6-2', title: 'Fundamental Postulates of Magnetostatics in Free Space', bookPage: 226 },
      { id: '6-3', title: 'Vector Magnetic Potential', bookPage: 232 },
      { id: '6-4', title: 'The Biot–Savart Law and Applications', bookPage: 234 },
      { id: '6-5', title: 'The Magnetic Dipole', bookPage: 239 },
      { id: '6-6', title: 'Magnetization and Equivalent Current Densities', bookPage: 243 },
      { id: '6-6.1', title: 'Equivalent Magnetization Charge Densities', bookPage: 247, sub: true },
      { id: '6-7', title: 'Magnetic Field Intensity and Relative Permeability', bookPage: 249 },
      { id: '6-8', title: 'Magnetic Circuits', bookPage: 251 },
      { id: '6-9', title: 'Behavior of Magnetic Materials', bookPage: 257 },
      { id: '6-10', title: 'Boundary Conditions for Magnetostatic Fields', bookPage: 262 },
      { id: '6-11', title: 'Inductances and Inductors', bookPage: 266 },
      { id: '6-12', title: 'Magnetic Energy', bookPage: 277 },
      { id: '6-12.1', title: 'Magnetic Energy in Terms of Field Quantities', bookPage: 279, sub: true },
      { id: '6-13', title: 'Magnetic Forces and Torques', bookPage: 281 },
      { id: '6-13.1', title: 'Hall Effect', bookPage: 282, sub: true },
      { id: '6-13.2', title: 'Forces and Torques on Current-Carrying Conductors', bookPage: 283, sub: true },
      { id: '6-13.3', title: 'Forces and Torques in Terms of Stored Magnetic Energy', bookPage: 289, sub: true },
      { id: '6-13.4', title: 'Forces and Torques in Terms of Mutual Inductance', bookPage: 292, sub: true },
    ],
  },
  {
    n: 7,
    title: "Time-Varying Fields and Maxwell's Equations",
    blurb: "Faraday's law, Maxwell's equations, potentials, wave equations, time-harmonic fields.",
    upcoming: true,
    sections: [
      { id: '7-2', title: "Faraday's Law of Electromagnetic Induction", bookPage: 308 },
      { id: '7-3', title: "Maxwell's Equations", bookPage: 321 },
      { id: '7-4', title: 'Potential Functions', bookPage: 326 },
      { id: '7-5', title: 'Electromagnetic Boundary Conditions', bookPage: 329 },
      { id: '7-6', title: 'Wave Equations and Their Solutions', bookPage: 332 },
      { id: '7-7', title: 'Time-Harmonic Fields', bookPage: 335 },
    ],
  },
];

export const sectionById = new Map();
for (const ch of chapters) for (const s of ch.sections) sectionById.set(s.id, { ...s, chapter: ch.n });

export const chapterOf = (sectionId) => Number(String(sectionId).split('-')[0]);
