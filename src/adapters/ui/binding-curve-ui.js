/**
 * @file binding-curve-ui.js
 * @description UI Adapter for INFO01 — binding energy per nucleon against mass number. Binds the
 * markup in `index.html` (`#info01`) to `BindingCurveExplorer`:
 *   - the slider, which steps through the nuclei in order of mass number, and clicking a point,
 *   - the comparison toggle (iron-56 and uranium-238) and the reset button,
 *   - the live readouts and the text description.
 * It defines no physics: every value and message comes from the application snapshot. The slider
 * limits come from the list of points, so the markup cannot drift from the model.
 * DOM is written with textContent / attributes only (never innerHTML), as in the other adapters.
 * There is no animation, so `prefers-reduced-motion` needs no special case.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { BindingCurvePlotter, findIndexAt } from '../canvas/binding-curve-plotter.js';
import { BindingCurveExplorer, CURVE_POINTS } from '../../application/binding-curve-explorer.js';

const noBreak = (text) => text.replace(/ /g, '\u00A0');

export class BindingCurveUIAdapter {
  /**
   * Wire INFO01 if its markup is present.
   * @param {Document} [root=document]
   * @returns {BindingCurveExplorer | null} The explorer, or null when `#info01` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('info01');
    if (!host) return null;

    const canvas = host.querySelector('#info01-canvas');
    const slider = host.querySelector('#info01-nuclide');
    const sliderLabel = host.querySelector('#info01-nuclide-label');
    const compareButton = host.querySelector('#info01-compare');
    const comparison = host.querySelector('#info01-comparison');
    const resetButton = host.querySelector('#info01-reset');
    const description = host.querySelector('#info01-description');

    slider.min = '0';
    slider.max = String(CURVE_POINTS.length - 1);
    slider.step = '1';

    const showSnapshot = (snapshot) => {
      slider.value = String(snapshot.index);
      slider.setAttribute('aria-valuetext', `${snapshot.text.name} เลขมวล ${snapshot.text.massNumber}`);
      sliderLabel.textContent = noBreak(`${snapshot.text.name} (A = ${snapshot.text.massNumber})`);
      compareButton.setAttribute('aria-pressed', String(snapshot.showComparison));
      comparison.textContent = snapshot.comparisonTh;
      comparison.classList.toggle('hidden', !snapshot.showComparison);

      host.querySelectorAll('[data-info01-value]').forEach((el) => {
        el.textContent = noBreak(snapshot.text[el.dataset.info01Value]);
      });
      host.querySelectorAll('[data-info01-unit]').forEach((el) => {
        el.textContent = snapshot.units[el.dataset.info01Unit];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute(
        'aria-label',
        `กราฟพลังงานยึดเหนี่ยวต่อนิวคลีออนกับเลขมวล: ${snapshot.summaryTh}` +
          (snapshot.showComparison ? ` · ${snapshot.comparisonTh}` : '')
      );
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new BindingCurvePlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts, the data table and the description still work.
      console.warn('[BindingCurve] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new BindingCurveExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) {
      renderer.onResize = () => explorer.render();
      canvas.addEventListener('click', (event) => {
        const box = canvas.getBoundingClientRect();
        const position = { x: event.clientX - box.left, y: event.clientY - box.top };
        const index = findIndexAt(explorer.getSnapshot(), plotter.size, position);
        if (index >= 0) explorer.selectIndex(index);
      });
    }

    slider.addEventListener('input', () => explorer.selectIndex(Number(slider.value)));
    compareButton.addEventListener('click', () => explorer.toggleComparison());
    resetButton.addEventListener('click', () => explorer.reset());

    return explorer;
  }
}
