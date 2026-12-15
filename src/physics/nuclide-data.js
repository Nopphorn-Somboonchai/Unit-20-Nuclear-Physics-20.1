/**
 * @file nuclide-data.js
 * @description Nuclide data of Unit 20.1. Every number is copied from the IPST Physics Book 6
 * textbook (chapter 20) and names its page in `source`. Pure data: no DOM, Canvas, storage or
 * KaTeX code.
 *
 * Rules (Owner decision D-02)
 * ---------------------------
 *  - Only nuclides whose atomic mass is printed in the text or in a table are listed. Nuclides that
 *    appear by name or inside a figure only (nickel-62, sodium-23, lithium-6 …) have no mass in the
 *    sources and must NOT be added.
 *  - The textbook gives two atomic masses for uranium-238: 238.050787 u (example 20.3) and
 *    238.050788 u (exercise 20.1, item 1). Both are kept, each with its own source.
 *  - `naturalPercent` is null when the textbook gives no natural abundance.
 */

const TABLE_20_1 = 'หนังสือเรียน หน้า 116 (ตาราง 20.1)';

const nuclide = (id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source) =>
  Object.freeze({ id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source });

/** The 16 stable isotopes of table 20.1, in the order of the table. */
export const STABLE_NUCLIDES = Object.freeze([
  nuclide('H-1', 'H', 'ไฮโดรเจน', 'ไฮโดรเจน-1', 1, 1, 1.007825, 99.98, TABLE_20_1),
  nuclide('H-2', 'H', 'ไฮโดรเจน', 'ไฮโดรเจน-2', 1, 2, 2.014102, 0.02, TABLE_20_1),
  nuclide('C-12', 'C', 'คาร์บอน', 'คาร์บอน-12', 6, 12, 12.000000, 98.90, TABLE_20_1),
  nuclide('C-13', 'C', 'คาร์บอน', 'คาร์บอน-13', 6, 13, 13.003354, 1.10, TABLE_20_1),
  nuclide('O-16', 'O', 'ออกซิเจน', 'ออกซิเจน-16', 8, 16, 15.994915, 99.76, TABLE_20_1),
  nuclide('O-17', 'O', 'ออกซิเจน', 'ออกซิเจน-17', 8, 17, 16.999134, 0.04, TABLE_20_1),
  nuclide('Al-27', 'Al', 'อะลูมิเนียม', 'อะลูมิเนียม-27', 13, 27, 26.981538, 100.00, TABLE_20_1),
  nuclide('Cl-35', 'Cl', 'คลอรีน', 'คลอรีน-35', 17, 35, 34.968853, 75.78, TABLE_20_1),
  nuclide('Mn-55', 'Mn', 'แมงกานีส', 'แมงกานีส-55', 25, 55, 54.938048, 100.00, TABLE_20_1),
  nuclide('Kr-84', 'Kr', 'คริปทอน', 'คริปทอน-84', 36, 84, 83.911497, 56.99, TABLE_20_1),
  nuclide('Cd-110', 'Cd', 'แคดเมียม', 'แคดเมียม-110', 48, 110, 109.903008, 12.49, TABLE_20_1),
  nuclide('Ba-138', 'Ba', 'แบเรียม', 'แบเรียม-138', 56, 138, 137.905247, 71.70, TABLE_20_1),
  nuclide('W-182', 'W', 'ทังสเตน', 'ทังสเตน-182', 74, 182, 181.948206, 26.50, TABLE_20_1),
  nuclide('Au-197', 'Au', 'ทองคำ', 'ทองคำ-197', 79, 197, 196.966570, 100.00, TABLE_20_1),
  nuclide('Pb-208', 'Pb', 'ตะกั่ว', 'ตะกั่ว-208', 82, 208, 207.976652, 52.30, TABLE_20_1),
  nuclide('Bi-209', 'Bi', 'บิสมัท', 'บิสมัท-209', 83, 209, 208.980401, 100.00, TABLE_20_1)
]);

/** Nuclides whose atomic mass is given in an example, an exercise or an end-of-chapter problem. */
export const PROBLEM_NUCLIDES = Object.freeze([
  nuclide('Li-7', 'Li', 'ลิเทียม', 'ลิเทียม-7', 3, 7, 7.016005, null, 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 5)'),
  nuclide('K-39', 'K', 'โพแทสเซียม', 'โพแทสเซียม-39', 19, 39, 38.963710, null, 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 1)'),
  nuclide('Ca-40', 'Ca', 'แคลเซียม', 'แคลเซียม-40', 20, 40, 39.962591, null, 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 2)'),
  nuclide('Fe-56', 'Fe', 'เหล็ก', 'เหล็ก-56', 26, 56, 55.934935, null, 'หนังสือเรียน หน้า 128 (ตัวอย่าง 20.3)'),
  nuclide('Cd-114', 'Cd', 'แคดเมียม', 'แคดเมียม-114', 48, 114, 113.903361, null, 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 1)'),
  nuclide('U-238', 'U', 'ยูเรเนียม', 'ยูเรเนียม-238', 92, 238, 238.050787, null, 'หนังสือเรียน หน้า 128 (ตัวอย่าง 20.3)'),
  nuclide('U-238-EX', 'U', 'ยูเรเนียม', 'ยูเรเนียม-238', 92, 238, 238.050788, null, 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 1)')
]);

/** Every nuclide with a mass, ordered by mass number (both uranium-238 records included). */
export const ALL_NUCLIDES = Object.freeze(
  [...STABLE_NUCLIDES, ...PROBLEM_NUCLIDES].sort((a, b) => a.A - b.A || a.Z - b.Z)
);

/**
 * Binding energies that the textbook GIVES as data, never mixed with calculated values. Magnesium-24
 * and nickel-60 have no atomic mass in the textbook. Helium-4 has one in section 20.3 (4.002602 u),
 * which gives 7.07 MeV/nucleon and not the 6.82 of exercise 20.1: see I-10 in PROJECT_STATE.md.
 */
export const GIVEN_BINDING_DATA = Object.freeze({
  'He-4': Object.freeze({
    id: 'He-4', symbol: 'He', elementTh: 'ฮีเลียม', nameTh: 'ฮีเลียม-4', Z: 2, A: 4,
    energyPerNucleonMeV: 6.82, source: 'หนังสือเรียน หน้า 130 (แบบฝึกหัด 20.1 ข้อ 4)'
  }),
  'Mg-24': Object.freeze({
    id: 'Mg-24', symbol: 'Mg', elementTh: 'แมกนีเซียม', nameTh: 'แมกนีเซียม-24', Z: 12, A: 24,
    energyPerNucleonMeV: 8.26, source: 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 3)'
  }),
  'Ni-60': Object.freeze({
    id: 'Ni-60', symbol: 'Ni', elementTh: 'นิกเกิล', nameTh: 'นิกเกิล-60', Z: 28, A: 60,
    energyMeV: 526.80, source: 'หนังสือเรียน หน้า 213 (ปัญหาท้ายบทที่ 20 ข้อ 2)'
  })
});

const BY_ID = new Map(ALL_NUCLIDES.map((item) => [item.id, item]));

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
