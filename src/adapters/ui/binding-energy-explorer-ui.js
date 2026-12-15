/**
 * @file binding-energy-explorer-ui.js
 * @description UI Adapter for SIM01 — the binding-energy calculator. Binds the markup in
 * `index.html` (`#sim01`) to `BindingEnergyExplorer`:
 *   - the nuclide chips and the choice between equations (20.2a) and (20.2b),
 *   - the reset button,
 *   - the live readouts, the step-by-step calculation (KaTeX) and the text summary.
 * It defines no physics: every value, formula and message comes from the application snapshot.
 * DOM is written with textContent / attributes only (never innerHTML), as in the other adapters.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { BindingEnergyPlotter } from '../canvas/binding-energy-plotter.js';
import { KaTeXAdapter } from '../formula/katex-adapter.js';
import { BindingEnergyExplorer, NUCLIDE_CHOICES } from '../../application/binding-energy-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';

const noBreak = (text) => text.replace(/ /g, '\u00A0');

/** One step: its label above its formula, in the same box as the worked examples of the lesson. */
function buildStep(step, index) {
  const item = document.createElement('li');
  item.className = 'rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 min-w-0';
  item.dataset.sim01Step = step.id;

  const label = document.createElement('div');
  label.className = 'text-xs font-bold text-slate-600';
  label.textContent = `${index + 1}. ${step.labelTh}`;

  const formula = document.createElement('div');
  formula.className = 'text-sm text-slate-900 overflow-x-auto';
  formula.textContent = `\\[${step.latex}\\]`;

  item.append(label, formula);
  return item;
}

export class BindingEnergyExplorerUIAdapter {
  /**
   * Wire SIM01 if its markup is present.
   * @param {Document} [root=document]
   * @returns {BindingEnergyExplorer | null} The explorer, or null when `#sim01` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('sim01');
    if (!host) return null;

    const canvas = host.querySelector('#sim01-canvas');
    const stepList = host.querySelector('#sim01-steps');
    const source = host.querySelector('#sim01-source');
    const summary = host.querySelector('#sim01-summary');
    const resetButton = host.querySelector('#sim01-reset');
    const equationRadios = [...host.querySelectorAll('input[name="sim01-equation"]')];

    // Created before the explorer, whose constructor reports the first snapshot.
    const picker = buildNuclidePicker(host.querySelector('#sim01-nuclides'), {
      name: 'sim01-nuclide',
      choices: NUCLIDE_CHOICES,
      onSelect: (id) => explorer.selectNuclide(id)
    });

    const showSnapshot = (snapshot) => {
      picker.select(snapshot.nuclide.id);
      for (const radio of equationRadios) radio.checked = radio.value === snapshot.equationId;

      host.querySelectorAll('[data-sim01-value]').forEach((el) => {
        el.textContent = noBreak(snapshot.text[el.dataset.sim01Value]);
      });
      host.querySelectorAll('[data-sim01-unit]').forEach((el) => {
        el.textContent = snapshot.units[el.dataset.sim01Unit];
      });

      stepList.replaceChildren(...snapshot.steps.map(buildStep));
      KaTeXAdapter.renderAllMath(stepList);

      source.textContent = snapshot.sourceTh;
      summary.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `แผนภาพเปรียบเทียบมวล: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new BindingEnergyPlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts and the calculation still work.
      console.warn('[BindingEnergyExplorer] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new BindingEnergyExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();

    for (const radio of equationRadios) {
      radio.addEventListener('change', () => {
        if (radio.checked) explorer.selectEquation(radio.value);
      });
    }
    resetButton.addEventListener('click', () => explorer.reset());

    return explorer;
  }
}
