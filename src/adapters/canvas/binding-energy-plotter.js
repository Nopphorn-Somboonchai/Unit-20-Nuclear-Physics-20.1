/**
 * @file binding-energy-plotter.js
 * @description Canvas 2D plotter for SIM01 — the binding-energy calculator. It only DRAWS the
 * snapshot built by `src/application/binding-energy-explorer.js`; it never calculates physics
 * (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels (`CanvasRenderer` already applies the device-pixel-ratio transform).
 *
 * What is drawn
 * -------------
 *  Panel A — two bars on ONE true scale that starts at zero: the total mass of the constituents and
 *    the atomic mass. The mass defect is below 1 % of the mass, so the bars look almost equal, and
 *    that is the point of this panel.
 *  Panel B — the right-hand end of the same two bars, magnified: the window covers only the last
 *    `WINDOW_FRACTION` of the total mass, so the mass defect becomes visible. The window and the
 *    magnification are written on the drawing.
 */

const COLORS = Object.freeze({
  background: '#090D16',
  panel: '#0f172a',
  panelBorder: '#1e293b',
  text: '#e2e8f0',
  tick: '#94a3b8',
  faint: '#64748b',
  title: '#67e8f9',
  total: '#22d3ee',
  atom: '#fbbf24',
  defect: '#f472b6',
  defectFill: 'rgba(244, 114, 182, 0.22)',
  labelBackground: 'rgba(15, 23, 42, 0.92)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Panel B shows this last fraction of the total mass (1.2 %). */
export const WINDOW_FRACTION = 0.012;

/**
 * Split the canvas into the true-scale panel (A) and the magnified panel (B), one above the other.
 * @param {number} width - Canvas width in CSS px.
 * @param {number} height - Canvas height in CSS px.
 * @returns {{ trueScale: { x0: number, y0: number, x1: number, y1: number },
 *             magnified: { x0: number, y0: number, x1: number, y1: number } }}
 */
export function splitPanels(width, height) {
  const pad = width < 420 ? 8 : 14;
  const gap = 10;
  const half = (height - 2 * pad - gap) / 2;
  return {
    trueScale: { x0: pad, y0: pad, x1: width - pad, y1: pad + half },
    magnified: { x0: pad, y0: pad + half + gap, x1: width - pad, y1: height - pad }
  };
}

/**
 * Map a mass to an x coordinate (linear, clamped to the window).
 * @param {number} mass
 * @param {number} from - Mass at the left edge.
 * @param {number} to - Mass at the right edge.
 * @param {number} x0
 * @param {number} x1
 * @returns {number}
 */
export function massToX(mass, from, to, x0, x1) {
  return x0 + clamp((mass - from) / (to - from), 0, 1) * (x1 - x0);
}

export class BindingEnergyPlotter {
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

  /**
   * @param {object} snapshot - From `BindingEnergyExplorer.getSnapshot()`.
   */
  render(snapshot) {
    this.r.clear(COLORS.background);
    const { trueScale, magnified } = splitPanels(this.r.width, this.r.height);
    this.#drawTrueScale(snapshot, trueScale);
    this.#drawMagnified(snapshot, magnified);
  }

  #panel(box, title) {
    const { x0, y0, x1, y1 } = box;
    this.r.drawRoundedRect(x0, y0, x1 - x0, y1 - y0, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    this.r.drawLabel(title, x0 + 10, y0 + 15, {
      font: `bold ${x1 - x0 < 360 ? 11 : 12}px ${FONT_UI}`,
      color: COLORS.title,
      align: 'left'
    });
  }

  /** Vertical positions of the two bars inside a panel: each bar has its caption above it. */
  #rows({ y0, y1 }, reservedBelow) {
    const top = y0 + 30;
    const rowHeight = (y1 - reservedBelow - top) / 2;
    const barHeight = clamp(rowHeight - 24, 10, 24);
    return [0, 1].map((index) => {
      const captionY = top + index * rowHeight + 8;
      return { captionY, barY: captionY + 10, barHeight };
    });
  }

  #drawTrueScale(snapshot, box) {
    const { values, text, units, symbol } = snapshot;
    const compact = box.x1 - box.x0 < 360;
    this.#panel(box, compact
      ? `มวลของ ${symbol} (สเกลจริง เริ่มจาก 0)`
      : `มวลของ ${symbol} เทียบกับองค์ประกอบ (สเกลจริง เริ่มจาก 0)`);

    const left = box.x0 + 12;
    const right = box.x1 - 12;
    const rows = this.#rows(box, 8);
    const bars = [
      { mass: values.totalMass, color: COLORS.total, label: `มวลรวมขององค์ประกอบ ${text.totalMass} ${units.totalMass}` },
      { mass: values.atomicMass, color: COLORS.atom, label: `มวลอะตอม ${text.atomicMass} ${units.atomicMass}` }
    ];
    bars.forEach((bar, index) => {
      const { captionY, barY, barHeight } = rows[index];
      const end = massToX(bar.mass, 0, values.totalMass, left, right);
      this.r.drawLabel(bar.label, left, captionY, {
        font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`,
        color: COLORS.text,
        align: 'left'
      });
      this.ctx.fillStyle = bar.color;
      this.ctx.fillRect(left, barY, end - left, barHeight);
    });
  }

  #drawMagnified(snapshot, box) {
    const ctx = this.ctx;
    const { values, text, units, isSingleNucleon } = snapshot;
    const compact = box.x1 - box.x0 < 360;
    const times = Math.round(1 / WINDOW_FRACTION);
    this.#panel(box, compact
      ? `ขยายปลายแถบ (1.2% สุดท้าย ≈ ${times} เท่า)`
      : `ขยายปลายด้านขวาของแถบ (แสดงเฉพาะ 1.2% สุดท้าย ขยายประมาณ ${times} เท่า)`);

    const left = box.x0 + 12;
    const right = box.x1 - 12;
    const from = values.totalMass * (1 - WINDOW_FRACTION);
    const rows = this.#rows(box, 30);
    const xOf = (mass) => massToX(mass, from, values.totalMass, left, right);
    const atomEnd = xOf(values.atomicMass);

    [
      { end: right, color: COLORS.total, label: 'มวลรวมขององค์ประกอบ' },
      { end: atomEnd, color: COLORS.atom, label: 'มวลอะตอม' }
    ].forEach((bar, index) => {
      const { captionY, barY, barHeight } = rows[index];
      this.r.drawLabel(bar.label, left, captionY, {
        font: `${compact ? 10.5 : 11}px ${FONT_UI}`,
        color: COLORS.text,
        align: 'left'
      });
      ctx.fillStyle = bar.color;
      ctx.fillRect(left, barY, Math.max(0, bar.end - left), barHeight);
      // Torn left edge: the bars continue to the left, outside the magnified window.
      ctx.fillStyle = COLORS.panel;
      for (let y = barY; y < barY + barHeight; y += 8) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + 5, y + 4);
        ctx.lineTo(left, y + 8);
        ctx.closePath();
        ctx.fill();
      }
    });

    const second = rows[1];
    const centerY = box.y1 - 17;
    if (isSingleNucleon) {
      this.r.drawLabel('มวลเท่ากันพอดี: Δm = 0', (left + right) / 2, centerY, {
        font: `bold ${compact ? 11 : 12}px ${FONT_UI}`,
        color: COLORS.defect
      });
      return;
    }

    // The missing mass: the gap between the end of the atomic mass and the total mass.
    ctx.fillStyle = COLORS.defectFill;
    ctx.fillRect(atomEnd, second.barY, right - atomEnd, second.barHeight);
    this.r.drawLine(atomEnd, rows[0].barY + rows[0].barHeight, atomEnd, second.barY + second.barHeight + 8, COLORS.defect, 1.4, [4, 3]);
    this.r.drawLine(right, rows[0].barY + rows[0].barHeight, right, second.barY + second.barHeight + 8, COLORS.defect, 1.4, [4, 3]);
    const arrowY = second.barY + second.barHeight + 5;
    if (right - atomEnd > 16) {
      this.r.drawArrow(atomEnd + 1, arrowY, right - 1, arrowY, COLORS.defect, 1.4, 5);
      this.r.drawArrow(right - 1, arrowY, atomEnd + 1, arrowY, COLORS.defect, 1.4, 5);
    }
    this.r.drawLabel(
      `Δm = ${text.massDefect} ${units.massDefect}  →  E = ${text.energy} ${units.energy}`,
      right,
      centerY + 2,
      { font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`, color: COLORS.defect, align: 'right' }
    );
  }
}
