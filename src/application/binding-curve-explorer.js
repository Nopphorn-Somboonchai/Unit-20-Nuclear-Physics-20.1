/**
 * @file binding-curve-explorer.js
 * @description Application Service for INFO01 — binding energy per nucleon against mass number. Every
 * point is calculated from a NIST atomic mass.
 *
 * Limits (stated on the page as well)
 *  - The graph uses standard atomic masses; it is not figure 20.4, which the sources contain
 *    as a picture only. No value is read from that picture.
 *  - Nickel-62 (the maximum, textbook p.127) has no mass in the sources, so it appears in the text
 *    and not as a point.
 *  - Hydrogen-1 is left out: it has a single nucleon and no binding energy.
 * */

import {
  bindingEnergyMeV,
  bindingEnergyPerNucleon,
  massDefectFromConstituents
} from '../physics/nuclear-binding.js';
import { ALL_NUCLIDES } from '../physics/nuclide-data.js';
import { formatMeV, shortSymbol } from './nuclide-format.js';

/** Mass numbers with the largest E/A according to the textbook (p.127): about 55–70. */
export const MOST_BOUND_BAND = Object.freeze({ from: 55, to: 70 });

/** The two nuclei compared in example 20.3. */
export const COMPARISON_IDS = Object.freeze(['Fe-56', 'U-238']);

export const DEFAULT_CURVE_POINT_ID = 'Fe-56';

function calculatedPoint(item) {
  const energy = bindingEnergyMeV(massDefectFromConstituents(item.Z, item.A, item.atomicMassU));
  return Object.freeze({
    id: item.id,
    symbol: shortSymbol(item),
    nameTh: item.nameTh,
    A: item.A,
    kind: 'calculated',
    energy,
    energyPerNucleon: bindingEnergyPerNucleon(energy, item.A),
    sourceTh: 'คำนวณจากมวลอะตอมของ NIST'
  });
}

/** The plotted points ordered by mass number. */
export const CURVE_POINTS = Object.freeze(
  ALL_NUCLIDES.filter((item) => item.id !== 'H-1').map(calculatedPoint)
);

const DEFAULT_STATE = Object.freeze({
  index: CURVE_POINTS.findIndex((point) => point.id === DEFAULT_CURVE_POINT_ID),
  showComparison: true
});

function describePosition(A) {
  const { from, to } = MOST_BOUND_BAND;
  if (A < from) return `มีเลขมวลน้อยกว่าช่วง ${from}–${to}`;
  if (A > to) return `มีเลขมวลมากกว่าช่วง ${from}–${to}`;
  return `อยู่ในช่วงเลขมวลประมาณ ${from}–${to} ซึ่งมีพลังงานยึดเหนี่ยวต่อนิวคลีออนมากกว่าช่วงอื่น`;
}

function buildSnapshot({ index, showComparison }) {
  const selected = CURVE_POINTS[index];
  const comparison = COMPARISON_IDS.map((id) => CURVE_POINTS.find((point) => point.id === id));
  const [iron, uranium] = comparison;
  const text = Object.freeze({
    name: selected.nameTh,
    massNumber: String(selected.A),
    energy: formatMeV(selected.energy),
    energyPerNucleon: formatMeV(selected.energyPerNucleon)
  });
  return Object.freeze({
    points: CURVE_POINTS,
    index,
    selected,
    band: MOST_BOUND_BAND,
    showComparison,
    comparison: Object.freeze(comparison),
    text,
    units: Object.freeze({ energy: 'MeV', energyPerNucleon: 'MeV/nucleon' }),
    summaryTh:
      `${selected.nameTh} (A = ${selected.A}) มี E/A = ${text.energyPerNucleon} MeV/nucleon ` +
      `${describePosition(selected.A)} · ${selected.sourceTh}`,
    comparisonTh:
      `เหล็ก-56 มี E/A = ${formatMeV(iron.energyPerNucleon)} MeV/nucleon มากกว่ายูเรเนียม-238 ` +
      `ซึ่งมี ${formatMeV(uranium.energyPerNucleon)} MeV/nucleon แม้พลังงานยึดเหนี่ยวรวมของยูเรเนียม-238 ` +
      `(${formatMeV(uranium.energy)} MeV) จะมากกว่าของเหล็ก-56 (${formatMeV(iron.energy)} MeV)`
  });
}

/** INFO01 orchestrator: state + snapshot, with the plotter and an update callback injected. */
export class BindingCurveExplorer {
  /**
   * @param {{ plotter?: { render?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null }} [options]
   */
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(DEFAULT_STATE);
  }

  /**
   * Select the n-th point (0 = smallest mass number).
   * @param {number} index
   * @throws {RangeError} When the index is not an integer inside the list.
   */
  selectIndex(index) {
    if (!Number.isInteger(index) || index < 0 || index >= CURVE_POINTS.length) {
      throw new RangeError(
        `Point index must be an integer from 0 to ${CURVE_POINTS.length - 1} (received: ${String(index)})`
      );
    }
    this._apply({ ...this.state, index });
  }

  toggleComparison() {
    this._apply({ ...this.state, showComparison: !this.state.showComparison });
  }

  reset() {
    this._apply(DEFAULT_STATE);
  }

  getSnapshot() {
    return this.snapshot;
  }

  render() {
    if (typeof this.plotter?.render === 'function') this.plotter.render(this.snapshot);
  }

  _apply(state) {
    this.snapshot = buildSnapshot(state);
    this.state = state;
    this.render();
    if (typeof this.onUpdate === 'function') this.onUpdate(this.snapshot);
  }
}
