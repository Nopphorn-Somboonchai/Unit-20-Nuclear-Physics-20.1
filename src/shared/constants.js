/**
 * @file constants.js
 * @description Physical constants for Unit 20.1: Nuclear Stability (เสถียรภาพของนิวเคลียส).
 * Values are the learning values printed in the IPST (สสวท.) Physics Book 6, chapter 20, as
 * approved by the Owner (decisions D-03 and D-03b), so that results match the textbook's worked
 * solutions. Pure constants module - zero browser/DOM/rendering dependencies.
 *
 * A problem that states its own constants is solved with those values (D-03); for example
 * exercise 20.1 states 1 eV = 1.6 × 10^-19 J.
 */

/** Mass of a proton m_p (u) — textbook p.120, table 20.3 */
export const PROTON_MASS_U = 1.007276;

/** Mass of a neutron m_n (u) — textbook p.120, table 20.3 */
export const NEUTRON_MASS_U = 1.008665;

/** Mass of an electron m_e (u) — textbook p.120, table 20.3 */
export const ELECTRON_MASS_U = 0.000549;

/** Atomic mass of hydrogen-1, m_H (u) — textbook p.116 (table 20.1) and p.128 (example 20.3) */
export const HYDROGEN_ATOM_MASS_U = 1.007825;

/** Energy equivalent of 1 u (MeV/u) — textbook p.121 (931.4945 MeV, used as 931.5 MeV) */
export const U_TO_MEV = 931.5;

/** 1 u in kilograms — value substituted in textbook p.124 (example 20.1) and p.130 (exercise 20.1) */
export const U_TO_KG = 1.66e-27;

/** Speed of light in vacuum c (m/s) — learning value used in textbook p.124 (example 20.1) */
export const SPEED_OF_LIGHT = 3.00e8;

/** Elementary charge e (C) — project value, decision D-03 */
export const ELEMENTARY_CHARGE = 1.602e-19;

/** 1 megaelectronvolt in joules (J/MeV): 10^6 × e — decision D-03 */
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
