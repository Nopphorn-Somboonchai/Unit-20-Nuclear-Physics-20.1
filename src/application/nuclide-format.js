/**
 * @file nuclide-format.js
 * @description Presentation helpers shared by the application services of Unit 20.1: nuclear symbols
 * and quantities as plain text or LaTeX source. Pure string functions: no DOM, Canvas, storage or
 * rendering engine, and no physics formulas (Architecture-Enforcement.md).
 *
 * Decimals follow the textbook: masses with six decimals, energies in MeV and E/A with two.
 */

import { formatLatexSignificant } from '../utils/format.js';

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** @returns {string} Digits of a positive integer as Unicode superscript, for example 56 → "⁵⁶". */
const superscript = (value) => [...String(value)].map((digit) => SUPERSCRIPT[Number(digit)]).join('');

/** @returns {string} Short symbol such as "⁵⁶Fe" (mass number only). */
export const shortSymbol = ({ symbol, A }) => `${superscript(A)}${symbol}`;

/** @returns {string} Nuclear symbol as LaTeX, A above and Z below on the left. */
export const nuclearSymbolLatex = ({ symbol, Z, A }) => `{}^{${A}}_{${Z}}\\text{${symbol}}`;

/** @returns {string} A mass with the six decimals used by the textbook. */
export const formatMassU = (massU) => massU.toFixed(6);

/** @returns {string} An energy or E/A with `decimals` digits after the point (default 2). */
export const formatMeV = (energy, decimals = 2) => energy.toFixed(decimals);

export const massLatex = (massU) => `${formatMassU(massU)}\\ \\text{u}`;
export const energyLatex = (energyMeV, decimals = 2) => `${formatMeV(energyMeV, decimals)}\\ \\text{MeV}`;
export const perNucleonLatex = (value, decimals = 2) => `${formatMeV(value, decimals)}\\ \\text{MeV/nucleon}`;

/** @returns {string} A value in scientific notation with a unit, as LaTeX. */
export const scientificLatex = (value, significantFigures, unitLatex) =>
  `${formatLatexSignificant(value, significantFigures)}\\ ${unitLatex}`;
