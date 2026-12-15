/**
 * @file main.js
 * @description Main application entry point for the Unit 20.1 Interactive Physics Learning Portal
 * (Nuclear Stability). Composition root: renders the worked examples, initialises section
 * navigation, sets up the global error boundary, initialises offline KaTeX formula rendering and
 * starts the SIM01 binding-energy calculator, the SIM02 N–Z graph, the INFO01 graph of binding
 * energy per nucleon, the PRA01 practice and the EXAM01 timed practice exam.
 * Conforms to Physics Learning Standard (v1.13.0).
 */

import { APP_CONFIG } from './shared/config.js';
import { ELECTRON_MASS_U, NEUTRON_MASS_U, PROTON_MASS_U, U_TO_MEV } from './shared/constants.js';

import { TabNavigatorAdapter } from './adapters/ui/tab-navigator.js';
import { WorkedExamplesUIAdapter } from './adapters/ui/worked-examples-ui.js';
import { ScrollRegionsAdapter } from './adapters/ui/scroll-regions.js';
import { BindingEnergyExplorerUIAdapter } from './adapters/ui/binding-energy-explorer-ui.js';
import { NeutronProtonExplorerUIAdapter } from './adapters/ui/neutron-proton-explorer-ui.js';
import { BindingCurveUIAdapter } from './adapters/ui/binding-curve-ui.js';
import { PracticeUIAdapter } from './adapters/ui/practice-ui.js';
import { TimedAssessmentUIAdapter } from './adapters/ui/timed-assessment-ui.js';
import { KaTeXAdapter } from './adapters/formula/katex-adapter.js';

setupErrorBoundary();

document.addEventListener('DOMContentLoaded', () => {
  console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
  console.log(
    `[Physics Constants] mp = ${PROTON_MASS_U} u, mn = ${NEUTRON_MASS_U} u, me = ${ELECTRON_MASS_U} u, 1 u = ${U_TO_MEV} MeV`
  );

  verifyKaTeXLoaded();

  try {
    // 1. Render worked examples from the Physics Domain
    WorkedExamplesUIAdapter.renderAll(document);

    // 2. Initialize section & tab navigation (Home first)
    TabNavigatorAdapter.init();

    // 3. Render all offline KaTeX mathematical expressions
    renderAllMathFormulas();

    // 4. Keep sideways-scrolling equations and tables reachable by keyboard (only while they overflow)
    ScrollRegionsAdapter.init();

    // 5. SIM01 — binding-energy calculator (last, so the learning content never depends on it)
    BindingEnergyExplorerUIAdapter.init(document);

    // 6. SIM02 — N–Z graph of stable nuclei (also independent of the learning content)
    NeutronProtonExplorerUIAdapter.init(document);

    // 7. INFO01 — binding energy per nucleon against mass number (also independent)
    BindingCurveUIAdapter.init(document);

    // 8. PRA01 — practice (20 questions) and 9. EXAM01 — timed practice exam. Each is independent,
    // so a failure in one cannot stop the other or anything above.
    initIsolated('PRA01 practice', () => PracticeUIAdapter.init(document));
    initIsolated('EXAM01 exam', () => TimedAssessmentUIAdapter.init(document));

    console.log('[Physics Portal] Unit 20.1 Nuclear Stability portal initialized successfully.');
  } catch (err) {
    console.error('[Physics Portal Error] Failed to initialize portal modules:', err);
  }
});

/** Run one optional feature; report its failure without letting it stop the rest of the portal. */
function initIsolated(label, init) {
  try {
    init();
  } catch (err) {
    console.error(`[Physics Portal Error] ${label} failed to start:`, err);
  }
}

function renderAllMathFormulas() {
  let attempts = 0;
  const maxAttempts = 20;

  const tryRender = () => {
    attempts++;
    if (typeof window.katex !== 'undefined') {
      KaTeXAdapter.renderAllMath(document.body);
    } else if (attempts < maxAttempts) {
      setTimeout(tryRender, 80);
    }
  };

  tryRender();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', () => {
      KaTeXAdapter.renderAllMath(document.body);
    });
  }
}

function verifyKaTeXLoaded() {
  if (typeof window.katex !== 'undefined') {
    console.log('[KaTeX Adapter] Local offline KaTeX engine loaded successfully.');
  } else {
    console.warn('[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...');
  }
}

function setupErrorBoundary() {
  window.addEventListener('error', (evt) => {
    console.error('[Global Error Boundary]', evt.message, evt.filename, evt.lineno);
  });

  window.addEventListener('unhandledrejection', (evt) => {
    console.error('[Unhandled Rejection Boundary]', evt.reason);
  });
}
