/**
 * @file neutron-proton-explorer-ui.js
 * @description UI Adapter for SIM02 — the N–Z graph. Binds the markup in `index.html` (`#sim02`) to
 * `NeutronProtonExplorer`:
 *   - the isotope chips (keyboard and touch) and clicking a point on the graph,
 *   - the N = Z line toggle, the two views and the reset button,
 *   - the live readouts and the text description.
 * It defines no physics: every value and message comes from the application snapshot.
 * DOM is written with textContent / attributes only (never innerHTML), as in the other adapters.
 * There is no animation, so `prefers-reduced-motion` needs no special case.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { NeutronProtonPlotter, findPointAt } from '../canvas/neutron-proton-plotter.js';
import { NeutronProtonExplorer, STABLE_POINTS } from '../../application/neutron-proton-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';

const noBreak = (text) => text.replace(/ /g, '\u00A0');

export class NeutronProtonExplorerUIAdapter {
  /**
   * Wire SIM02 if its markup is present.
   * @param {Document} [root=document]
   * @returns {NeutronProtonExplorer | null} The explorer, or null when `#sim02` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('sim02');
    if (!host) return null;

    const canvas = host.querySelector('#sim02-canvas');
    const lineButton = host.querySelector('#sim02-line');
    const resetButton = host.querySelector('#sim02-reset');
    const viewButtons = [...host.querySelectorAll('[data-sim02-view]')];
    const description = host.querySelector('#sim02-description');

    // Created before the explorer, whose constructor reports the first snapshot.
    const picker = buildNuclidePicker(host.querySelector('#sim02-points'), {
      name: 'sim02-point',
      choices: STABLE_POINTS,
      onSelect: (id) => explorer.selectPoint(id)
    });

    const showSnapshot = (snapshot) => {
      picker.select(snapshot.selected.id);
      lineButton.setAttribute('aria-pressed', String(snapshot.showLine));
      for (const button of viewButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.sim02View === snapshot.view.id));
      }
      host.querySelectorAll('[data-sim02-value]').forEach((el) => {
        el.textContent = noBreak(snapshot.text[el.dataset.sim02Value]);
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `กราฟจำนวนนิวตรอนและโปรตอน: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new NeutronProtonPlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts, the data table and the description still work.
      console.warn('[NeutronProtonExplorer] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new NeutronProtonExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) {
      renderer.onResize = () => explorer.render();
      canvas.addEventListener('click', (event) => {
        const box = canvas.getBoundingClientRect();
        const position = { x: event.clientX - box.left, y: event.clientY - box.top };
        const id = findPointAt(explorer.getSnapshot(), plotter.size, position);
        if (id) explorer.selectPoint(id);
      });
    }

    lineButton.addEventListener('click', () => explorer.toggleLine());
    for (const button of viewButtons) {
      button.addEventListener('click', () => explorer.setView(button.dataset.sim02View));
    }
    resetButton.addEventListener('click', () => explorer.reset());

    return explorer;
  }
}
