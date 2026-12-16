/**
 * @file assessment-bank.js
 * @description Question bank and question generator of Unit 20.1: the 20 practice questions (PRA01)
 * and the questions the 5-question practice exam (EXAM01) is drawn from. Application layer: no DOM,
 * Canvas, storage or KaTeX code (Architecture-Enforcement.md). Every numeric answer, every worked
 * solution and every number printed in a question is CALCULATED from `src/physics/` and the shared
 * constants. There is no table of final answers (Dynamic-Quiz-System-Rules.md, "No Static Hardcoded
 * Answers"); the textbook answers appear only in tests/assessment.test.js as test fixtures.
 *
 * Bank (20 questions, 3 categories of 7 / 8 / 5, covering PART A–D)
 * ---------------------------------------------------------
 *   Category 1 "concept"      C1–C7  multiple choice              PART B, B, B, C, D, A, D
 *   Category 2 "calculation"  N1–N8  numeric                      PART C, C, D, C, C, D, D, C
 *   Category 3 "application"  A1–A5  numeric ×3 + choice ×2       PART C, D, C, D, D
 *   Provenance (IPST Physics Book 6, chapter 20): C1–C5 follow the "check your understanding"
 *   questions of p.129 and the end-of-chapter questions 1–4, C7 the discussion question of p.127;
 *   N1 = example 20.1, N2 = example 20.2, N3 = example 20.3, N4–N7 = exercise 20.1 items 1, 2, 4
 *   and 5, N8 = end-of-chapter problem 2; A1 = the deuteron of pp.120–122, A2 = exercise 20.1 item 3,
 *   A3 = example 20.1 in joules, A4 = figure 20.4 as described in the text of p.127, A5 = two
 *   nuclides of end-of-chapter problem 1, compared by the developer.
 *
 * Two modes
 * ---------
 *   standard  the fixed values of the textbook, options in the authored order.
 *   random    the nuclide is drawn for one attempt from the student number R and an attempt
 *             seed B: for the k-th parameter with allowed values g[0..N-1],
 *                 index = (floor(u·N) + R·s_k) mod N,   u = seeded uniform(0,1) from B and the question id,
 *             s_k = 1, 2, 3, 5 for k = 0, 1, 2, 3. Multiple-choice options are shuffled with the same seed.
 *             The grids hold only nuclides with an approved atomic mass, so random
 *             mode never invents a mass or an energy. They leave out the textbook's own nuclide and
 *             any nuclide whose answer lies within the grading band of the textbook answer: the textbook
 *             answer is never accepted in random mode. The generator also rejects such a candidate as
 *             a safety net.
 *   Both are reproducible: the same (mode, R, B) always builds the same paper, so the displayed
 *   question, the answer check and the worked solution can never disagree.
 *
 * Safety constraints are checked per question (the mass defect must be positive). If a candidate
 * fails, generation retries with a new derived seed up to `maxGenerationRetries` times and then throws
 * `QuestionGenerationError`; a question is never shown half-generated and a generation failure is
 * never scored as a wrong answer.
 *
 * Numeric answers use ±1% for calculations from atomic masses and ±3% for other inputs. Multiple
 * choice questions are exact. The unit of a numeric answer is fixed by the question and printed next
 * to the answer box, so the learner types the number only. N8 asks how far the atomic mass lies below
 * A u instead of the atomic mass itself: ±3% of 59.93 u would accept the mass number 60 as an answer.
 */

import { APP_CONFIG, ASSESSMENT_SETTINGS } from '../shared/config.js';
import {
  CONSTITUENT_MASSES_U,
  HYDROGEN_MASSES_U,
  SPEED_OF_LIGHT,
  U_TO_KG,
  U_TO_MEV
} from '../shared/constants.js';
import {
  atomicMassFromBindingEnergy,
  bindingEnergyJoules,
  bindingEnergyMeV,
  bindingEnergyPerNucleon,
  constituentMass,
  hydrogenConstituentMass,
  massDefectFromBindingEnergy,
  massDefectFromBindingEnergyPerNucleon,
  massDefectFromConstituents,
  massDefectFromHydrogen,
  neutronNumber,
  nuclearMass,
  nucleonMass
} from '../physics/nuclear-binding.js';
import { GIVEN_BINDING_DATA, getNuclide } from '../physics/nuclide-data.js';
import {
  energyLatex,
  formatMassU,
  formatMeV,
  massLatex,
  nuclearSymbolLatex,
  perNucleonLatex,
  scientificLatex
} from './nuclide-format.js';
import { formatLatexSignificant, formatSignificant } from '../utils/format.js';
import { isWithinRelativeTolerance } from '../utils/numeric-answer.js';
import { createSeededRandom, hashSeed, randomIndex, seededShuffle } from '../utils/seeded-random.js';

/** The three categories of the practice bank, in display order. */
export const QUESTION_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'concept', shortTh: 'แนวคิด', titleTh: 'หมวด 1 · แนวคิดแรงนิวเคลียร์และเสถียรภาพของนิวเคลียส' }),
  Object.freeze({ id: 'calculation', shortTh: 'การคำนวณ', titleTh: 'หมวด 2 · การคำนวณส่วนพร่องมวลและพลังงานยึดเหนี่ยว' }),
  Object.freeze({ id: 'application', shortTh: 'การประยุกต์', titleTh: 'หมวด 3 · การประยุกต์และการวิเคราะห์' })
]);

/** Which lesson part a question belongs to. */
export const PART_LABELS = Object.freeze({
  A: 'PART A',
  B: 'PART B',
  C: 'PART C',
  D: 'PART D'
});

/** Thrown when no safe parameter set could be generated (never counted as a wrong answer). */
export class QuestionGenerationError extends Error {
  /**
   * @param {string} templateId
   * @param {number} retries - Regenerations that were tried after the first candidate.
   */
  constructor(templateId, retries) {
    super(`Question ${templateId} could not be generated safely after ${retries} retries`);
    this.name = 'QuestionGenerationError';
    this.templateId = templateId;
    this.retries = retries;
    this.code = 'GENERATION_FAILED';
    this.messageTh = 'ไม่สามารถสร้างโจทย์ข้อนี้ได้อย่างปลอดภัย โปรดแจ้งครูผู้สอนหรือเริ่มใหม่อีกครั้ง';
  }
}

// ---------------------------------------------------------------------------------------------
// Helpers shared by the templates (presentation and calls to the Physics Domain only)
// ---------------------------------------------------------------------------------------------

const { mp, mn, me } = CONSTITUENT_MASSES_U;
const { mH } = HYDROGEN_MASSES_U;

/** Inline-math wrapper used inside Thai sentences (rendered by KaTeX in the page). */
const math = (latex) => `\\(${latex}\\)`;

/** "คาร์บอน-12 (¹²₆C)" with the nuclear symbol as inline math. */
const namedNuclide = (item) => `${item.nameTh} ${math(nuclearSymbolLatex(item))}`;

const U_TO_MEV_LATEX = `${U_TO_MEV}\\ \\text{MeV/u}`;
const PARTICLES_LATEX = `m_p = ${massLatex(mp)},\\ m_n = ${massLatex(mn)},\\ m_e = ${massLatex(me)}`;
const HYDROGEN_LATEX = `m_H = ${massLatex(mH)},\\ m_n = ${massLatex(mn)}`;
const PARTICLES_TH =
  `กำหนดให้มวลของโปรตอน นิวตรอน และอิเล็กตรอน เท่ากับ ${mp}, ${mn} และ ${me} u ตามลำดับ`;
const HYDROGEN_TH = `กำหนดให้มวลอะตอมของไฮโดรเจนเท่ากับ ${mH} u และมวลของนิวตรอนเท่ากับ ${mn} u`;
const ENERGY_TH = `และมวล 1 u เทียบเท่ากับพลังงาน ${U_TO_MEV} MeV`;

/**
 * Mass defect, binding energy and the first solution steps of one nuclide.
 * @param {string} id
 * @param {'20.2a'|'20.2b'} [equationId='20.2a']
 */
function analyseNuclide(id, equationId = '20.2a') {
  const item = getNuclide(id);
  const { Z, A, atomicMassU } = item;
  const N = neutronNumber(Z, A);
  const isA = equationId === '20.2a';
  const total = isA ? constituentMass(Z, A) : hydrogenConstituentMass(Z, A);
  const massDefect = isA
    ? massDefectFromConstituents(Z, A, atomicMassU)
    : massDefectFromHydrogen(Z, A, atomicMassU);
  const energy = bindingEnergyMeV(massDefect);

  const given = [
    `${nuclearSymbolLatex(item)}:\\ Z = ${Z},\\ N = ${N},\\ A = ${A}`,
    `m_{\\text{atom}} = ${massLatex(atomicMassU)}`,
    isA ? PARTICLES_LATEX : HYDROGEN_LATEX
  ];
  const sum = isA
    ? `${Z}(${formatMassU(mp)}) + ${N}(${formatMassU(mn)}) + ${Z}(${formatMassU(me)})`
    : `${Z}(${formatMassU(mH)}) + ${N}(${formatMassU(mn)})`;
  const steps = [
    {
      labelTh: `มวลรวมขององค์ประกอบ ตามสมการ (${equationId})`,
      latex: `${isA ? `${Z}m_p + ${N}m_n + ${Z}m_e` : `${Z}m_H + ${N}m_n`} = ${sum} = ${massLatex(total)}`
    },
    {
      labelTh: 'ส่วนพร่องมวล = มวลรวมขององค์ประกอบ − มวลอะตอม',
      latex: `\\Delta m = ${formatMassU(total)} - ${formatMassU(atomicMassU)} = ${massLatex(massDefect)}`
    }
  ];
  return { item, N, massDefect, energy, energyPerNucleon: bindingEnergyPerNucleon(energy, A), given, steps };
}

const energyStep = (massDefect, energy) => ({
  labelTh: 'พลังงานยึดเหนี่ยว ตามสมการ (20.1b)',
  latex: `E = (\\Delta m)(${U_TO_MEV_LATEX}) = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV_LATEX}) = ${energyLatex(energy)}`
});

const perNucleonStep = (energy, A, energyPerNucleon) => ({
  labelTh: 'พลังงานยึดเหนี่ยวต่อนิวคลีออน ตามสมการ (20.3b)',
  latex: `\\dfrac{E}{A} = \\dfrac{${energyLatex(energy)}}{${A}\\ \\text{nucleons}} = ${perNucleonLatex(energyPerNucleon)}`
});

const isBound = (id) => analyseNuclide(id).massDefect > 0;

/** A value as the question prints it: the learner starts from the printed (rounded) number. */
const asPrinted = (value) => Number(formatMeV(value));

// ---------------------------------------------------------------------------------------------
// Template definitions
// ---------------------------------------------------------------------------------------------

/**
 * Multiple-choice template. `options` are listed in the standard order; their ids stay with the
 * option content when random mode shuffles the display order.
 */
function choiceTemplate(def) {
  return Object.freeze({ type: 'choice', kind: 'concept', ...def });
}

/** Numeric template. `grid` lists the allowed values of each random parameter. */
function numericTemplate(def) {
  return Object.freeze({ type: 'numeric', kind: 'calculation', tolerance: APP_CONFIG.numericAnswerTolerance, ...def });
}

const STANDARD_DATA_NOTE = Object.freeze({ kind: 'info', textTh: 'ค่านี้ใช้ข้อมูลมาตรฐาน (NIST/CODATA) จึงต่างจากหนังสือเรียนเล็กน้อย' });
const BOOK = 'หนังสือเรียน สสวท. ฟิสิกส์ เล่ม 6';

/** Provenance of a numeric question: its source, and the fact that random mode changes the nuclide. */
const provenance = (sourceTh) => ({ mode }) => (mode === 'standard'
  ? `${BOOK} · ${sourceTh}`
  : `ดัดแปลงจาก${BOOK} · ${sourceTh} โดยเปลี่ยนนิวเคลียส (มวลอะตอมจาก NIST)`);

/** "Find the binding energy in MeV" with equation 20.2a (N1, N2, N4). */
function bindingEnergyTemplate({ id, standardNuclide, pool, sourceTh, decimals, standardDataChanged = false }) {
  return numericTemplate({
    id, category: 'calculation', part: 'C',
    tolerance: APP_CONFIG.atomicMassAnswerTolerance,
    standard: Object.freeze({ nuclide: standardNuclide }),
    grid: Object.freeze({ nuclide: pool }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: provenance(sourceTh),
    unitLabel: 'MeV',
    build: ({ nuclide }) => {
      const { item, massDefect, energy, given, steps } = analyseNuclide(nuclide);
      return {
        stemTh:
          `จงหาพลังงานยึดเหนี่ยวของนิวเคลียสของ${namedNuclide(item)} ซึ่งมีมวลอะตอม ${formatMassU(item.atomicMassU)} u ` +
          `ในหน่วย MeV (${PARTICLES_TH} ${ENERGY_TH})`,
        expected: energy,
        expectedText: `${formatMeV(energy, decimals)} MeV`,
        solution: {
          given,
          steps: [...steps, energyStep(massDefect, energy)],
          answerLatex: `E = ${energyLatex(energy, decimals)}`,
          notes: standardDataChanged && nuclide === standardNuclide ? [STANDARD_DATA_NOTE] : []
        }
      };
    }
  });
}

/** "Find the binding energy per nucleon" with either equation (N3, N7). */
function perNucleonTemplate({ id, standardNuclide, pool, sourceTh, equationId, stemOf, decimals, standardDataChanged = false }) {
  return numericTemplate({
    id, category: 'calculation', part: 'D',
    tolerance: APP_CONFIG.atomicMassAnswerTolerance,
    standard: Object.freeze({ nuclide: standardNuclide }),
    grid: Object.freeze({ nuclide: pool }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: provenance(sourceTh),
    unitLabel: 'MeV/nucleon',
    build: ({ nuclide }) => {
      const { item, massDefect, energy, energyPerNucleon, given, steps } = analyseNuclide(nuclide, equationId);
      return {
        stemTh: `${stemOf(item)} (${equationId === '20.2a' ? PARTICLES_TH : HYDROGEN_TH} ${ENERGY_TH})`,
        expected: energyPerNucleon,
        expectedText: `${formatMeV(energyPerNucleon, decimals)} MeV/nucleon`,
        solution: {
          given,
          steps: [...steps, energyStep(massDefect, energy), perNucleonStep(energy, item.A, energyPerNucleon)],
          answerLatex: `\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleon, decimals)}`,
          notes: standardDataChanged && nuclide === standardNuclide ? [STANDARD_DATA_NOTE] : []
        }
      };
    }
  });
}

/** The two nuclides of exercise 20.1 item 3 (A2), calculated once. */
const URANIUM = analyseNuclide('U-238');
const CALCIUM = analyseNuclide('Ca-40');

const TEMPLATES = Object.freeze([
  // ============================== Category 1 — concept ==============================
  choiceTemplate({
    id: 'C1', category: 'concept', part: 'B',
    provenanceTh: `PART B · ${BOOK} หน้า 115 และคำถามท้ายบทที่ 20 ข้อ 1`,
    stemTh: 'ข้อใดกล่าวถึงแรงนิวเคลียร์ได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'เป็นแรงดึงดูดที่เกิดระหว่างโปรตอนกับโปรตอนเท่านั้น' },
      { id: 'b', textTh: 'เป็นแรงดึงดูดที่เกิดระหว่างนิวคลีออนที่อยู่ใกล้กันมาก ทั้งโปรตอนกับโปรตอน นิวตรอนกับนิวตรอน และโปรตอนกับนิวตรอน' },
      { id: 'c', textTh: 'เป็นแรงที่มีขนาดมากขึ้นเมื่อนิวคลีออนมีประจุไฟฟ้ามากขึ้น' },
      { id: 'd', textTh: 'เป็นแรงที่นิวเคลียสดึงดูดอิเล็กตรอนให้อยู่รอบนิวเคลียส' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'แรงนิวเคลียร์เป็นแรงดึงดูดระหว่างนิวคลีออนทุกคู่ ไม่ขึ้นกับประจุและมวลของนิวคลีออน และเกิดในระยะใกล้มาก คือเฉพาะระหว่างนิวคลีออนที่อยู่ติดกัน ' +
      'แรงนี้ไม่มีผลต่ออิเล็กตรอน ซึ่งอยู่รอบนิวเคลียสได้ด้วยแรงไฟฟ้า'
  }),
  choiceTemplate({
    id: 'C2', category: 'concept', part: 'B',
    provenanceTh: `PART B · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.1 ข้อ 2 หน้า 129`,
    stemTh: 'เพราะเหตุใดนิวเคลียสที่เสถียรและมีเลขอะตอมระหว่าง 20 ถึง 83 จึงมีจำนวนนิวตรอนมากกว่าจำนวนโปรตอน',
    options: [
      { id: 'a', textTh: 'นิวตรอนมีประจุลบ จึงหักล้างประจุบวกของโปรตอน' },
      { id: 'b', textTh: 'นิวตรอนที่เพิ่มขึ้นทำให้แรงผลักทางไฟฟ้าระหว่างโปรตอนหายไป' },
      { id: 'c', textTh: 'จำนวนนิวตรอนที่มากกว่าในปริมาณที่เหมาะสม ทำให้มีแรงนิวเคลียร์มากพอที่จะชดเชยแรงผลักทางไฟฟ้าระหว่างโปรตอน' },
      { id: 'd', textTh: 'นิวเคลียสยิ่งมีนิวตรอนมาก ยิ่งเสถียรเสมอ โดยไม่มีขีดจำกัด' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'เมื่อจำนวนโปรตอนมากขึ้น แรงผลักทางไฟฟ้ารวมก็มากขึ้น นิวตรอนไม่มีประจุจึงไม่เพิ่มแรงผลัก แต่เพิ่มแรงนิวเคลียร์ได้ ' +
      'จำนวนนิวตรอนที่มากกว่าโปรตอนในปริมาณที่เหมาะสมจึงทำให้นิวเคลียสเสถียร แต่ถ้ามากเกินไป นิวเคลียสก็ไม่มีเสถียรภาพ'
  }),
  choiceTemplate({
    id: 'C3', category: 'concept', part: 'B',
    provenanceTh: `PART B · ข้อสรุปจากกราฟ N–Z ${BOOK} หน้า 118–119 · เชื่อมกับ SIM02`,
    stemTh: 'เพราะเหตุใดจึงไม่พบนิวเคลียสที่มีเสถียรภาพเมื่อเลขอะตอมมากกว่า 83',
    options: [
      { id: 'a', textTh: 'แรงผลักทางไฟฟ้าระหว่างโปรตอนมีมากจนแรงนิวเคลียร์ไม่สามารถชดเชยได้ แม้จะมีจำนวนนิวตรอนเพิ่มขึ้น' },
      { id: 'b', textTh: 'นิวเคลียสเหล่านี้ไม่มีนิวตรอน จึงไม่มีแรงนิวเคลียร์' },
      { id: 'c', textTh: 'แรงนิวเคลียร์ระหว่างนิวคลีออนเปลี่ยนเป็นแรงผลัก' },
      { id: 'd', textTh: 'นิวเคลียสเหล่านี้มีพลังงานยึดเหนี่ยวรวมน้อยกว่านิวเคลียสอื่นทุกชนิด' }
    ],
    correctOptionId: 'a',
    explanationTh:
      'แรงนิวเคลียร์เกิดเฉพาะระหว่างนิวคลีออนที่อยู่ติดกัน แต่แรงผลักทางไฟฟ้าเกิดระหว่างโปรตอนทุกคู่ เมื่อโปรตอนมากกว่า 83 ' +
      'แรงนิวเคลียร์จึงชดเชยแรงผลักทางไฟฟ้าไม่ได้ ส่วนพลังงานยึดเหนี่ยวรวมของนิวเคลียสใหญ่มีค่ามาก แต่ไม่ได้บอกว่านิวเคลียสนั้นเสถียร'
  }),
  choiceTemplate({
    id: 'C4', category: 'concept', part: 'C',
    provenanceTh: `PART C · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.1 ข้อ 3 หน้า 129 และคำถามท้ายบทที่ 20 ข้อ 3`,
    stemTh: 'ข้อใดกล่าวถึงส่วนพร่องมวลของนิวเคลียสได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'คือมวลของอิเล็กตรอนที่หลุดออกจากอะตอม' },
      { id: 'b', textTh: 'คือผลต่างระหว่างมวลของโปรตอนกับมวลของนิวตรอนในนิวเคลียส' },
      { id: 'c', textTh: 'คือมวลของนิวคลีออนที่หายไปเมื่อนิวเคลียสแตกออก โดยไม่เกี่ยวกับพลังงาน' },
      { id: 'd', textTh: 'คือผลต่างระหว่างมวลรวมของนิวคลีออนทั้งหมดกับมวลของนิวเคลียส ซึ่งเทียบเท่ากับพลังงานยึดเหนี่ยว' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'เมื่อนิวคลีออนรวมตัวเป็นนิวเคลียส จะปล่อยพลังงานออกมาเท่ากับพลังงานที่ต้องให้เพื่อแยกนิวคลีออนออกจากกัน ' +
      `ส่วนของมวลที่แตกต่างกันนี้คือส่วนพร่องมวล สัมพันธ์กับพลังงานยึดเหนี่ยวตามสมการ ${math('E = (\\Delta m)c^2')}`
  }),
  choiceTemplate({
    id: 'C5', category: 'concept', part: 'D',
    provenanceTh: `PART D · ${BOOK} คำถามท้ายบทที่ 20 ข้อ 4`,
    stemTh: 'นิวเคลียสที่มีพลังงานยึดเหนี่ยวรวมมากกว่า มีเสถียรภาพมากกว่านิวเคลียสที่มีพลังงานยึดเหนี่ยวรวมน้อยกว่าเสมอหรือไม่',
    options: [
      { id: 'a', textTh: 'เสมอ เพราะพลังงานยึดเหนี่ยวรวมบอกเสถียรภาพโดยตรง' },
      { id: 'b', textTh: 'ไม่เสมอ เพราะพลังงานยึดเหนี่ยวรวมเพิ่มตามจำนวนนิวคลีออน การเปรียบเทียบต้องพิจารณาพลังงานยึดเหนี่ยวต่อนิวคลีออน' },
      { id: 'c', textTh: 'ไม่เสมอ เพราะนิวเคลียสที่มีพลังงานยึดเหนี่ยวรวมน้อยกว่าจะเสถียรกว่าเสมอ' },
      { id: 'd', textTh: 'เสมอ เพราะพลังงานยึดเหนี่ยวรวมไม่ขึ้นกับจำนวนนิวคลีออน' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'ยิ่งนิวเคลียสมีนิวคลีออนมาก พลังงานยึดเหนี่ยวรวมยิ่งมาก จึงใช้เปรียบเทียบเสถียรภาพโดยตรงไม่ได้ ต้องพิจารณาพลังงานยึดเหนี่ยวต่อนิวคลีออน ' +
      'ทั้งนี้ นิวเคลียสที่มีพลังงานยึดเหนี่ยวต่อนิวคลีออนมากอาจเสถียรหรือไม่เสถียรก็ได้ ขึ้นอยู่กับปัจจัยอื่นด้วย'
  }),
  choiceTemplate({
    id: 'C6', category: 'concept', part: 'A',
    provenanceTh: `PART A · สัญลักษณ์นิวเคลียร์ ${BOOK} หน้า 116–117 · ข้อความโจทย์เรียบเรียงโดยผู้พัฒนา`,
    stemTh: `นิวเคลียส ${math(nuclearSymbolLatex(getNuclide('Al-27')))} มีจำนวนโปรตอนและนิวตรอนเท่าใด`,
    options: [
      { id: 'a', textTh: 'โปรตอน 13 โปรตอน นิวตรอน 14 นิวตรอน' },
      { id: 'b', textTh: 'โปรตอน 14 โปรตอน นิวตรอน 13 นิวตรอน' },
      { id: 'c', textTh: 'โปรตอน 13 โปรตอน นิวตรอน 27 นิวตรอน' },
      { id: 'd', textTh: 'โปรตอน 27 โปรตอน นิวตรอน 13 นิวตรอน' }
    ],
    correctOptionId: 'a',
    explanationTh:
      `ในสัญลักษณ์ ${math('{}^{A}_{Z}\\text{X}')} ตัวเลขบนคือเลขมวล A (จำนวนนิวคลีออน) ตัวเลขล่างคือเลขอะตอม Z (จำนวนโปรตอน) ` +
      `จึงมีโปรตอน 13 โปรตอน และมีนิวตรอน ${math('N = A - Z = 27 - 13 = 14')} นิวตรอน`
  }),
  choiceTemplate({
    id: 'C7', category: 'concept', part: 'D',
    provenanceTh: `PART D · ชวนคิด ${BOOK} หน้า 127`,
    stemTh:
      `พลังงานยึดเหนี่ยวต่อนิวคลีออนของเหล็ก ${math('{}^{56}_{26}\\text{Fe}')} มากกว่าของโซเดียม ${math('{}^{23}_{11}\\text{Na}')} ` +
      'ข้อใดถูกต้องเกี่ยวกับการทำให้นิวคลีออนแยกออกจากนิวเคลียส',
    options: [
      { id: 'a', textTh: 'นิวคลีออนของโซเดียมแยกออกจากกันยากกว่า เพราะมีจำนวนนิวคลีออนน้อยกว่า' },
      { id: 'b', textTh: 'ยากง่ายเท่ากัน เพราะแรงนิวเคลียร์ไม่ขึ้นกับประจุ' },
      { id: 'c', textTh: 'นิวคลีออนของเหล็กแยกออกจากกันง่ายกว่า เพราะมีโปรตอนผลักกันมากกว่า' },
      { id: 'd', textTh: 'นิวคลีออนของเหล็กแยกออกจากกันยากกว่า เพราะต้องใช้พลังงานเฉลี่ยต่อนิวคลีออนมากกว่า' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'พลังงานยึดเหนี่ยวต่อนิวคลีออนคือพลังงานเฉลี่ยที่ต้องใช้ทำให้นิวคลีออนแต่ละอนุภาคแยกออกจากกัน ' +
      'นิวเคลียสของเหล็กมีค่านี้มากกว่า การทำให้นิวคลีออนของเหล็กแยกออกจากกันจึงยากกว่าของโซเดียม'
  }),

  // ============================== Category 2 — calculation ==============================
  bindingEnergyTemplate({
    id: 'N1', standardNuclide: 'C-12', pool: ['Li-7', 'C-13', 'O-16', 'O-17', 'Al-27'],
    sourceTh: 'ตัวอย่าง 20.1 หน้า 123', decimals: 2
  }),
  bindingEnergyTemplate({
    id: 'N2', standardNuclide: 'Cl-35', pool: ['Ca-40', 'Mn-55', 'Kr-84', 'Cd-110', 'Ba-138'],
    sourceTh: 'ตัวอย่าง 20.2 ก หน้า 125', decimals: 1
  }),
  perNucleonTemplate({
    id: 'N3', standardNuclide: 'Fe-56', pool: ['O-16', 'Al-27', 'Ba-138', 'W-182', 'Au-197', 'Pb-208', 'Bi-209'],
    sourceTh: 'ตัวอย่าง 20.3 ก หน้า 128', equationId: '20.2b', decimals: 2, standardDataChanged: true,
    stemOf: (item) =>
      `จงหาพลังงานยึดเหนี่ยวต่อนิวคลีออนของ${namedNuclide(item)} ซึ่งมีมวลอะตอม ${formatMassU(item.atomicMassU)} u ในหน่วย MeV/nucleon`
  }),
  bindingEnergyTemplate({
    id: 'N4', standardNuclide: 'U-238', pool: ['Cd-114', 'W-182', 'Au-197', 'Pb-208', 'Bi-209'],
    sourceTh: 'แบบฝึกหัด 20.1 ข้อ 1 ข หน้า 130', decimals: 3, standardDataChanged: true
  }),
  numericTemplate({
    id: 'N5', category: 'calculation', part: 'C',
    tolerance: APP_CONFIG.atomicMassAnswerTolerance,
    standard: Object.freeze({ nuclide: 'Ca-40' }),
    // K-39 is left out: its mass defect is close to that of Ca-40.
    grid: Object.freeze({ nuclide: ['Al-27', 'Cl-35', 'Mn-55', 'Fe-56', 'Kr-84'] }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: provenance('แบบฝึกหัด 20.1 ข้อ 2 ก หน้า 130'),
    unitLabel: 'u',
    build: ({ nuclide }) => {
      const { item, massDefect, given, steps } = analyseNuclide(nuclide);
      return {
        stemTh:
          `จงหาส่วนพร่องมวลของ${namedNuclide(item)} ซึ่งมีมวลอะตอม ${formatMassU(item.atomicMassU)} u ในหน่วย u (${PARTICLES_TH})`,
        expected: massDefect,
        expectedText: `${formatMassU(massDefect)} u`,
        solution: {
          given,
          steps,
          answerLatex: `\\Delta m = ${massLatex(massDefect)} = ${scientificLatex(massDefect * U_TO_KG, 3, '\\text{kg}')}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N6', category: 'calculation', part: 'D',
    standard: Object.freeze({ nuclide: 'He-4' }),
    grid: Object.freeze({ nuclide: ['Fe-56', 'Kr-84', 'Cd-110', 'Cd-114'] }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `${BOOK} · แบบฝึกหัด 20.1 ข้อ 4 หน้า 130`
      : `ดัดแปลงจาก${BOOK} · แบบฝึกหัด 20.1 ข้อ 4 หน้า 130 โดยเปลี่ยนนิวเคลียส (ค่าที่กำหนดคำนวณจากมวลอะตอมของ NIST)`),
    unitLabel: 'u',
    build: ({ nuclide }) => {
      const { item, energyPerNucleon: computed } = analyseNuclide(nuclide);
      const energyPerNucleon = asPrinted(computed);
      const massDefect = massDefectFromBindingEnergyPerNucleon(energyPerNucleon, item.A);
      const energy = energyPerNucleon * item.A;
      return {
        stemTh:
          `พลังงานยึดเหนี่ยวต่อนิวคลีออนของนิวเคลียสของ${namedNuclide(item)} เท่ากับ ${formatMeV(energyPerNucleon)} MeV/nucleon ` +
          `จงหาส่วนพร่องมวลของนิวเคลียสนี้ในหน่วย u (กำหนดให้มวล 1 u เทียบเท่ากับพลังงาน ${U_TO_MEV} MeV)`,
        expected: massDefect,
        decimals: 3,
        solution: {
          given: [`\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleon)}`, `A = ${item.A}`],
          steps: [
            {
              labelTh: 'พลังงานยึดเหนี่ยวของทั้งนิวเคลียส',
              latex: `E = (${item.A}\\ \\text{nucleons})(${perNucleonLatex(energyPerNucleon)}) = ${energyLatex(energy)}`
            },
            {
              labelTh: 'จัดสมการ (20.1b) เพื่อหาส่วนพร่องมวล',
              latex: `\\Delta m = \\dfrac{E}{${U_TO_MEV_LATEX}} = \\dfrac{${energyLatex(energy)}}{${U_TO_MEV_LATEX}} = ${massLatex(massDefect)}`
            }
          ],
          answerLatex: `\\Delta m \\approx ${formatLatexSignificant(massDefect, 3)}\\ \\text{u}`,
          notes: nuclide === 'He-4' ? [STANDARD_DATA_NOTE] : []
        }
      };
    }
  }),
  perNucleonTemplate({
    id: 'N7', standardNuclide: 'Li-7', pool: ['H-2', 'C-12', 'C-13', 'O-17'],
    sourceTh: 'แบบฝึกหัด 20.1 ข้อ 5 หน้า 130', equationId: '20.2a', decimals: 2, standardDataChanged: true,
    stemOf: (item) =>
      `โปรตอนแต่ละอนุภาคในนิวเคลียสของ${namedNuclide(item)} ถูกยึดเหนี่ยวไว้ด้วยพลังงานเฉลี่ยเท่าใด ในหน่วย MeV/nucleon ` +
      `กำหนดให้มวลอะตอมเท่ากับ ${formatMassU(item.atomicMassU)} u`
  }),
  numericTemplate({
    id: 'N8', category: 'calculation', part: 'C',
    standard: Object.freeze({ nuclide: 'Ni-60' }),
    grid: Object.freeze({ nuclide: ['Cl-35', 'K-39', 'Ca-40', 'Mn-55', 'Kr-84'] }),
    check: ({ nuclide }) => nuclide in GIVEN_BINDING_DATA || isBound(nuclide),
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `${BOOK} · ปัญหาท้ายบทที่ 20 ข้อ 2 หน้า 213 (ผู้พัฒนาปรับคำถามสุดท้ายให้ตรวจคำตอบได้)`
      : `ดัดแปลงจาก${BOOK} · ปัญหาท้ายบทที่ 20 ข้อ 2 หน้า 213 โดยเปลี่ยนนิวเคลียส (ค่าที่กำหนดคำนวณจากมวลอะตอมจาก NIST)`),
    unitLabel: 'u',
    build: ({ nuclide }) => {
      const given = GIVEN_BINDING_DATA[nuclide];
      const item = given ?? getNuclide(nuclide);
      const energy = given ? given.energyMeV : asPrinted(analyseNuclide(nuclide).energy);
      const { Z, A } = item;
      const N = neutronNumber(Z, A);
      const massDefect = massDefectFromBindingEnergy(energy);
      const total = constituentMass(Z, A);
      const atomicMass = atomicMassFromBindingEnergy(Z, A, energy);
      const below = A - atomicMass;
      return {
        stemTh:
          `นิวเคลียสของ${namedNuclide(item)} มีพลังงานยึดเหนี่ยว ${formatMeV(energy)} MeV จงหามวลอะตอมของ${item.nameTh} ` +
          `แล้วตอบว่ามวลอะตอมที่ได้น้อยกว่า ${A} u อยู่กี่ u (${PARTICLES_TH} ${ENERGY_TH})`,
        expected: below,
        expectedText: `${formatMassU(below)} u (มวลอะตอม ${formatMassU(atomicMass)} u)`,
        solution: {
          given: [`Z = ${Z},\\ N = ${N},\\ A = ${A}`, `E = ${energyLatex(energy)}`, PARTICLES_LATEX],
          steps: [
            {
              labelTh: 'หาส่วนพร่องมวลจากพลังงานยึดเหนี่ยว',
              latex: `\\Delta m = \\dfrac{E}{${U_TO_MEV_LATEX}} = \\dfrac{${energyLatex(energy)}}{${U_TO_MEV_LATEX}} = ${massLatex(massDefect)}`
            },
            {
              labelTh: 'มวลรวมขององค์ประกอบของอะตอม',
              latex: `${Z}m_p + ${N}m_n + ${Z}m_e = ${massLatex(total)}`
            },
            {
              labelTh: 'จัดสมการ (20.2a) เพื่อหามวลอะตอม',
              latex: `m_{\\text{atom}} = ${formatMassU(total)} - ${formatMassU(massDefect)} = ${massLatex(atomicMass)}`
            },
            {
              labelTh: `เปรียบเทียบกับ ${A} u`,
              latex: `${A}\\ \\text{u} - ${massLatex(atomicMass)} = ${massLatex(below)}`
            }
          ],
          answerLatex: `m_{\\text{atom}} = ${massLatex(atomicMass)}\\quad\\Rightarrow\\quad ${massLatex(below)}`,
          notes: [
            ...(nuclide === 'Ni-60' ? [STANDARD_DATA_NOTE] : []),
            {
              kind: 'info',
              textTh: `ต้องคิดเลขอย่างน้อย 5 ตำแหน่งทศนิยม เพราะมวลอะตอมต่างจาก ${A} u เพียงเล็กน้อย`
            }
          ]
        }
      };
    }
  }),

  // ============================== Category 3 — application ==============================
  numericTemplate({
    id: 'A1', category: 'application', part: 'C',
    standard: Object.freeze({ nuclide: 'H-2' }),
    grid: Object.freeze({ nuclide: ['Li-7', 'C-12', 'O-16', 'Al-27', 'Fe-56'] }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: provenance('กรณีดิวเทอรอน หน้า 120–122 (ข้อความโจทย์เรียบเรียงโดยผู้พัฒนา)'),
    unitLabel: 'MeV',
    build: ({ nuclide }) => {
      const { item, N, massDefect, energy } = analyseNuclide(nuclide);
      const { Z, A, atomicMassU } = item;
      const nucleus = nuclearMass(Z, atomicMassU);
      const nucleons = nucleonMass(Z, A);
      const isDeuteron = nuclide === 'H-2';
      return {
        stemTh:
          `${isDeuteron ? 'ดิวเทอรอน' : 'นิวเคลียสของ'}${isDeuteron ? ` ${math(nuclearSymbolLatex(item))}` : namedNuclide(item)} ` +
          `มีมวลของนิวเคลียส ${formatMassU(nucleus)} u (ไม่รวมมวลของอิเล็กตรอน) ต้องใช้พลังงานอย่างน้อยกี่ MeV ` +
          'จึงจะทำให้นิวคลีออนทั้งหมดแยกออกจากกันได้พอดี ' +
          `(กำหนดให้มวลของโปรตอนเท่ากับ ${mp} u มวลของนิวตรอนเท่ากับ ${mn} u ${ENERGY_TH})`,
        expected: energy,
        expectedText: `${formatMeV(energy)} MeV`,
        solution: {
          given: [
            `Z = ${Z},\\ N = ${N}`,
            `m_{\\text{nucleus}} = ${massLatex(nucleus)}`,
            `m_p = ${massLatex(mp)},\\ m_n = ${massLatex(mn)}`
          ],
          steps: [
            {
              labelTh: 'มวลรวมของนิวคลีออน (โจทย์ให้มวลของนิวเคลียส จึงไม่ต้องรวมอิเล็กตรอน)',
              latex: `${Z}(${formatMassU(mp)}) + ${N}(${formatMassU(mn)}) = ${massLatex(nucleons)}`
            },
            {
              labelTh: 'ส่วนพร่องมวล',
              latex: `\\Delta m = ${formatMassU(nucleons)} - ${formatMassU(nucleus)} = ${massLatex(massDefect)}`
            },
            energyStep(massDefect, energy)
          ],
          answerLatex: `E = ${energyLatex(energy)}`,
          notes: isDeuteron
            ? [{ kind: 'info', textTh: 'ดิวเทอรอนแยกออกเป็นโปรตอนและนิวตรอนได้เมื่อได้รับรังสีแกมมาที่มีพลังงานอย่างน้อยเท่ากับค่านี้' }]
            : []
        }
      };
    }
  }),
  choiceTemplate({
    id: 'A2', category: 'application', part: 'D',
    provenanceTh: `PART D · ${BOOK} แบบฝึกหัด 20.1 ข้อ 3 หน้า 130`,
    stemTh:
      `ยูเรเนียม-238 มีพลังงานยึดเหนี่ยว ${formatMeV(URANIUM.energy)} MeV ส่วนแคลเซียม-40 มีพลังงานยึดเหนี่ยว ${formatMeV(CALCIUM.energy)} MeV ` +
      'ข้อใดตีความพลังงานยึดเหนี่ยวต่อนิวคลีออนของทั้งสองนิวเคลียสได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'ยูเรเนียม-238 เพราะมีพลังงานยึดเหนี่ยวรวมมากกว่า' },
      { id: 'b', textTh: 'ยูเรเนียม-238 เพราะมีจำนวนนิวตรอนมากกว่า' },
      { id: 'c', textTh: 'นิวคลีออนในแคลเซียม-40 ถูกยึดไว้แน่นกว่าโดยเฉลี่ย แต่ E/A เพียงค่าเดียวใช้ตัดสินการสลายไม่ได้' },
      { id: 'd', textTh: 'แคลเซียม-40 ต้องเสถียรเสมอ เพราะมีพลังงานยึดเหนี่ยวรวมน้อยกว่า' }
    ],
    correctOptionId: 'c',
    explanationTh:
      `แคลเซียม-40 มี E/A = ${formatMeV(CALCIUM.energy)}/40 = ${formatMeV(CALCIUM.energyPerNucleon)} MeV/nucleon ` +
      `มากกว่ายูเรเนียม-238 ซึ่งมี E/A = ${formatMeV(URANIUM.energy)}/238 = ${formatMeV(URANIUM.energyPerNucleon)} MeV/nucleon ` +
      'E/A บอกว่านิวคลีออนแต่ละตัวถูกยึดไว้แน่นเพียงใดโดยเฉลี่ย ยูเรเนียม-238 สามารถเปลี่ยนไปเป็นนิวเคลียสที่ยึดเหนี่ยวแน่นกว่าได้ แต่ E/A ไม่ใช่เกณฑ์ตัดสินเสถียรภาพโดยตรง นิวเคลียสจะสลายได้เมื่อมวลรวมหลังการเปลี่ยนแปลงน้อยกว่ามวลก่อนเปลี่ยนแปลง จึงมีบางนิวเคลียสที่มี E/A สูงกว่านิวเคลียสเสถียรแต่ยังสลายได้ (ดูตัวอย่างในหัวข้อ 20.2)',
    explanationSourceTh: 'แหล่งอ้างอิง · NIST Atomic Weights and Isotopic Compositions · คำนวณด้วย 1 u = ' + U_TO_MEV + ' MeV'
  }),
  numericTemplate({
    id: 'A3', category: 'application', part: 'C',
    standard: Object.freeze({ nuclide: 'C-12' }),
    grid: Object.freeze({ nuclide: ['Li-7', 'O-16', 'Al-27', 'Cl-35', 'Mn-55'] }),
    check: ({ nuclide }) => isBound(nuclide),
    provenanceTh: provenance('ตัวอย่าง 20.1 หน้า 123–124 (คำตอบในหน่วยจูล)'),
    unitLabel: 'J',
    build: ({ nuclide }) => {
      const { item, massDefect } = analyseNuclide(nuclide);
      const massKg = massDefect * U_TO_KG;
      const energy = bindingEnergyJoules(massDefect);
      const massKgLatex = `${formatLatexSignificant(massKg, 4)}\\ \\text{kg}`;
      const speedLatex = `${formatLatexSignificant(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`;
      return {
        stemTh:
          `นิวเคลียสของ${namedNuclide(item)} มีส่วนพร่องมวล ${formatMassU(massDefect)} u จงหาพลังงานยึดเหนี่ยวในหน่วยจูล ` +
          `(กำหนดให้ ${math(`1\\ \\text{u} = ${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}`)} และ ${math(`c = ${speedLatex}`)})`,
        expected: energy,
        decimals: 3,
        solution: {
          given: [
            `\\Delta m = ${massLatex(massDefect)}`,
            `1\\ \\text{u} = ${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}`,
            `c = ${speedLatex}`
          ],
          steps: [
            { labelTh: 'เปลี่ยนหน่วยส่วนพร่องมวลเป็นกิโลกรัม', latex: `\\Delta m = (${formatMassU(massDefect)})(${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}) = ${massKgLatex}` },
            { labelTh: 'พลังงานยึดเหนี่ยว ตามสมการ (20.1a)', latex: `E = (\\Delta m)c^2 = (${massKgLatex})(${speedLatex})^2` },
            { labelTh: 'ตรวจสอบหน่วย', latex: '\\text{kg}\\cdot(\\text{m/s})^2 = \\text{J}' }
          ],
          answerLatex: `E \\approx ${scientificLatex(energy, 3, '\\text{J}')}`,
          notes: []
        }
      };
    }
  }),
  choiceTemplate({
    id: 'A4', category: 'application', part: 'D',
    provenanceTh: `PART D · ${BOOK} หน้า 127 · เชื่อมกับ INFO01`,
    stemTh: 'นิวเคลียสที่มีเลขมวลอยู่ในช่วงใดมีพลังงานยึดเหนี่ยวต่อนิวคลีออนมากกว่านิวเคลียสในช่วงอื่น',
    options: [
      { id: 'a', textTh: 'ประมาณ 1–20' },
      { id: 'b', textTh: 'ประมาณ 55–70' },
      { id: 'c', textTh: 'ประมาณ 110–140' },
      { id: 'd', textTh: 'ประมาณ 200–238' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'นิวเคลียสที่มีเลขมวลประมาณ 55–70 มีพลังงานยึดเหนี่ยวต่อนิวคลีออนมากกว่าช่วงอื่น โดยนิกเกิล-62 มีค่ามากที่สุด ' +
      'ส่วนนิวเคลียสใหญ่อย่างยูเรเนียม-238 มีพลังงานยึดเหนี่ยวรวมมากกว่า แต่ค่าต่อนิวคลีออนน้อยกว่า'
  }),
  numericTemplate({
    id: 'A5', category: 'application', part: 'D',
    tolerance: APP_CONFIG.atomicMassAnswerTolerance,
    standard: Object.freeze({ heavy: 'Cd-114', light: 'K-39' }),
    grid: Object.freeze({ heavy: ['Kr-84', 'Cd-110', 'Ba-138', 'W-182'], light: ['Al-27', 'Cl-35', 'Ca-40'] }),
    check: ({ heavy, light }) => isBound(heavy) && isBound(light),
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `มวลอะตอมจาก${BOOK} · ปัญหาท้ายบทที่ 20 ข้อ 1 หน้า 213 (ผู้พัฒนาเรียบเรียงเป็นโจทย์เปรียบเทียบ)`
      : `มวลอะตอมจาก${BOOK} · โจทย์เปรียบเทียบที่ผู้พัฒนาดัดแปลงจากปัญหาท้ายบทที่ 20 ข้อ 1 หน้า 213 โดยเปลี่ยนนิวเคลียส`),
    unitLabel: 'เท่า',
    build: ({ heavy, light }) => {
      const big = analyseNuclide(heavy);
      const small = analyseNuclide(light);
      const ratio = big.energy / small.energy;
      const massOf = ({ item }) => `${namedNuclide(item)} ซึ่งมีมวลอะตอม ${formatMassU(item.atomicMassU)} u`;
      const resultOf = ({ item, massDefect, energy }) => ({
        labelTh: `ส่วนพร่องมวลและพลังงานยึดเหนี่ยวของ${item.nameTh}`,
        latex: `\\Delta m = ${massLatex(massDefect)},\\quad E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV_LATEX}) = ${energyLatex(energy)}`
      });
      return {
        stemTh:
          `พลังงานยึดเหนี่ยวรวมของ${massOf(big)} เป็นกี่เท่าของ${massOf(small)} (${PARTICLES_TH} ${ENERGY_TH})`,
        expected: ratio,
        decimals: 3,
        solution: {
          given: [
            `m_{\\text{${big.item.symbol}-${big.item.A}}} = ${massLatex(big.item.atomicMassU)}`,
            `m_{\\text{${small.item.symbol}-${small.item.A}}} = ${massLatex(small.item.atomicMassU)}`,
            PARTICLES_LATEX
          ],
          steps: [
            resultOf(big),
            resultOf(small),
            { labelTh: 'เปรียบเทียบพลังงานยึดเหนี่ยวรวม', latex: `\\dfrac{${energyLatex(big.energy)}}{${energyLatex(small.energy)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
          ],
          answerLatex: `\\dfrac{E_{\\text{${big.item.symbol}}}}{E_{\\text{${small.item.symbol}}}} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [
            ...(heavy === 'Cd-114' && light === 'K-39' ? [STANDARD_DATA_NOTE] : []),
            {
              kind: 'info',
              textTh:
                `พลังงานยึดเหนี่ยวรวมเพิ่มตามจำนวนนิวคลีออน แต่ค่าต่อนิวคลีออนใกล้เคียงกัน คือ ${formatMeV(big.energyPerNucleon)} ` +
                `และ ${formatMeV(small.energyPerNucleon)} MeV/nucleon ตามลำดับ`
            }
          ]
        }
      };
    }
  })
]);

// ---------------------------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------------------------

const TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

/** Strides that make the student number R modify the k-th generated parameter. */
const STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);

/** The ids of all templates in practice order (C1…C7, N1…N8, A1…A5). */
export const PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));

/**
 * @param {string} id
 * @returns {{ id: string, category: string, kind: 'concept'|'calculation', type: 'choice'|'numeric', part: string }}
 * @throws {RangeError} For an unknown id.
 */
export function describeTemplate(id) {
  const template = TEMPLATE_BY_ID.get(id);
  if (!template) throw new RangeError(`Unknown question template: "${id}"`);
  return Object.freeze({
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part
  });
}

/** @returns {ReturnType<typeof describeTemplate>[]} All 20 templates, in practice order. */
export function listTemplates() {
  return TEMPLATES.map((template) => describeTemplate(template.id));
}

/** The textbook answers, calculated once per template (never stored as a table in the source). */
const STANDARD_ANSWERS = new Map();
function standardAnswerOf(template) {
  if (!STANDARD_ANSWERS.has(template.id)) {
    STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
  }
  return STANDARD_ANSWERS.get(template.id);
}

/** True when the textbook answer would be accepted for these random parameters (it could be passed by memory). */
function acceptsStandardAnswer(template, params) {
  if (template.keepStandardAnswer) return false;
  return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, template.tolerance);
}

/**
 * Generate the random-mode parameters of one template for one attempt.
 * @param {typeof TEMPLATES[number]} template
 * @param {number} studentNumber - R, already validated.
 * @param {number} seed - Attempt seed B.
 * @returns {Record<string, number|string>}
 * @throws {QuestionGenerationError} When no candidate passes the safety check.
 */
function generateRandomParams(template, studentNumber, seed) {
  const keys = Object.keys(template.grid);
  const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const random = createSeededRandom(hashSeed(seed, template.id, attempt));
    const params = {};
    keys.forEach((key, k) => {
      const values = template.grid[key];
      const base = randomIndex(random, values.length);
      params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
    });
    if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
  }
  throw new QuestionGenerationError(template.id, retries);
}

/** Round inwards so both displayed limits are accepted, including in scientific notation. */
function formatRangeLimit(value, round) {
  if (value === 0) return '0';
  const digits = Math.max(5, Math.floor(Math.log10(Math.abs(value))) + 1);
  const step = 10 ** (Math.floor(Math.log10(Math.abs(value))) - digits + 1);
  return formatSignificant(round(value / step) * step, digits);
}

function acceptedRangeText(expected, tolerance, unitLabel) {
  if (tolerance === 0) return expected + " " + unitLabel;
  const low = formatRangeLimit(expected - Math.abs(expected) * tolerance, Math.ceil);
  const high = formatRangeLimit(expected + Math.abs(expected) * tolerance, Math.floor);
  return `${low} – ${high} ${unitLabel}`;
}

/**
 * Build one question.
 * @param {string} templateId - One of PRACTICE_TEMPLATE_IDS.
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 *   `studentNumber` (1–40) and `seed` are required in random mode and ignored in standard mode.
 * @returns {Readonly<object>} A question, see the file header; numeric ones carry `expected`,
 *   `tolerance`, `unitLabel`, `expectedText`, `acceptedRangeText` and `solution`; choice ones carry
 *   `options` (display order), `correctOptionId` and `explanationTh`.
 * @throws {RangeError|TypeError|QuestionGenerationError}
 */
export function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
  const template = TEMPLATE_BY_ID.get(templateId);
  if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
  if (mode !== 'standard' && mode !== 'random') {
    throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
  }
  if (mode === 'random') {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
      throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
    }
    if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
  }

  const base = {
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part,
    mode
  };

  if (template.type === 'choice') {
    const options = mode === 'random'
      ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, 'options')))
      : [...template.options];
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh,
      stemTh: template.stemTh,
      options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
      correctOptionId: template.correctOptionId,
      explanationTh: template.explanationTh,
      ...(template.explanationSourceTh && { explanationSourceTh: template.explanationSourceTh }),
      params: Object.freeze({})
    });
  }

  const params = mode === 'standard' ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
  const built = template.build(params);
  const { tolerance } = template;
  const decimals = built.decimals;
  return Object.freeze({
    ...base,
    provenanceTh: template.provenanceTh({ mode }),
    stemTh: built.stemTh,
    unitLabel: template.unitLabel,
    expected: built.expected,
    tolerance,
    expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
    acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
    solution: Object.freeze(built.solution),
    params: Object.freeze({ ...params })
  });
}

/**
 * The 20 practice questions in order (category 1, then 2, then 3).
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 * @returns {Readonly<object>[]}
 */
export function buildPracticePaper(context) {
  return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
}

/**
 * The questions of one practice exam: 3 concept + 2 calculation questions drawn from the bank with a
 * seeded shuffle, concept questions first. The numbers are generated in random mode.
 * @param {{ studentNumber: number, seed: number }} context
 * @returns {Readonly<object>[]} Exactly `examConceptQuestions + examCalculationQuestions` questions.
 */
export function buildExamPaper({ studentNumber, seed }) {
  const concept = TEMPLATES.filter((template) => template.kind === 'concept').map((template) => template.id);
  const calculation = TEMPLATES.filter((template) => template.kind === 'calculation').map((template) => template.id);
  const pick = (pool, label, count) =>
    seededShuffle(pool, createSeededRandom(hashSeed(seed, 'exam', label))).slice(0, count);

  const ids = [
    ...pick(concept, 'concept', ASSESSMENT_SETTINGS.examConceptQuestions),
    ...pick(calculation, 'calculation', ASSESSMENT_SETTINGS.examCalculationQuestions)
  ];
  return ids.map((id) => buildQuestion(id, { mode: 'random', studentNumber, seed }));
}
