/**
 * @file nuclear-binding.js
 * @description Physics Domain of Unit 20.1: mass defect, binding energy, binding energy per
 * nucleon and the stability regions of the N–Z graph. Pure functions: no DOM, Canvas, storage,
 * network or KaTeX code (Architecture-Enforcement.md).
 *
 * Equations (IPST Physics Book 6, chapter 20, pp.117–129)
 * -------------------------------------------------------
 *   A = Z + N                                                              (p.117)
 *   nuclear mass = atomic mass − Z·m_e                                     (p.120)
 *   Δm = [Z·m_p + (A − Z)·m_n + Z·m_e] − m_x                               (20.2a)
 *   Δm = [Z·m_H + (A − Z)·m_n] − m_x                                       (20.2b)
 *   E  = (Δm)c²                                                            (20.1a)
 *   E  = (Δm)(931.494 MeV/u)                                                 (20.1b)
 *   E/A                                                                    (20.3a, 20.3b)
 *
 * Units: masses in u, energies in MeV (20.1b) or J (20.1a), E/A in MeV/nucleon.
 *
 * Precision: the masses have six decimals, so sums and differences of masses are rounded to
 * 10^-12 u. This removes binary floating-point noise (for hydrogen-1 the mass defect is exactly 0)
 * and is a million times finer than the data; it never rounds a physical digit.
 *
 * Every function validates its input and throws TypeError (not a number / not an integer) or
 * RangeError (outside the physical range); nothing is clamped or corrected silently.
 */

import {
  CONSTITUENT_MASSES_U,
  HYDROGEN_MASSES_U,
  SPEED_OF_LIGHT,
  U_TO_KG,
  U_TO_MEV
} from '../shared/constants.js';
import { requireInteger, requireNonNegative, requirePositive } from './units.js';

/** Z = 20: the dividing value between the first two statements of the textbook (p.118). */
export const LIGHT_NUCLEUS_LIMIT = 20;

/** Z = 83: no stable nucleus has more protons than this (textbook p.119). */
export const STABLE_NUCLEUS_LIMIT = 83;

const removeFloatNoise = (massU) => Math.round(massU * 1e12) / 1e12;

/** Check a (Z, A) pair: integers with 1 ≤ Z ≤ A. */
function requireNuclide(Z, A) {
  requireInteger(Z, 'Z');
  requireInteger(A, 'A');
  if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
  if (A < Z) throw new RangeError(`A must not be smaller than Z (received: Z = ${Z}, A = ${A})`);
}

/**
 * Number of neutrons N = A − Z.
 * @param {number} Z - Atomic number.
 * @param {number} A - Mass number.
 * @returns {number}
 */
export function neutronNumber(Z, A) {
  requireNuclide(Z, A);
  return A - Z;
}

/**
 * Total mass of the parts of an atom: Z·m_p + (A − Z)·m_n + Z·m_e.
 * @param {number} Z
 * @param {number} A
 * @param {{ mp: number, mn: number, me: number }} [masses] - Particle masses in u.
 * @returns {number} Mass in u.
 */
export function constituentMass(Z, A, { mp, mn, me } = CONSTITUENT_MASSES_U) {
  requireNuclide(Z, A);
  requirePositive(mp, 'mp');
  requirePositive(mn, 'mn');
  requirePositive(me, 'me');
  return removeFloatNoise(Z * mp + (A - Z) * mn + Z * me);
}

/**
 * Total mass of Z hydrogen-1 atoms and (A − Z) neutrons: Z·m_H + (A − Z)·m_n.
 * @param {number} Z
 * @param {number} A
 * @param {{ mH: number, mn: number }} [masses] - Masses in u.
 * @returns {number} Mass in u.
 */
export function hydrogenConstituentMass(Z, A, { mH, mn } = HYDROGEN_MASSES_U) {
  requireNuclide(Z, A);
  requirePositive(mH, 'mH');
  requirePositive(mn, 'mn');
  return removeFloatNoise(Z * mH + (A - Z) * mn);
}

/**
 * Mass defect from the proton, neutron and electron masses — equation 20.2a.
 * @param {number} Z
 * @param {number} A
 * @param {number} atomicMassU - Atomic mass of the isotope in u.
 * @param {{ mp: number, mn: number, me: number }} [masses]
 * @returns {number} Δm in u.
 */
export function massDefectFromConstituents(Z, A, atomicMassU, masses = CONSTITUENT_MASSES_U) {
  requirePositive(atomicMassU, 'atomicMassU');
  return removeFloatNoise(constituentMass(Z, A, masses) - atomicMassU);
}

/**
 * Mass defect from the atomic mass of hydrogen-1 — equation 20.2b.
 * @param {number} Z
 * @param {number} A
 * @param {number} atomicMassU - Atomic mass of the isotope in u.
 * @param {{ mH: number, mn: number }} [masses]
 * @returns {number} Δm in u.
 */
export function massDefectFromHydrogen(Z, A, atomicMassU, masses = HYDROGEN_MASSES_U) {
  requirePositive(atomicMassU, 'atomicMassU');
  return removeFloatNoise(hydrogenConstituentMass(Z, A, masses) - atomicMassU);
}

/**
 * Mass of the nucleus alone: atomic mass − Z·m_e (textbook p.120).
 * @param {number} Z
 * @param {number} atomicMassU
 * @param {number} [me] - Electron mass in u.
 * @returns {number} Mass in u.
 */
export function nuclearMass(Z, atomicMassU, me = CONSTITUENT_MASSES_U.me) {
  requireInteger(Z, 'Z');
  if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
  requirePositive(atomicMassU, 'atomicMassU');
  requirePositive(me, 'me');
  const mass = removeFloatNoise(atomicMassU - Z * me);
  if (mass <= 0) throw new RangeError('atomicMassU must be larger than the total electron mass');
  return mass;
}

/**
 * Total mass of the nucleons alone: Z·m_p + (A − Z)·m_n (textbook p.121).
 * @param {number} Z
 * @param {number} A
 * @param {{ mp: number, mn: number }} [masses]
 * @returns {number} Mass in u.
 */
export function nucleonMass(Z, A, { mp, mn } = CONSTITUENT_MASSES_U) {
  requireNuclide(Z, A);
  requirePositive(mp, 'mp');
  requirePositive(mn, 'mn');
  return removeFloatNoise(Z * mp + (A - Z) * mn);
}

/**
 * Binding energy in MeV — equation 20.1b.
 * @param {number} massDefectU - Δm in u, zero or positive.
 * @param {number} [uToMeV=931.494]
 * @returns {number} E in MeV.
 */
export function bindingEnergyMeV(massDefectU, uToMeV = U_TO_MEV) {
  requireNonNegative(massDefectU, 'massDefectU');
  requirePositive(uToMeV, 'uToMeV');
  return massDefectU * uToMeV;
}

/**
 * Binding energy in joules — equation 20.1a, E = (Δm)c² with Δm converted from u to kg.
 * @param {number} massDefectU - Δm in u, zero or positive.
 * @param {{ uToKg?: number, c?: number }} [constants]
 * @returns {number} E in J.
 */
export function bindingEnergyJoules(massDefectU, { uToKg = U_TO_KG, c = SPEED_OF_LIGHT } = {}) {
  requireNonNegative(massDefectU, 'massDefectU');
  requirePositive(uToKg, 'uToKg');
  requirePositive(c, 'c');
  return massDefectU * uToKg * c * c;
}

/**
 * Binding energy per nucleon E/A — equations 20.3a and 20.3b.
 * @param {number} bindingEnergy - E in MeV (or J), zero or positive.
 * @param {number} A - Mass number, at least 1.
 * @returns {number} E/A in the unit of `bindingEnergy` per nucleon.
 */
export function bindingEnergyPerNucleon(bindingEnergy, A) {
  requireNonNegative(bindingEnergy, 'bindingEnergy');
  requireInteger(A, 'A');
  if (A < 1) throw new RangeError(`A must be at least 1 (received: ${A})`);
  return bindingEnergy / A;
}

/**
 * Mass defect from the binding energy (equation 20.1b solved for Δm).
 * @param {number} energyMeV - E in MeV, zero or positive.
 * @param {number} [uToMeV=931.494]
 * @returns {number} Δm in u.
 */
export function massDefectFromBindingEnergy(energyMeV, uToMeV = U_TO_MEV) {
  requireNonNegative(energyMeV, 'energyMeV');
  requirePositive(uToMeV, 'uToMeV');
  return energyMeV / uToMeV;
}

/**
 * Mass defect from the binding energy per nucleon: Δm = (E/A)·A / 931.494.
 * @param {number} energyPerNucleonMeV - E/A in MeV/nucleon, zero or positive.
 * @param {number} A - Mass number, at least 1.
 * @param {number} [uToMeV=931.494]
 * @returns {number} Δm in u.
 */
export function massDefectFromBindingEnergyPerNucleon(energyPerNucleonMeV, A, uToMeV = U_TO_MEV) {
  requireNonNegative(energyPerNucleonMeV, 'energyPerNucleonMeV');
  requireInteger(A, 'A');
  if (A < 1) throw new RangeError(`A must be at least 1 (received: ${A})`);
  return massDefectFromBindingEnergy(energyPerNucleonMeV * A, uToMeV);
}

/**
 * Atomic mass from the binding energy: m_x = [Z·m_p + (A − Z)·m_n + Z·m_e] − E/931.494.
 * @param {number} Z
 * @param {number} A
 * @param {number} energyMeV - E in MeV, zero or positive.
 * @param {{ masses?: { mp: number, mn: number, me: number }, uToMeV?: number }} [constants]
 * @returns {number} Atomic mass in u.
 * @throws {RangeError} When the energy is too large to leave a positive mass.
 */
export function atomicMassFromBindingEnergy(
  Z,
  A,
  energyMeV,
  { masses = CONSTITUENT_MASSES_U, uToMeV = U_TO_MEV } = {}
) {
  const mass = constituentMass(Z, A, masses) - massDefectFromBindingEnergy(energyMeV, uToMeV);
  if (mass <= 0) throw new RangeError('energyMeV is larger than the energy equivalent of the whole atom');
  return mass;
}

/**
 * Which statement of the textbook (pp.118–119) applies to a nucleus with Z protons.
 *  - 'light'    Z < 20        stable nuclei have N ≈ Z
 *  - 'boundary' Z = 20        the dividing value: the textbook states Z < 20 and Z > 20 only
 *  - 'medium'   20 < Z ≤ 83   stable nuclei have N > Z
 *  - 'unstable' Z > 83        no stable nucleus exists
 * @param {number} Z
 * @returns {'light'|'boundary'|'medium'|'unstable'}
 */
export function stabilityRegion(Z) {
  requireInteger(Z, 'Z');
  if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
  if (Z < LIGHT_NUCLEUS_LIMIT) return 'light';
  if (Z === LIGHT_NUCLEUS_LIMIT) return 'boundary';
  if (Z <= STABLE_NUCLEUS_LIMIT) return 'medium';
  return 'unstable';
}
