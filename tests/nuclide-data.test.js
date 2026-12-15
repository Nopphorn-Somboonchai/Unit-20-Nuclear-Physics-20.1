/**
 * @file nuclide-data.test.js
 * @description Tests for `src/physics/nuclide-data.js`: the 16 rows of table 20.1 digit by digit, the
 * nuclides from examples and exercises, the source of every record and the rule that nothing without
 * a mass in the sources is listed (Owner decision D-02).
 * Run with: node tests/nuclide-data.test.js
 */

import { run, assert, assertThrows } from './helpers/harness.js';
import {
  ALL_NUCLIDES,
  GIVEN_BINDING_DATA,
  PROBLEM_NUCLIDES,
  STABLE_NUCLIDES,
  getNuclide
} from '../src/physics/nuclide-data.js';

/** Textbook p.116, table 20.1: [symbol, Z, A, atomic mass, natural abundance]. */
const TABLE_20_1 = [
  ['H', 1, 1, 1.007825, 99.98], ['H', 1, 2, 2.014102, 0.02],
  ['C', 6, 12, 12.000000, 98.90], ['C', 6, 13, 13.003354, 1.10],
  ['O', 8, 16, 15.994915, 99.76], ['O', 8, 17, 16.999134, 0.04],
  ['Al', 13, 27, 26.981538, 100.00], ['Cl', 17, 35, 34.968853, 75.78],
  ['Mn', 25, 55, 54.938048, 100.00], ['Kr', 36, 84, 83.911497, 56.99],
  ['Cd', 48, 110, 109.903008, 12.49], ['Ba', 56, 138, 137.905247, 71.70],
  ['W', 74, 182, 181.948206, 26.50], ['Au', 79, 197, 196.966570, 100.00],
  ['Pb', 82, 208, 207.976652, 52.30], ['Bi', 83, 209, 208.980401, 100.00]
];

await run('Nuclide data — table 20.1 and the problem nuclides', {
  'the 16 rows of table 20.1 match the textbook in every column and in order'() {
    assert.equal(STABLE_NUCLIDES.length, 16);
    assert.deepEqual(STABLE_NUCLIDES.map((n) => [n.symbol, n.Z, n.A, n.atomicMassU, n.naturalPercent]), TABLE_20_1);
    assert.ok(STABLE_NUCLIDES.every((n) => n.source.includes('หน้า 116')));
  },
  'the nuclides from examples, exercises and problems have the printed masses and pages'() {
    const expected = {
      'Li-7': [3, 7, 7.016005, '130'], 'K-39': [19, 39, 38.963710, '213'], 'Ca-40': [20, 40, 39.962591, '130'],
      'Fe-56': [26, 56, 55.934935, '128'], 'Cd-114': [48, 114, 113.903361, '213'],
      'U-238': [92, 238, 238.050787, '128'], 'U-238-EX': [92, 238, 238.050788, '130']
    };
    assert.deepEqual(PROBLEM_NUCLIDES.map((n) => n.id).sort(), Object.keys(expected).sort());
    for (const [id, [Z, A, mass, page]] of Object.entries(expected)) {
      const n = getNuclide(id);
      assert.deepEqual([n.Z, n.A, n.atomicMassU], [Z, A, mass], id);
      assert.ok(n.source.includes(`หน้า ${page}`), `${id} source page`);
      assert.equal(n.naturalPercent, null, `${id}: the textbook gives no abundance`);
    }
  },
  'both uranium-238 masses are kept, each with its own source'() {
    assert.notEqual(getNuclide('U-238').atomicMassU, getNuclide('U-238-EX').atomicMassU);
    assert.notEqual(getNuclide('U-238').source, getNuclide('U-238-EX').source);
  },
  'values the textbook gives as binding energies are kept apart from the masses'() {
    assert.deepEqual(Object.keys(GIVEN_BINDING_DATA), ['He-4', 'Mg-24', 'Ni-60']);
    assert.equal(GIVEN_BINDING_DATA['He-4'].energyPerNucleonMeV, 6.82);
    assert.equal(GIVEN_BINDING_DATA['Mg-24'].energyPerNucleonMeV, 8.26);
    assert.equal(GIVEN_BINDING_DATA['Ni-60'].energyMeV, 526.80);
    for (const item of Object.values(GIVEN_BINDING_DATA)) assert.ok(!('atomicMassU' in item), item.id);
  },
  'every record is complete: Z ≤ A, positive mass, Thai name, source'() {
    for (const n of [...ALL_NUCLIDES, ...Object.values(GIVEN_BINDING_DATA)]) {
      assert.ok(Number.isInteger(n.Z) && Number.isInteger(n.A) && n.Z >= 1 && n.Z <= n.A, n.id);
      assert.ok(n.source.startsWith('หนังสือเรียน หน้า '), `${n.id} names its source`);
      assert.ok(n.nameTh.endsWith(`-${n.A}`), `${n.id} Thai name`);
    }
    for (const n of ALL_NUCLIDES) assert.ok(Math.abs(n.atomicMassU - n.A) < 0.15, `${n.id} mass is close to A`);
  },
  'ids are unique and the combined list is ordered by mass number'() {
    assert.equal(ALL_NUCLIDES.length, 23);
    assert.equal(new Set(ALL_NUCLIDES.map((n) => n.id)).size, 23);
    const masses = ALL_NUCLIDES.map((n) => n.A);
    assert.deepEqual(masses, [...masses].sort((a, b) => a - b));
  },
  'the data is frozen'() {
    for (const list of [STABLE_NUCLIDES, PROBLEM_NUCLIDES, ALL_NUCLIDES, GIVEN_BINDING_DATA]) assert.ok(Object.isFrozen(list));
    for (const n of [...ALL_NUCLIDES, ...Object.values(GIVEN_BINDING_DATA)]) assert.ok(Object.isFrozen(n), n.id);
  },
  'nuclides without a mass in the sources are not listed'() {
    for (const id of ['Ni-62', 'Na-23', 'Li-6', 'He-4', 'He-3', 'C-14', 'C-11', 'H-3', 'Ni-60', 'Mg-24', 'N-14', '', undefined]) {
      assertThrows(() => getNuclide(id), RangeError, String(id));
    }
  }
});
