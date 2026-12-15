/**
 * @file neutron-proton-explorer.js
 * @description Application Service for SIM02 — the N–Z graph of stable nuclei (textbook p.117,
 * "กิจกรรมลองทำดู"). It plots the 16 isotopes of table 20.1 with Z on the horizontal axis and N on the
 * vertical axis, as the activity asks, and reports which statement of pp.118–119 applies to the
 * selected nucleus. No DOM, Canvas, storage or rendering-engine code lives here.
 *
 * Model: N = A − Z; the regions come from `stabilityRegion(Z)`.
 * Limits: only the 16 sample isotopes of table 20.1 are shown, not the roughly 270 stable nuclei the
 * textbook mentions; figure 20.2 is not reproduced because the sources contain it as a picture only.
 * The textbook states Z < 20 and Z > 20, so Z = 20 is drawn as a dividing line.
 */

import {
  LIGHT_NUCLEUS_LIMIT,
  STABLE_NUCLEUS_LIMIT,
  neutronNumber,
  stabilityRegion
} from '../physics/nuclear-binding.js';
import { STABLE_NUCLIDES } from '../physics/nuclide-data.js';
import { shortSymbol } from './nuclide-format.js';

/** The plotted points, in the order of table 20.1. */
export const STABLE_POINTS = Object.freeze(
  STABLE_NUCLIDES.map((item) => {
    const N = neutronNumber(item.Z, item.A);
    return Object.freeze({
      id: item.id,
      symbol: shortSymbol(item),
      element: item.symbol,
      nameTh: item.nameTh,
      captionTh: '',
      Z: item.Z,
      N,
      A: item.A,
      neutronProtonRatio: N / item.Z,
      region: stabilityRegion(item.Z)
    });
  })
);

/** The two views: the whole graph, or the light nuclei where the points lie close together. */
export const VIEWS = Object.freeze({
  all: Object.freeze({ id: 'all', maxZ: 100, maxN: 140, step: 20 }),
  light: Object.freeze({ id: 'light', maxZ: 22, maxN: 22, step: 5 })
});

export const DEFAULT_POINT_ID = 'C-12';

const DEFAULT_STATE = Object.freeze({ pointId: DEFAULT_POINT_ID, showLine: true, viewId: 'all' });

const REGIONS_TH = Object.freeze({
  light: Object.freeze({
    labelTh: 'Z < 20',
    textTh: 'ช่วง Z < 20 นิวเคลียสที่เสถียรมีจำนวนนิวตรอนประมาณเท่ากับจำนวนโปรตอน'
  }),
  boundary: Object.freeze({
    labelTh: 'Z = 20',
    textTh: 'Z = 20 เป็นเส้นแบ่งระหว่างสองช่วงที่หนังสือเรียนกล่าวถึง'
  }),
  medium: Object.freeze({
    labelTh: 'Z > 20',
    textTh: 'ช่วง Z > 20 นิวเคลียสที่เสถียรมีจำนวนนิวตรอนมากกว่าโปรตอน (N > Z)'
  }),
  unstable: Object.freeze({
    labelTh: 'Z > 83',
    textTh: 'ช่วง Z > 83 ไม่มีนิวเคลียสที่มีเสถียรภาพ'
  })
});

/**
 * @param {'light'|'boundary'|'medium'|'unstable'} region
 * @returns {Readonly<{ labelTh: string, textTh: string }>}
 * @throws {RangeError} For an unknown region.
 */
export function describeRegion(region) {
  const found = REGIONS_TH[region];
  if (!found) throw new RangeError(`Unknown stability region: "${String(region)}"`);
  return found;
}

function findPoint(id) {
  const point = STABLE_POINTS.find((item) => item.id === id);
  if (!point) throw new RangeError(`"${String(id)}" is not one of the 16 isotopes of table 20.1`);
  return point;
}

function findView(id) {
  const view = Object.values(VIEWS).find((item) => item.id === id);
  if (!view) throw new RangeError(`Unknown view: "${String(id)}"`);
  return view;
}

function compareNumbers({ N, Z }) {
  if (N === Z) return 'N เท่ากับ Z พอดี';
  return N > Z ? `N มากกว่า Z อยู่ ${N - Z}` : `N น้อยกว่า Z อยู่ ${Z - N}`;
}

function buildSnapshot({ pointId, showLine, viewId }) {
  const selected = findPoint(pointId);
  const view = findView(viewId);
  const region = describeRegion(selected.region);
  const ratio = selected.neutronProtonRatio.toFixed(2);

  return Object.freeze({
    points: STABLE_POINTS,
    selected,
    view,
    showLine,
    limits: Object.freeze({ light: LIGHT_NUCLEUS_LIMIT, stable: STABLE_NUCLEUS_LIMIT }),
    text: Object.freeze({
      name: selected.nameTh,
      protons: String(selected.Z),
      neutrons: String(selected.N),
      ratio,
      region: region.labelTh
    }),
    summaryTh:
      `${selected.nameTh} มี Z = ${selected.Z} และ N = ${selected.N} (${compareNumbers(selected)}) ` +
      `อัตราส่วน N/Z = ${ratio} · ${region.textTh}`
  });
}

/** SIM02 orchestrator: state + snapshot, with the plotter and an update callback injected. */
export class NeutronProtonExplorer {
  /**
   * @param {{ plotter?: { render?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null }} [options]
   */
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(DEFAULT_STATE);
  }

  /** @param {string} pointId - The id of one of `STABLE_POINTS`. */
  selectPoint(pointId) {
    // A heavy nucleus lies outside the enlarged view, so go back to the whole graph to show it.
    const visible = findPoint(pointId).Z <= findView(this.state.viewId).maxZ;
    this._apply({ ...this.state, pointId, viewId: visible ? this.state.viewId : VIEWS.all.id });
  }

  toggleLine() {
    this._apply({ ...this.state, showLine: !this.state.showLine });
  }

  /**
   * @param {'all'|'light'} viewId - If the selected point is outside the new view, the default point
   *   is selected, so the readouts never describe a point that is not on the graph.
   */
  setView(viewId) {
    const visible = findPoint(this.state.pointId).Z <= findView(viewId).maxZ;
    this._apply({ ...this.state, viewId, pointId: visible ? this.state.pointId : DEFAULT_POINT_ID });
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
