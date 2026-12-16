/**
 * @file nuclide-data.js
 * @description NIST atomic masses for Unit 20.1 (R1-D05). Natural abundances
 * and the table grouping follow IPST Physics Book 6, table 20.1, p.116.
 */

import { HYDROGEN_ATOM_MASS_U } from '../shared/constants.js';
import { bindingEnergyMeV, massDefectFromHydrogen } from './nuclear-binding.js';

const NIST = 'NIST Atomic Weights and Isotopic Compositions';
const TABLE_20_1 = 'หนังสือเรียน หน้า 116 (ตาราง 20.1)';

const nuclide = (id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source) =>
  Object.freeze({ id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source: source ? NIST + ' · ' + source : NIST });

/** The 16 stable isotopes of table 20.1, in the order of the table. */
export const STABLE_NUCLIDES = Object.freeze([
  nuclide('H-1', 'H', 'ไฮโดรเจน', 'ไฮโดรเจน-1', 1, 1, HYDROGEN_ATOM_MASS_U, 99.98, TABLE_20_1),
  nuclide('H-2', 'H', 'ไฮโดรเจน', 'ไฮโดรเจน-2', 1, 2, 2.014102, 0.02, TABLE_20_1),
  nuclide('C-12', 'C', 'คาร์บอน', 'คาร์บอน-12', 6, 12, 12.000000, 98.90, TABLE_20_1),
  nuclide('C-13', 'C', 'คาร์บอน', 'คาร์บอน-13', 6, 13, 13.003355, 1.10, TABLE_20_1),
  nuclide('O-16', 'O', 'ออกซิเจน', 'ออกซิเจน-16', 8, 16, 15.994915, 99.76, TABLE_20_1),
  nuclide('O-17', 'O', 'ออกซิเจน', 'ออกซิเจน-17', 8, 17, 16.999132, 0.04, TABLE_20_1),
  nuclide('Al-27', 'Al', 'อะลูมิเนียม', 'อะลูมิเนียม-27', 13, 27, 26.981539, 100.00, TABLE_20_1),
  nuclide('Cl-35', 'Cl', 'คลอรีน', 'คลอรีน-35', 17, 35, 34.968853, 75.78, TABLE_20_1),
  nuclide('Mn-55', 'Mn', 'แมงกานีส', 'แมงกานีส-55', 25, 55, 54.938044, 100.00, TABLE_20_1),
  nuclide('Kr-84', 'Kr', 'คริปทอน', 'คริปทอน-84', 36, 84, 83.911498, 56.99, TABLE_20_1),
  nuclide('Cd-110', 'Cd', 'แคดเมียม', 'แคดเมียม-110', 48, 110, 109.903007, 12.49, TABLE_20_1),
  nuclide('Ba-138', 'Ba', 'แบเรียม', 'แบเรียม-138', 56, 138, 137.905247, 71.70, TABLE_20_1),
  nuclide('W-182', 'W', 'ทังสเตน', 'ทังสเตน-182', 74, 182, 181.948204, 26.50, TABLE_20_1),
  nuclide('Au-197', 'Au', 'ทองคำ', 'ทองคำ-197', 79, 197, 196.966569, 100.00, TABLE_20_1),
  nuclide('Pb-208', 'Pb', 'ตะกั่ว', 'ตะกั่ว-208', 82, 208, 207.976652, 52.30, TABLE_20_1),
  nuclide('Bi-209', 'Bi', 'บิสมัท', 'บิสมัท-209', 83, 209, 208.980399, 100.00, TABLE_20_1)
]);

/** Nuclides whose atomic mass is given in an example, an exercise or an end-of-chapter problem. */
export const PROBLEM_NUCLIDES = Object.freeze([
  nuclide('He-4', 'He', 'ฮีเลียม', 'ฮีเลียม-4', 2, 4, 4.002603, null, 'หนังสือเรียน หน้า 175'),
  nuclide('Li-7', 'Li', 'ลิเทียม', 'ลิเทียม-7', 3, 7, 7.016003, null, 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 5)'),
  nuclide('K-39', 'K', 'โพแทสเซียม', 'โพแทสเซียม-39', 19, 39, 38.963706, null, 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 1)'),
  nuclide('Ca-40', 'Ca', 'แคลเซียม', 'แคลเซียม-40', 20, 40, 39.962591, null, 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 2)'),
  nuclide('Fe-56', 'Fe', 'เหล็ก', 'เหล็ก-56', 26, 56, 55.934936, null, 'หนังสือเรียน หน้า 128 (ตัวอย่าง 20.3)'),
  nuclide('Ni-60', 'Ni', 'นิกเกิล', 'นิกเกิล-60', 28, 60, 59.930786, null, 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 2)'),
  nuclide('Cd-114', 'Cd', 'แคดเมียม', 'แคดเมียม-114', 48, 114, 113.903365, null, 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 1)'),
  nuclide('U-238', 'U', 'ยูเรเนียม', 'ยูเรเนียม-238', 92, 238, 238.050788, null, 'หนังสือเรียน หน้า 128 และ 130 (ตัวอย่าง 20.3 และแบบฝึกหัด 20.1 ข้อ 1)')
]);

/** Nuclides available in the explorers, ordered by mass number. */
export const ALL_NUCLIDES = Object.freeze(
  [...STABLE_NUCLIDES, ...PROBLEM_NUCLIDES].sort((a, b) => a.A - b.A || a.Z - b.Z)
);

const NITROGEN_14 = nuclide('N-14', 'N', 'ไนโตรเจน', 'ไนโตรเจน-14', 7, 14, 14.003074, null, 'หนังสือเรียน หน้า 175');
const BY_ID = new Map([...ALL_NUCLIDES, NITROGEN_14].map((item) => [item.id, item]));
const nickel = getNuclide('Ni-60');

/** Binding energies as stated in problems. Nickel-60 is rounded from its NIST mass. */
export const GIVEN_BINDING_DATA = Object.freeze({
  'Mg-24': Object.freeze({
    id: 'Mg-24', symbol: 'Mg', elementTh: 'แมกนีเซียม', nameTh: 'แมกนีเซียม-24', Z: 12, A: 24,
    energyPerNucleonMeV: 8.26, source: 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 3)'
  }),
  'Ni-60': Object.freeze({
    ...nickel,
    energyMeV: Number(bindingEnergyMeV(massDefectFromHydrogen(nickel.Z, nickel.A, nickel.atomicMassU)).toFixed(2))
  })
});


/**
 * @param {string} id - For example "C-12".
 * @returns {Readonly<object>} The nuclide record.
 * @throws {RangeError} When the sources give no atomic mass for this id.
 */
export function getNuclide(id) {
  const found = BY_ID.get(id);
  if (!found) throw new RangeError(`No atomic mass in the sources for nuclide "${String(id)}"`);
  return found;
}
