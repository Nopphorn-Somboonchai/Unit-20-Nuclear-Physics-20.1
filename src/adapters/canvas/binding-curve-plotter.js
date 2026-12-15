/**
 * @file binding-curve-plotter.js
 * @description Canvas 2D plotter for INFO01 — binding energy per nucleon against mass number. It only
 * DRAWS the snapshot built by `src/application/binding-curve-explorer.js`; it never calculates
 * physics (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels. Data axes: A from 0 to `MAX_A` to the right and E/A from 0 to `MAX_E` upwards, both linear
 * and starting at zero.
 *
 * The points are NOT joined: the textbook's data are 22 separate nuclei, and a line between them
 * would suggest values that nobody has calculated. Calculated points are circles, the value given by
 * the textbook (helium-4) is a diamond, and the selected point is larger, ringed and labelled, so
 * nothing depends on colour alone.
 */

const COLORS = Object.freeze({
  background: '#090D16',
  panel: '#0f172a',
  panelBorder: '#1e293b',
  axis: '#cbd5e1',
  tick: '#94a3b8',
  grid: 'rgba(148, 163, 184, 0.14)',
  title: '#67e8f9',
  point: '#22d3ee',
  selected: '#fbbf24',
  comparison: '#f472b6',
  band: 'rgba(34, 211, 238, 0.14)',
  labelBackground: 'rgba(15, 23, 42, 0.92)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Upper ends of the axes. */
export const MAX_A = 250;
export const MAX_E = 10;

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
  return { left: pad + 46, right: width - pad - 14, top: pad + 50, bottom: height - pad - 62 };
}

/**
 * Map a point to canvas coordinates.
 * @param {{ A: number, energyPerNucleon: number }} point
 * @param {{ left: number, right: number, top: number, bottom: number }} area
 * @returns {{ x: number, y: number }}
 */
export function pointToCanvas({ A, energyPerNucleon }, { left, right, top, bottom }) {
  return {
    x: left + (A / MAX_A) * (right - left),
    y: bottom - (energyPerNucleon / MAX_E) * (bottom - top)
  };
}

/**
 * Find the point nearest to a position on the canvas.
 * @param {object} snapshot - From `BindingCurveExplorer.getSnapshot()`.
 * @param {{ width: number, height: number }} size - Canvas size in CSS px.
 * @param {{ x: number, y: number }} position - Position in CSS px.
 * @returns {number} Index of the nearest point, or -1 when none is close enough.
 */
export function findIndexAt(snapshot, { width, height }, { x, y }) {
  const area = plotArea(width, height);
  let nearest = -1;
  let best = HIT_RADIUS;
  snapshot.points.forEach((point, index) => {
    const at = pointToCanvas(point, area);
    const distance = Math.hypot(at.x - x, at.y - y);
    if (distance <= best) {
      best = distance;
      nearest = index;
    }
  });
  return nearest;
}

export class BindingCurvePlotter {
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

  /** @returns {{ width: number, height: number }} Canvas size in CSS px, for `findIndexAt`. */
  get size() {
    return { width: this.r.width, height: this.r.height };
  }

  /**
   * @param {object} snapshot - From `BindingCurveExplorer.getSnapshot()`.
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
      compact ? 'E/A เทียบกับเลขมวล A' : 'พลังงานยึดเหนี่ยวต่อนิวคลีออน (E/A) เทียบกับเลขมวล (A)',
      pad + 10,
      pad + 15,
      { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' }
    );

    this.#drawBand(snapshot.band, area, compact);
    this.#drawAxes(area, compact);
    if (snapshot.showComparison) this.#drawComparison(snapshot, area, compact);
    this.#drawPoints(snapshot, area, compact);
    this.#drawLegend(area, compact);
  }

  #drawBand({ from, to }, area, compact) {
    const start = pointToCanvas({ A: from, energyPerNucleon: 0 }, area).x;
    const end = pointToCanvas({ A: to, energyPerNucleon: 0 }, area).x;
    this.ctx.fillStyle = COLORS.band;
    this.ctx.fillRect(start, area.top, end - start, area.bottom - area.top);
    this.r.drawLabel(`A ≈ ${from}–${to}`, (start + end) / 2, area.top - 11, {
      font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
      color: COLORS.title
    });
  }

  #drawAxes(area, compact) {
    const { left, right, top, bottom } = area;
    const tickFont = `${compact ? 9.5 : 10.5}px ${FONT_MONO}`;
    for (let A = 0; A <= MAX_A; A += 50) {
      const { x } = pointToCanvas({ A, energyPerNucleon: 0 }, area);
      this.r.drawLine(x, bottom, x, bottom + 4, COLORS.tick, 1);
      this.r.drawLabel(String(A), x, bottom + 14, { font: tickFont, color: COLORS.tick });
    }
    for (let energy = 0; energy <= MAX_E; energy += 2) {
      const { y } = pointToCanvas({ A: 0, energyPerNucleon: energy }, area);
      this.r.drawLine(left, y, right, y, COLORS.grid, 1);
      this.r.drawLine(left - 4, y, left, y, COLORS.tick, 1);
      this.r.drawLabel(String(energy), left - 8, y, { font: tickFont, color: COLORS.tick, align: 'right' });
    }
    this.r.drawLine(left, bottom, right, bottom, COLORS.axis, 1.2);
    this.r.drawLine(left, bottom, left, top, COLORS.axis, 1.2);

    this.r.drawLabel('เลขมวล A', (left + right) / 2, bottom + 31, {
      font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`,
      color: COLORS.tick
    });
    this.ctx.save();
    this.ctx.translate(left - 34, (top + bottom) / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.r.drawLabel('E/A (MeV/nucleon)', 0, 0, { font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`, color: COLORS.tick });
    this.ctx.restore();
  }

  /** Horizontal guide lines for the two nuclei of example 20.3, with their values. */
  #drawComparison({ comparison, selected }, area, compact) {
    for (const point of comparison) {
      const { x, y } = pointToCanvas(point, area);
      this.r.drawLine(area.left, y, x, y, COLORS.comparison, 1.4, [5, 4]);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(x, y, 9, 0, Math.PI * 2);
      this.ctx.strokeStyle = COLORS.comparison;
      this.ctx.lineWidth = 1.8;
      this.ctx.stroke();
      this.ctx.restore();
      if (point.id === selected.id) continue; // labelled as the selected point
      const toTheLeft = x > (area.left + area.right) / 2;
      this.r.drawLabel(
        `${point.symbol} ${point.energyPerNucleon.toFixed(2)}`,
        toTheLeft ? Math.min(x, area.right - 4) : x,
        y + 22,
        {
          font: `bold ${compact ? 10.5 : 11.5}px ${FONT_MONO}`,
          color: COLORS.comparison,
          align: toTheLeft ? 'right' : 'left',
          bgColor: COLORS.labelBackground,
          padding: 3
        }
      );
    }
  }

  /** Circle for a calculated value, diamond for the value given by the textbook. */
  #marker(x, y, radius, kind, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    if (kind === 'given') {
      const r = radius * 1.35;
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
    } else {
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = COLORS.panel;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  #drawPoints({ points, selected }, area, compact) {
    for (const point of points) {
      if (point.id === selected.id) continue;
      const { x, y } = pointToCanvas(point, area);
      this.#marker(x, y, compact ? 4 : 4.5, point.kind, COLORS.point);
    }

    const { x, y } = pointToCanvas(selected, area);
    this.r.drawLine(x, y, x, area.bottom, COLORS.selected, 1, [2, 3]);
    this.#marker(x, y, 6, selected.kind, COLORS.selected);
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(x, y, 11, 0, Math.PI * 2);
    this.ctx.strokeStyle = COLORS.selected;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.restore();

    const label = `${selected.symbol}  E/A = ${selected.energyPerNucleon.toFixed(2)}`;
    const font = `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`;
    this.ctx.save();
    this.ctx.font = font;
    const half = this.ctx.measureText(label).width / 2 + 6;
    this.ctx.restore();
    // The middle of the plot is empty (E/A is above 5 from lithium-7 on), so the label goes there.
    const labelY = selected.energyPerNucleon > 5
      ? pointToCanvas({ A: 0, energyPerNucleon: 4.5 }, area).y
      : y - 26;
    this.r.drawLabel(label, clamp(x, area.left + half, area.right - half), labelY, {
      font,
      color: COLORS.selected,
      bgColor: COLORS.labelBackground,
      padding: 4
    });
  }

  #drawLegend(area, compact) {
    const y = area.bottom + 49;
    const font = `${compact ? 9.5 : 11}px ${FONT_UI}`;
    const first = compact ? 22 : area.left + 4;
    this.#marker(first, y, 4, 'calculated', COLORS.point);
    this.r.drawLabel('คำนวณจากมวลอะตอม', first + 10, y, { font, color: COLORS.axis, align: 'left' });
    const second = first + (compact ? 116 : 156);
    this.#marker(second, y, 4, 'given', COLORS.point);
    this.r.drawLabel('ค่าที่โจทย์กำหนด', second + 10, y, { font, color: COLORS.axis, align: 'left' });
  }
}
