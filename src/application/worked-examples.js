/**
 * @file worked-examples.js
 * @description Application Service for the worked examples of Unit 20.1 (mass defect, binding energy
 * and binding energy per nucleon). It calls the Physics Domain and returns structured, render-ready
 * data. No DOM, Canvas, storage or rendering-engine code lives here (Architecture-Enforcement.md):
 * every number shown to the learner is computed from `src/physics/`, never hard-coded.
 *
 * Provenance (IPST Physics Book 6, chapter 20)
 *   - deuteron       = the case worked in the text, pp.120–122
 *   - carbon-12      = example 20.1, pp.123–124
 *   - chlorine-35    = example 20.2 ก, p.125      - manganese-55 = example 20.2 ข, p.125
 *   - iron-56        = example 20.3 ก, p.128      - uranium-238  = example 20.3 ข, pp.128–129
 * The published answers are asserted in tests/physics.test.js and tests/explorer.test.js.
 */

import {
  CONSTITUENT_MASSES_U,
  HYDROGEN_MASSES_U,
  SPEED_OF_LIGHT,
  U_TO_KG,
  U_TO_MEV
} from '../shared/constants.js';
import {
  bindingEnergyJoules,
  bindingEnergyMeV,
  bindingEnergyPerNucleon,
  constituentMass,
  massDefectFromConstituents,
  massDefectFromHydrogen,
  neutronNumber,
  nuclearMass,
  nucleonMass
} from '../physics/nuclear-binding.js';
import { getNuclide } from '../physics/nuclide-data.js';
import { formatLatexSignificant } from '../utils/format.js';
import {
  energyLatex,
  formatMassU,
  massLatex,
  nuclearSymbolLatex,
  perNucleonLatex,
  scientificLatex
} from './nuclide-format.js';

const { mp, mn, me } = CONSTITUENT_MASSES_U;
const { mH } = HYDROGEN_MASSES_U;

/** Nuclear symbol, A, Z and N as given values. */
const nucleusGiven = (item) => [
  nuclearSymbolLatex(item),
  `A = ${item.A}`,
  `Z = ${item.Z}`,
  `N = A - Z = ${neutronNumber(item.Z, item.A)}`
];

const PARTICLE_GIVEN = [
  `m_p = ${massLatex(mp)}`,
  `m_n = ${massLatex(mn)}`,
  `m_e = ${massLatex(me)}`
];

/** The deuteron, worked from the mass of the nucleus as in the text (pp.120–122). */
function buildDeuteron() {
  const item = getNuclide('H-2');
  const nucleus = nuclearMass(item.Z, item.atomicMassU);
  const nucleons = nucleonMass(item.Z, item.A);
  const massDefect = massDefectFromConstituents(item.Z, item.A, item.atomicMassU);
  const energyMeV = bindingEnergyMeV(massDefect);
  return {
    titleTh: 'ส่วนพร่องมวลและพลังงานยึดเหนี่ยวของดิวเทอรอน',
    problemTh:
      'ดิวเทอรอนคือนิวเคลียสของดิวเทอเรียม ประกอบด้วยโปรตอน 1 โปรตอน และนิวตรอน 1 นิวตรอน ' +
      'มวลของดิวเทอรอนต่างจากมวลรวมของนิวคลีออนเท่าใด และมวลส่วนนี้เทียบเท่ากับพลังงานเท่าใด',
    given: [`m_{\\text{atom}} = ${massLatex(item.atomicMassU)}`, ...PARTICLE_GIVEN],
    steps: [
      {
        labelTh: 'มวลของนิวเคลียส = มวลอะตอม − มวลรวมของอิเล็กตรอนในอะตอม',
        latex: `${formatMassU(item.atomicMassU)}\\ \\text{u} - ${formatMassU(me)}\\ \\text{u} = ${massLatex(nucleus)}`
      },
      {
        labelTh: 'มวลรวมของนิวคลีออน = มวลของโปรตอน + มวลของนิวตรอน',
        latex: `${formatMassU(mp)}\\ \\text{u} + ${formatMassU(mn)}\\ \\text{u} = ${massLatex(nucleons)}`
      },
      {
        labelTh: 'ส่วนพร่องมวล (มวลรวมของนิวคลีออนมากกว่ามวลของนิวเคลียส)',
        latex: `\\Delta m = ${formatMassU(nucleons)}\\ \\text{u} - ${formatMassU(nucleus)}\\ \\text{u} = ${massLatex(massDefect)}`
      },
      {
        labelTh: 'พลังงานที่เทียบเท่าส่วนพร่องมวล',
        latex: `E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(energyMeV)}`
      }
    ],
    answer: { massDefect, energyMeV, latex: `\\Delta m = ${massLatex(massDefect)},\\quad E = ${energyLatex(energyMeV)}` },
    notes: [
      {
        kind: 'info',
        textTh:
          'ค่าที่ได้เท่ากับพลังงานต่ำสุดของรังสีแกมมาที่ทำให้โปรตอนและนิวตรอนของดิวเทอรอนแยกออกจากกันได้พอดี'
      }
    ]
  };
}

/** Example 20.1: carbon-12 with equations 20.2a, 20.1a and 20.1b. */
function buildCarbon() {
  const item = getNuclide('C-12');
  const { Z, A, atomicMassU } = item;
  const N = neutronNumber(Z, A);
  const total = constituentMass(Z, A);
  const massDefect = massDefectFromConstituents(Z, A, atomicMassU);
  const energyMeV = bindingEnergyMeV(massDefect);
  const energyJ = bindingEnergyJoules(massDefect);
  return {
    titleTh: 'พลังงานยึดเหนี่ยวของนิวเคลียสของคาร์บอน-12',
    problemTh:
      `จงหาพลังงานยึดเหนี่ยวของนิวเคลียสของคาร์บอน-12 ซึ่งมีมวลอะตอมเท่ากับ ${formatMassU(atomicMassU)} u ` +
      'กำหนดให้มวลของโปรตอน นิวตรอน และอิเล็กตรอน มีค่าตามตาราง 20.3',
    given: [...nucleusGiven(item), `m_{\\text{C-12}} = ${massLatex(atomicMassU)}`, ...PARTICLE_GIVEN],
    steps: [
      {
        labelTh: 'มวลรวมขององค์ประกอบของอะตอม (โปรตอน นิวตรอน และอิเล็กตรอน อย่างละ 6)',
        latex: `${Z}(${formatMassU(mp)}\\ \\text{u}) + ${N}(${formatMassU(mn)}\\ \\text{u}) + ${Z}(${formatMassU(me)}\\ \\text{u}) = ${massLatex(total)}`
      },
      {
        labelTh: 'ส่วนพร่องมวล ตามสมการ (20.2a)',
        latex: `\\Delta m = ${formatMassU(total)}\\ \\text{u} - ${formatMassU(atomicMassU)}\\ \\text{u} = ${massLatex(massDefect)}`
      },
      {
        labelTh: 'พลังงานยึดเหนี่ยวในหน่วยจูล ตามสมการ (20.1a)',
        latex:
          `E = (\\Delta m)c^2 = (${formatMassU(massDefect)} \\times ${formatLatexSignificant(U_TO_KG, 3)}\\ \\text{kg})` +
          `(${formatLatexSignificant(SPEED_OF_LIGHT, 1)}\\ \\text{m/s})^2 = ${scientificLatex(energyJ, 3, '\\text{J}')}`
      },
      {
        labelTh: 'หรือในหน่วย MeV ตามสมการ (20.1b)',
        latex: `E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(energyMeV)}`
      }
    ],
    answer: {
      massDefect,
      energyMeV,
      energyJ,
      latex: `E = ${scientificLatex(energyJ, 3, '\\text{J}')}\\quad\\text{หรือ}\\quad ${energyLatex(energyMeV)}`
    },
    notes: [
      {
        kind: 'info',
        textTh:
          'หนังสือเรียนระบุว่า 1 u = 1.660540 × 10⁻²⁷ kg แต่แทนค่าในตัวอย่างนี้ด้วย 1.66 × 10⁻²⁷ kg ' +
          'ซึ่งให้คำตอบเท่ากันที่เลขนัยสำคัญ 3 ตัว'
      }
    ]
  };
}

/** Example 20.2: binding energy with equation 20.2a and 20.1b. */
function buildEnergyExample(nuclideId) {
  const item = getNuclide(nuclideId);
  const { Z, A, atomicMassU } = item;
  const N = neutronNumber(Z, A);
  const massDefect = massDefectFromConstituents(Z, A, atomicMassU);
  const energyMeV = bindingEnergyMeV(massDefect);
  const massName = `m_{\\text{${item.id}}}`;
  return {
    titleTh: `พลังงานยึดเหนี่ยวของ${item.nameTh}`,
    problemTh:
      `จงหาพลังงานยึดเหนี่ยวของ${item.nameTh} กำหนดให้มวลของโปรตอน นิวตรอน และอิเล็กตรอน มีค่าตามตาราง 20.3 ` +
      'และมวลอะตอมมีค่าตามตาราง 20.1',
    given: [...nucleusGiven(item), `${massName} = ${massLatex(atomicMassU)}`, ...PARTICLE_GIVEN],
    steps: [
      { labelTh: 'เลือกสมการ (20.2a)', latex: `\\Delta m = (${Z}m_p + ${N}m_n + ${Z}m_e) - ${massName}` },
      {
        labelTh: 'แทนค่า',
        latex:
          `\\begin{aligned} \\Delta m &= [${Z}(${formatMassU(mp)}) + ${N}(${formatMassU(mn)}) + ${Z}(${formatMassU(me)})]\\ \\text{u} \\\\ ` +
          `&\\quad - ${formatMassU(atomicMassU)}\\ \\text{u} \\\\ &= ${massLatex(massDefect)} \\end{aligned}`
      },
      {
        labelTh: 'หาพลังงานยึดเหนี่ยว ตามสมการ (20.1b)',
        latex:
          `E = (\\Delta m)(${U_TO_MEV}\\ \\text{MeV/u}) = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ` +
          energyLatex(energyMeV, 4)
      }
    ],
    answer: { massDefect, energyMeV, latex: `E = ${energyLatex(energyMeV, 1)}` },
    notes: []
  };
}

/** Example 20.3: binding energy per nucleon with equation 20.2b and 20.3b. */
function buildPerNucleonExample(nuclideId, notes) {
  const item = getNuclide(nuclideId);
  const { Z, A, atomicMassU } = item;
  const N = neutronNumber(Z, A);
  const massDefect = massDefectFromHydrogen(Z, A, atomicMassU);
  const energyMeV = bindingEnergyMeV(massDefect);
  const energyPerNucleonMeV = bindingEnergyPerNucleon(energyMeV, A);
  const massName = `m_{\\text{${item.id}}}`;
  return {
    titleTh: `พลังงานยึดเหนี่ยวต่อนิวคลีออนของ${item.nameTh}`,
    problemTh: `จงหาพลังงานยึดเหนี่ยวต่อนิวคลีออนของ${item.nameTh} กำหนดมวลอะตอมของไฮโดรเจนและมวลของนิวตรอนให้`,
    given: [
      ...nucleusGiven(item),
      `${massName} = ${massLatex(atomicMassU)}`,
      `m_H = ${massLatex(mH)}`,
      `m_n = ${massLatex(mn)}`
    ],
    steps: [
      {
        labelTh: 'ทราบมวลอะตอมของไฮโดรเจน จึงใช้สมการ (20.2b)',
        latex: `\\Delta m = [Zm_H + (A - Z)m_n] - m_x = (${Z}m_H + ${N}m_n) - ${massName}`
      },
      {
        labelTh: 'แทนค่า',
        latex:
          `\\begin{aligned} \\Delta m &= (${Z})(${formatMassU(mH)}\\ \\text{u}) + (${N})(${formatMassU(mn)}\\ \\text{u}) \\\\ ` +
          `&\\quad - ${formatMassU(atomicMassU)}\\ \\text{u} \\\\ &= ${massLatex(massDefect)} \\end{aligned}`
      },
      {
        labelTh: 'หาพลังงานยึดเหนี่ยวต่อนิวคลีออน ตามสมการ (20.3b)',
        latex:
          `\\dfrac{E}{A} = \\dfrac{(${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u})}{${A}\\ \\text{nucleons}} = ` +
          perNucleonLatex(energyPerNucleonMeV)
      }
    ],
    answer: {
      massDefect,
      energyMeV,
      energyPerNucleonMeV,
      latex: `\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleonMeV)}`
    },
    notes
  };
}

const EXAMPLES = new Map([
  ['deuteron', buildDeuteron],
  ['carbon-12', buildCarbon],
  ['chlorine-35', () => buildEnergyExample('Cl-35')],
  ['manganese-55', () => buildEnergyExample('Mn-55')],
  ['iron-56', () => buildPerNucleonExample('Fe-56', [])],
  ['uranium-238', () => buildPerNucleonExample('U-238', [
    {
      kind: 'info',
      textTh: 'ยูเรเนียม-238 มีพลังงานยึดเหนี่ยวรวมมากกว่าเหล็ก-56 แต่มีพลังงานยึดเหนี่ยวต่อนิวคลีออนน้อยกว่า'
    }
  ])]
]);

/** @returns {string[]} The ids of the registered examples, in lesson order. */
export function listWorkedExampleIds() {
  return [...EXAMPLES.keys()];
}

/**
 * Build one worked example.
 * @param {string} id - One of `listWorkedExampleIds()`.
 * @returns {{ id: string, titleTh: string, problemTh: string, given: string[],
 *             steps: { labelTh: string, latex: string }[],
 *             answer: { latex: string }, notes: { kind: string, textTh: string }[] }}
 * @throws {RangeError} For an unknown id.
 */
export function buildWorkedExample(id) {
  const build = EXAMPLES.get(id);
  if (!build) throw new RangeError(`Unknown worked example: "${id}"`);
  return { id, ...build() };
}
