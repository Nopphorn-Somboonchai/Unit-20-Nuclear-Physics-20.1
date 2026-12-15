/**
 * @file neutron-proton-plotter.js
 * @description Canvas 2D plotter for SIM02 — the N–Z graph. It only DRAWS the snapshot built by
 * `src/application/neutron-proton-explorer.js`; it never calculates physics (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels. Data axes: the number of protons Z to the right, the number of neutrons N upwards, both
 * linear from zero, as the textbook's activity asks (p.117).
 *
 * What is drawn: the 16 isotopes of table 20.1, the selected one (larger, ringed and labelled), the
 * line N = Z (optional), dashed lines at Z = 20 and Z = 83, and the shaded range Z > 83.
 * Shape, size and a label mark the selection as well as colour, so it never depends on colour alone.
 */

const COLORS = Object.freeze({
  background: '#090D16',
  panel: '#0f172a',
  panelBorder: '#1e293b',
  axis: '#cbd5e1',
  tick: '#94a3b8',
  faint: '#64748b',
  grid: 'rgba(148, 163, 184, 0.14)',
  title: '#67e8f9',
  point: '#22d3ee',
  selected: '#fbbf24',
  line: '#f472b6',
  unstable: 'rgba(244, 114, 182, 0.12)',
  labelBackground: 'rgba(15, 23, 42, 0.92)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

/** A click selects the nearest point within this distance (CSS px), half of a 44 px touch target. */
export const HIT_RADIUS = 22;

/**
 * The plotting area inside the canvas.
 * @param {number} width - Canvas width in CSS px.
 * @param {number} height - Canvas height in CSS px.
 * @returns {{ left: number, right: number, top: number, bottom: number }}
 */
export function plotArea(width, height) {
  const pad = width < 420 ? 8 : 14;
  return { left: pad + 50, right: width - pad - 14, top: pad + 52, bottom: height - pad - 44 };
}

/**
 * Map a nucleus to canvas coordinates.
 * @param {{ Z: number, N: number }} point
 * @param {{ maxZ: number, maxN: number }} view
 * @param {{ left: number, right: number, top: number, bottom: number }} area
 * @returns {{ x: number, y: number }}
 */
export function pointToCanvas({ Z, N }, { maxZ, maxN }, { left, right, top, bottom }) {
  return {
    x: left + (Z / maxZ) * (right - left),
    y: bottom - (N / maxN) * (bottom - top)
  };
}

/**
 * Find the nucleus nearest to a position on the canvas.
 * @param {object} snapshot - From `NeutronProtonExplorer.getSnapshot()`.
 * @param {{ width: number, height: number }} size - Canvas size in CSS px.
 * @param {{ x: number, y: number }} position - Position in CSS px.
 * @returns {string | null} The id of the nearest visible point, or null when none is close enough.
 */
export function findPointAt(snapshot, { width, height }, { x, y }) {
  const area = plotArea(width, height);
  let nearest = null;
  let best = HIT_RADIUS;
  for (const point of snapshot.points) {
    if (point.Z > snapshot.view.maxZ) continue;
    const at = pointToCanvas(point, snapshot.view, area);
    const distance = Math.hypot(at.x - x, at.y - y);
    if (distance <= best) {
      best = distance;
      nearest = point.id;
    }
  }
  return nearest;
}

export class NeutronProtonPlotter {
  /**
   * @param {import('./canvas-renderer.js').CanvasRenderer} renderer
   */
  constructor(renderer) {
    this.r = renderer;
    this.ctx = renderer.ctx;
  }

  resize() {
    this.r.resize();
  }

  destroy() {
    this.r.destroy();
  }

  /** @returns {{ width: number, height: number }} Canvas size in CSS px, for `findPointAt`. */
  get size() {
    return { width: this.r.width, height: this.r.height };
  }

  /**
   * @param {object} snapshot - From `NeutronProtonExplorer.getSnapshot()`.
   */
  render(snapshot) {
    const { width, height } = this.r;
    const compact = width < 420;
    const pad = compact ? 8 : 14;
    const area = plotArea(width, height);

    this.r.clear(COLORS.background);
    this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, {
      fill: COLORS.panel,
      stroke: COLORS.panelBorder
    });
    this.r.drawLabel(
      compact ? 'ไอโซโทปเสถียรในตาราง 20.1' : 'จำนวนนิวตรอนและโปรตอนของไอโซโทปเสถียรในตาราง 20.1',
      pad + 10,
      pad + 15,
      { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' }
    );

    this.#drawRegions(snapshot, area, compact);
    this.#drawAxes(snapshot.view, area, compact);
    if (snapshot.showLine) this.#drawEqualLine(snapshot.view, area, compact);
    this.#drawPoints(snapshot, area, compact);
  }

  #drawRegions({ view, limits }, area, compact) {
    const { top, bottom, right } = area;
    const marks = [
      { Z: limits.light, label: `Z = ${limits.light}` },
      { Z: limits.stable, label: `Z = ${limits.stable}` }
    ].filter((mark) => mark.Z < view.maxZ);

    if (limits.stable < view.maxZ) {
      const { x } = pointToCanvas({ Z: limits.stable, N: 0 }, view, area);
      this.ctx.fillStyle = COLORS.unstable;
      this.ctx.fillRect(x, top, right - x, bottom - top);
      const font = `bold ${compact ? 10 : 11}px ${FONT_UI}`;
      if (compact) {
        // The strip is narrower than the words, so they run upwards.
        this.ctx.save();
        this.ctx.translate((x + right) / 2, bottom - 8);
        this.ctx.rotate(-Math.PI / 2);
        this.r.drawLabel('ไม่มีนิวเคลียสที่เสถียร', 0, 0, { font, color: COLORS.axis, align: 'left' });
        this.ctx.restore();
      } else {
        this.r.drawStackedLabel(['Z > 83', 'ไม่มี', 'นิวเคลียส', 'ที่เสถียร'], (x + right) / 2, bottom - 48, {
          font,
          color: COLORS.axis,
          lineHeight: 14
        });
      }
    }
    for (const mark of marks) {
      const { x } = pointToCanvas({ Z: mark.Z, N: 0 }, view, area);
      this.r.drawLine(x, bottom, x, top - 6, COLORS.faint, 1.4, [5, 4]);
      this.r.drawLabel(mark.label, x, top - 14, {
        font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
        color: COLORS.axis
      });
    }
  }

  #drawAxes(view, area, compact) {
    const { left, right, top, bottom } = area;
    const tickFont = `${compact ? 9.5 : 10.5}px ${FONT_MONO}`;

    for (let value = 0; value <= view.maxZ; value += view.step) {
      const { x } = pointToCanvas({ Z: value, N: 0 }, view, area);
      this.r.drawLine(x, bottom, x, top, COLORS.grid, 1);
      this.r.drawLine(x, bottom, x, bottom + 4, COLORS.tick, 1);
      this.r.drawLabel(String(value), x, bottom + 14, { font: tickFont, color: COLORS.tick });
    }
    for (let value = 0; value <= view.maxN; value += view.step) {
      const { y } = pointToCanvas({ Z: 0, N: value }, view, area);
      this.r.drawLine(left, y, right, y, COLORS.grid, 1);
      this.r.drawLine(left - 4, y, left, y, COLORS.tick, 1);
      this.r.drawLabel(String(value), left - 8, y, { font: tickFont, color: COLORS.tick, align: 'right' });
    }
    this.r.drawLine(left, bottom, right, bottom, COLORS.axis, 1.2);
    this.r.drawLine(left, bottom, left, top, COLORS.axis, 1.2);

    this.r.drawLabel('จำนวนโปรตอน Z', (left + right) / 2, bottom + 31, {
      font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`,
      color: COLORS.tick
    });
    this.ctx.save();
    this.ctx.translate(left - 38, (top + bottom) / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.r.drawLabel('จำนวนนิวตรอน N', 0, 0, {
      font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`,
      color: COLORS.tick
    });
    this.ctx.restore();
  }

  #drawEqualLine(view, area, compact) {
    const end = Math.min(view.maxZ, view.maxN);
    const from = pointToCanvas({ Z: 0, N: 0 }, view, area);
    const to = pointToCanvas({ Z: end, N: end }, view, area);
    this.r.drawLine(from.x, from.y, to.x, to.y, COLORS.line, 1.6, [7, 5]);
    const at = pointToCanvas({ Z: end * 0.68, N: end * 0.68 }, view, area);
    this.r.drawLabel('N = Z', at.x + 10, at.y + 18, {
      font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`,
      color: COLORS.line,
      align: 'left',
      bgColor: COLORS.labelBackground,
      padding: 2
    });
  }

  #drawPoints(snapshot, area, compact) {
    const ctx = this.ctx;
    const { view, selected } = snapshot;

    ctx.save();
    for (const point of snapshot.points) {
      if (point.Z > view.maxZ || point.id === selected.id) continue;
      const { x, y } = pointToCanvas(point, view, area);
      ctx.beginPath();
      ctx.arc(x, y, compact ? 4 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.point;
      ctx.fill();
      ctx.strokeStyle = COLORS.panel;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();

    // The selected nucleus: guide lines to both axes, a ring and a label.
    const { x, y } = pointToCanvas(selected, view, area);
    this.r.drawLine(x, y, x, area.bottom, COLORS.selected, 1, [2, 3]);
    this.r.drawLine(area.left, y, x, y, COLORS.selected, 1, [2, 3]);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.selected;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.selected;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    const label = `${selected.symbol}  Z = ${selected.Z}, N = ${selected.N}`;
    const font = `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`;
    ctx.save();
    ctx.font = font;
    const labelWidth = ctx.measureText(label).width + 8;
    ctx.restore();
    // Above and to the left of the points the plot is empty; near the N axis there is no room, so the
    // label goes to the right of the point, below the rising points.
    const fitsLeft = x - 18 - labelWidth > area.left;
    this.r.drawLabel(label, fitsLeft ? x - 18 : x + 18, fitsLeft ? Math.max(area.top + 10, y - 14) : y, {
      font,
      align: fitsLeft ? 'right' : 'left',
      color: COLORS.selected,
      bgColor: COLORS.labelBackground,
      padding: 4
    });
  }
}
