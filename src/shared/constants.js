/**
 * @file constants.js
 * @description Physical constants for Unit 20.1: Nuclear Stability (เสถียรภาพของนิวเคลียส).
 * Classroom precision approved in R1-D05, based on NIST CODATA 2022 and NIST isotope masses.
 */

/** Mass of a proton m_p (u) — NIST CODATA 2022 */
export const PROTON_MASS_U = 1.007276;

/** Mass of a neutron m_n (u) — NIST CODATA 2022 */
export const NEUTRON_MASS_U = 1.008665;

/** Mass of an electron m_e (u) — NIST CODATA 2022 */
export const ELECTRON_MASS_U = 0.000549;

/** Atomic mass of hydrogen-1, m_H (u) — NIST Atomic Weights and Isotopic Compositions */
export const HYDROGEN_ATOM_MASS_U = 1.007825;

/** Energy equivalent of 1 u (MeV/u) — NIST CODATA 2022 (931.49410372 MeV/u) */
export const U_TO_MEV = 931.494;

/** 1 u in kilograms — NIST CODATA 2022 (1.66053906892 × 10⁻²⁷ kg) */
export const U_TO_KG = 1.660539e-27;

/** Speed of light in vacuum c (m/s) — SI exact value 299792458 m/s, rounded for R1-D05 */
export const SPEED_OF_LIGHT = 2.998e8;

/** Elementary charge e (C) — NIST CODATA 2022 (exact value 1.602176634 × 10⁻¹⁹ C), rounded */
export const ELEMENTARY_CHARGE = 1.602e-19;

/** 1 megaelectronvolt in joules (J/MeV): 10^6 × e — R1-D05 */
export const MEV_TO_JOULES = ELEMENTARY_CHARGE * 1e6;

/** The three particle masses used by equation 20.2a, in u. */
export const CONSTITUENT_MASSES_U = Object.freeze({
  mp: PROTON_MASS_U,
  mn: NEUTRON_MASS_U,
  me: ELECTRON_MASS_U
});

/** The two masses used by equation 20.2b, in u. */
export const HYDROGEN_MASSES_U = Object.freeze({
  mH: HYDROGEN_ATOM_MASS_U,
  mn: NEUTRON_MASS_U
});
