/**
 * @file binding-energy-explorer.js
 * @description Application Service for SIM01 — the binding-energy calculator. The learner chooses a
 * nuclide and an equation (20.2a or 20.2b); the service returns a render-ready snapshot with the
 * calculation step by step. No DOM, Canvas, storage or rendering-engine code lives here: every
 * number comes from `src/physics/nuclear-binding.js` and `src/physics/nuclide-data.js`.
 *
 * Model (documented per Simulation-Standards.md)
 * ----------------------------------------------
 *  - Δm from equation 20.2a (m_p, m_n, m_e) or 20.2b (m_H, m_n) and the atomic mass in the textbook.
 *  - E = (Δm)(931.494 MeV/u) and, in joules, E = (Δm)c² with 1 u = 1.660539 × 10^-27 kg, c = 2.998 × 10^8 m/s.
 *  - E/A = E divided by the number of nucleons.
 * Assumptions: the atom is neutral, so the electron masses cancel as the textbook explains (p.122).
 * Limits: only nuclides whose atomic mass is printed in the textbook can be chosen.
 * Validation cases (tests/explorer.test.js): C-12 → 0.098940 u, 92.16 MeV; U-238 → 7.57 MeV/nucleon;
 * H-1 → 0 (a single nucleon has nothing to bind to).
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
  hydrogenConstituentMass,
  massDefectFromConstituents,
  massDefectFromHydrogen,
  neutronNumber
} from '../physics/nuclear-binding.js';
import { ALL_NUCLIDES, getNuclide } from '../physics/nuclide-data.js';
import { formatLatexSignificant, formatSignificant } from '../utils/format.js';
import {
  energyLatex,
  formatMassU,
  formatMeV,
  massLatex,
  perNucleonLatex,
  scientificLatex,
  shortSymbol
} from './nuclide-format.js';

/** The two ways of finding the mass defect. */
export const EQUATIONS = Object.freeze([
  Object.freeze({ id: '20.2a' }),
  Object.freeze({ id: '20.2b' })
]);

export const DEFAULT_NUCLIDE_ID = 'C-12';
export const DEFAULT_EQUATION_ID = '20.2a';

export const BINDING_UNITS = Object.freeze({
  totalMass: 'u',
  atomicMass: 'u',
  massDefect: 'u',
  energy: 'MeV',
  energyJoules: 'J',
  energyPerNucleon: 'MeV/nucleon'
});

/** True for the two uranium-238 records, which need their mass to be told apart. */
const hasTwin = (item) =>
  ALL_NUCLIDES.some((other) => other.id !== item.id && other.Z === item.Z && other.A === item.A);

/** The choices offered by SIM01, ordered by mass number. */
export const NUCLIDE_CHOICES = Object.freeze(
  ALL_NUCLIDES.map((item) => Object.freeze({
    id: item.id,
    symbol: shortSymbol(item),
    element: item.symbol,
    A: item.A,
    nameTh: hasTwin(item) ? `${item.nameTh} (มวลอะตอม ${formatMassU(item.atomicMassU)} u)` : item.nameTh,
    captionTh: hasTwin(item) ? `${formatMassU(item.atomicMassU)} u` : ''
  }))
);

function requireEquation(id) {
  if (!EQUATIONS.some((equation) => equation.id === id)) {
    throw new RangeError(`Unknown equation: "${String(id)}"`);
  }
}

function buildSteps(item, equationId, values) {
  const { mp, mn, me } = CONSTITUENT_MASSES_U;
  const { mH } = HYDROGEN_MASSES_U;
  const { Z, A, atomicMassU } = item;
  const { N } = values;
  const isA = equationId === '20.2a';
  const sumSymbols = isA ? `${Z}m_p + ${N}m_n + ${Z}m_e` : `${Z}m_H + ${N}m_n`;
  const sumNumbers = isA
    ? `${Z}(${formatMassU(mp)}) + ${N}(${formatMassU(mn)}) + ${Z}(${formatMassU(me)})`
    : `${Z}(${formatMassU(mH)}) + ${N}(${formatMassU(mn)})`;
  const massKg = values.massDefect * U_TO_KG;
  const isBound = values.massDefect > 0;

  return Object.freeze([
    {
      id: 'total',
      labelTh: isA
        ? 'มวลรวมขององค์ประกอบของอะตอม (โปรตอน นิวตรอน และอิเล็กตรอน)'
        : 'มวลรวมของอะตอมไฮโดรเจนกับนิวตรอน',
      latex: `\\begin{aligned} M &= ${sumSymbols} \\\\ &= ${sumNumbers} \\\\ &= ${massLatex(values.totalMass)} \\end{aligned}`
    },
    {
      id: 'mass-defect',
      labelTh: `ส่วนพร่องมวล ตามสมการ (${equationId}): มวลรวม − มวลอะตอม`,
      latex:
        `\\Delta m = ${formatMassU(values.totalMass)} - ${formatMassU(atomicMassU)} = ${massLatex(values.massDefect)}` +
        (isBound ? ` = ${scientificLatex(massKg, 3, '\\text{kg}')}` : '')
    },
    {
      id: 'energy',
      labelTh: 'พลังงานยึดเหนี่ยว ตามสมการ (20.1b) และ (20.1a)',
      latex: isBound
        ? `\\begin{aligned} E &= (${formatMassU(values.massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(values.energy)} \\\\ ` +
          `E &= (${formatLatexSignificant(massKg, 3)}\\ \\text{kg})(${formatLatexSignificant(SPEED_OF_LIGHT, 4)}\\ \\text{m/s})^2 = ` +
          `${scientificLatex(values.energyJoules, 3, '\\text{J}')} \\end{aligned}`
        : `E = (0\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = 0\\ \\text{MeV}`
    },
    {
      id: 'per-nucleon',
      labelTh: 'พลังงานยึดเหนี่ยวต่อนิวคลีออน ตามสมการ (20.3b)',
      latex: `\\dfrac{E}{A} = \\dfrac{${energyLatex(values.energy)}}{${A}\\ \\text{nucleon}} = ${perNucleonLatex(values.energyPerNucleon)}`
    }
  ].map((step) => Object.freeze(step)));
}

/**
 * Calculate everything SIM01 shows for one nuclide and one equation.
 * @param {string} nuclideId
 * @param {'20.2a'|'20.2b'} equationId
 * @returns {Readonly<object>} Render-ready snapshot.
 * @throws {RangeError} For an unknown nuclide or equation.
 */
export function buildBindingSnapshot(nuclideId, equationId) {
  const item = getNuclide(nuclideId);
  requireEquation(equationId);
  const { Z, A, atomicMassU } = item;
  const N = neutronNumber(Z, A);
  const isA = equationId === '20.2a';

  const totalMass = isA ? constituentMass(Z, A) : hydrogenConstituentMass(Z, A);
  const massDefect = isA
    ? massDefectFromConstituents(Z, A, atomicMassU)
    : massDefectFromHydrogen(Z, A, atomicMassU);
  const energy = bindingEnergyMeV(massDefect);
  const energyJoules = bindingEnergyJoules(massDefect);
  const energyPerNucleon = bindingEnergyPerNucleon(energy, A);
  const values = Object.freeze({
    N, totalMass, atomicMass: atomicMassU, massDefect, energy, energyJoules, energyPerNucleon
  });
  const isSingleNucleon = A === 1;

  const text = Object.freeze({
    totalMass: formatMassU(totalMass),
    atomicMass: formatMassU(atomicMassU),
    massDefect: formatMassU(massDefect),
    energy: formatMeV(energy),
    energyJoules: energyJoules === 0 ? '0' : formatSignificant(energyJoules, 3),
    energyPerNucleon: formatMeV(energyPerNucleon)
  });

  return Object.freeze({
    nuclide: item,
    symbol: shortSymbol(item),
    equationId,
    isSingleNucleon,
    values,
    text,
    units: BINDING_UNITS,
    steps: buildSteps(item, equationId, values),
    sourceTh: `มวลอะตอมจาก${item.source}`,
    summaryTh: isSingleNucleon
      ? 'ไฮโดรเจน-1 มีนิวคลีออนเพียง 1 นิวคลีออน (โปรตอน) จึงไม่มีนิวคลีออนอื่นให้ยึดเหนี่ยว ' +
        'มวลรวมขององค์ประกอบเท่ากับมวลอะตอมพอดี ได้ Δm = 0 และ E = 0'
      : `${item.nameTh} มีโปรตอน ${Z} โปรตอน และนิวตรอน ${N} นิวตรอน ส่วนพร่องมวล ${text.massDefect} u ` +
        `เทียบเท่าพลังงานยึดเหนี่ยว ${text.energy} MeV หรือเฉลี่ย ${text.energyPerNucleon} MeV ต่อนิวคลีออน`
  });
}

/** SIM01 orchestrator: state + snapshot, with the plotter and an update callback injected. */
export class BindingEnergyExplorer {
  /**
   * @param {{ plotter?: { render?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null }} [options]
   */
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(DEFAULT_NUCLIDE_ID, DEFAULT_EQUATION_ID);
  }

  /** @param {string} nuclideId */
  selectNuclide(nuclideId) {
    this._apply(nuclideId, this.state.equationId);
  }

  /** @param {string} equationId */
  selectEquation(equationId) {
    this._apply(this.state.nuclideId, equationId);
  }

  reset() {
    this._apply(DEFAULT_NUCLIDE_ID, DEFAULT_EQUATION_ID);
  }

  getSnapshot() {
    return this.snapshot;
  }

  render() {
    if (typeof this.plotter?.render === 'function') this.plotter.render(this.snapshot);
  }

  /** The snapshot is built first, so an unknown id throws and leaves the state unchanged. */
  _apply(nuclideId, equationId) {
    this.snapshot = buildBindingSnapshot(nuclideId, equationId);
    this.state = { nuclideId, equationId };
    this.render();
    if (typeof this.onUpdate === 'function') this.onUpdate(this.snapshot);
  }
}
