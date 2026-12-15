/**
 * @file explorer.test.js
 * @description Tests for the application services and the pure plotter geometry of Unit 20.1,
 * without a browser:
 *  - worked examples: the six examples of the lesson give the answers of the textbook;
 *  - SIM01: snapshots for every nuclide and both equations, steps, reset, unknown ids;
 *  - SIM02: the 16 points of table 20.1, regions, views, line toggle;
 *  - INFO01: the 22 points, the comparison of example 20.3, no invented nuclide;
 *  - plotters: coordinate mapping and hit testing.
 * Run with: node tests/explorer.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { buildWorkedExample, listWorkedExampleIds } from '../src/application/worked-examples.js';
import {
  BINDING_UNITS, BindingEnergyExplorer, DEFAULT_EQUATION_ID, DEFAULT_NUCLIDE_ID, EQUATIONS, NUCLIDE_CHOICES, buildBindingSnapshot
} from '../src/application/binding-energy-explorer.js';
import { DEFAULT_POINT_ID, NeutronProtonExplorer, STABLE_POINTS, VIEWS, describeRegion } from '../src/application/neutron-proton-explorer.js';
import { BindingCurveExplorer, COMPARISON_IDS, CURVE_POINTS, MOST_BOUND_BAND } from '../src/application/binding-curve-explorer.js';
import { ALL_NUCLIDES, STABLE_NUCLIDES, getNuclide } from '../src/physics/nuclide-data.js';
import { WINDOW_FRACTION, massToX, splitPanels } from '../src/adapters/canvas/binding-energy-plotter.js';
import * as npPlot from '../src/adapters/canvas/neutron-proton-plotter.js';
import * as curvePlot from '../src/adapters/canvas/binding-curve-plotter.js';

const SIZES = [{ width: 246, height: 420 }, { width: 316, height: 420 }, { width: 1070, height: 460 }];
/** Records what an explorer sends to its plotter and its listener. */
const recorder = () => {
  const drawn = [];
  const updates = [];
  return { drawn, updates, options: { plotter: { render: (s) => drawn.push(s) }, onUpdate: (s) => updates.push(s) } };
};

await run('Worked examples — answers of the textbook', {
  'the six examples are listed in the order of the lesson'() {
    assert.deepEqual([...listWorkedExampleIds()], ['deuteron', 'carbon-12', 'chlorine-35', 'manganese-55', 'iron-56', 'uranium-238']);
    assertThrows(() => buildWorkedExample('nickel-62'), RangeError, 'unknown example');
  },
  'the answers printed on the page are the answers of pages 121–129'() {
    const expected = {
      deuteron: ['0.002388', '2.22'], 'carbon-12': ['1.48', '10^{-11}', '92.16'], 'chlorine-35': ['298.2'],
      'manganese-55': ['482.1'], 'iron-56': ['8.79'], 'uranium-238': ['7.57']
    };
    for (const [id, parts] of Object.entries(expected)) {
      const { answer } = buildWorkedExample(id);
      for (const part of parts) assert.ok(answer.latex.includes(part), `${id}: "${answer.latex}" should contain ${part}`);
    }
  },
  'every example is complete: title, problem, given values, at least three steps'() {
    for (const id of listWorkedExampleIds()) {
      const example = buildWorkedExample(id);
      assert.equal(example.id, id);
      assert.ok(example.titleTh.length > 5 && example.problemTh.length > 20, id);
      assert.ok(example.given.length >= 3, `${id} given`);
      assert.ok(example.steps.length >= 3, `${id} steps`);
      for (const step of example.steps) assert.ok(step.labelTh && step.latex && !/NaN|undefined/.test(step.latex), `${id}: ${step.labelTh}`);
    }
  },
  'intermediate values follow the textbook (mass sums, mass defects)'() {
    const latexOf = (id) => buildWorkedExample(id).steps.map((s) => s.latex).join(' ');
    for (const text of ['2.013553', '2.015941', '0.002388']) assert.ok(latexOf('deuteron').includes(text), text);
    for (const text of ['12.098940', '0.098940']) assert.ok(latexOf('carbon-12').includes(text), text);
    assert.ok(latexOf('chlorine-35').includes('0.320142'));
    assert.ok(latexOf('manganese-55').includes('0.517527'));
    assert.ok(latexOf('iron-56').includes('0.528465'));
    assert.ok(latexOf('uranium-238').includes('1.934203'));
  }
});

await run('SIM01 — binding-energy calculator', {
  'starts at carbon-12 with equation (20.2a) and the values of example 20.1'() {
    const { drawn, updates, options } = recorder();
    const explorer = new BindingEnergyExplorer(options);
    const s = explorer.getSnapshot();
    assert.deepEqual([s.nuclide.id, s.equationId], [DEFAULT_NUCLIDE_ID, DEFAULT_EQUATION_ID]);
    assertClose(s.values.massDefect, 0.09894, 1e-9);
    assertClose(s.values.energy, 92.16261, 1e-8);
    assertClose(s.values.energyJoules, 1.478e-11, 1e-3);
    assert.deepEqual(s.text, {
      totalMass: '12.098940', atomicMass: '12.000000', massDefect: '0.098940', energy: '92.16', energyJoules: '1.48 × 10⁻¹¹', energyPerNucleon: '7.68'
    });
    assert.equal(drawn.length, 1);
    assert.equal(updates[0], s, 'plotter and page get the same snapshot');
  },
  'offers every nuclide with a mass, by mass number, and tells the two uranium-238 masses apart'() {
    assert.deepEqual(NUCLIDE_CHOICES.map((c) => c.id), ALL_NUCLIDES.map((n) => n.id));
    for (let i = 1; i < NUCLIDE_CHOICES.length; i += 1) assert.ok(NUCLIDE_CHOICES[i].A >= NUCLIDE_CHOICES[i - 1].A);
    const uranium = NUCLIDE_CHOICES.filter((c) => c.element === 'U');
    assert.deepEqual(uranium.map((c) => c.captionTh), ['238.050787 u', '238.050788 u']);
    assert.equal(new Set(NUCLIDE_CHOICES.map((c) => c.nameTh)).size, NUCLIDE_CHOICES.length, 'accessible names are unique');
  },
  'both equations agree for every nuclide, with positive binding energy except for hydrogen-1'() {
    for (const { id } of NUCLIDE_CHOICES) {
      const [a, b] = EQUATIONS.map((e) => buildBindingSnapshot(id, e.id));
      assertClose(a.values.totalMass, b.values.totalMass, 1e-12, id);
      assert.equal(a.text.energy, b.text.energy, id);
      if (id === 'H-1') continue;
      assert.ok(a.values.energy > 0, id);
      assertClose(a.values.energy, a.values.massDefect * 931.5, 1e-12, id);
      assertClose(a.values.energyPerNucleon * a.nuclide.A, a.values.energy, 1e-12, id);
    }
  },
  'hydrogen-1 is explained: one nucleon, so Δm = 0 and E = 0 (no −0.00, no NaN)'() {
    for (const { id: equation } of EQUATIONS) {
      const s = buildBindingSnapshot('H-1', equation);
      assert.equal(s.isSingleNucleon, true);
      assert.deepEqual([s.text.massDefect, s.text.energy, s.text.energyJoules, s.text.energyPerNucleon], ['0.000000', '0.00', '0', '0.00']);
      assert.match(s.summaryTh, /นิวคลีออนเพียง 1 นิวคลีออน/);
      for (const step of s.steps) assert.doesNotMatch(step.latex, /NaN|-0|undefined/);
    }
  },
  'the four steps name the chosen equation and use its masses'() {
    const a = buildBindingSnapshot('Fe-56', '20.2a');
    const b = buildBindingSnapshot('Fe-56', '20.2b');
    assert.deepEqual(a.steps.map((s) => s.id), ['total', 'mass-defect', 'energy', 'per-nucleon']);
    assert.ok(a.steps[0].latex.includes('1.007276') && a.steps[0].latex.includes('0.000549'));
    assert.ok(b.steps[0].latex.includes('1.007825') && !b.steps[0].latex.includes('0.000549'));
    assert.ok(a.steps[1].labelTh.includes('(20.2a)') && b.steps[1].labelTh.includes('(20.2b)'));
    assert.ok(b.steps[3].latex.includes('8.79'), 'E/A of example 20.3');
  },
  'selecting keeps the other choice; reset returns to the start; unknown ids throw and change nothing'() {
    const explorer = new BindingEnergyExplorer();
    explorer.selectEquation('20.2b');
    explorer.selectNuclide('U-238');
    assert.deepEqual([explorer.getSnapshot().nuclide.id, explorer.getSnapshot().equationId], ['U-238', '20.2b']);
    assert.equal(explorer.getSnapshot().text.energyPerNucleon, '7.57');
    const before = explorer.getSnapshot();
    assertThrows(() => explorer.selectNuclide('Ni-62'), RangeError, 'no mass in the sources');
    assertThrows(() => explorer.selectEquation('20.9'), RangeError, 'unknown equation');
    assert.equal(explorer.getSnapshot(), before);
    explorer.reset();
    assert.deepEqual([explorer.getSnapshot().nuclide.id, explorer.getSnapshot().equationId], ['C-12', '20.2a']);
    assert.deepEqual(explorer.getSnapshot().units, BINDING_UNITS);
  }
});

await run('SIM02 — N–Z explorer', {
  'the points are the 16 isotopes of table 20.1 with N = A − Z'() {
    assert.deepEqual(STABLE_POINTS.map((p) => p.id), STABLE_NUCLIDES.map((n) => n.id));
    for (const p of STABLE_POINTS) {
      const { Z, A } = getNuclide(p.id);
      assert.deepEqual([p.Z, p.N], [Z, A - Z]);
      assertClose(p.neutronProtonRatio, (A - Z) / Z, 1e-12);
    }
  },
  'the conclusions of pages 118–119 hold for the plotted data'() {
    for (const p of STABLE_POINTS) {
      if (p.Z > 20) assert.ok(p.N > p.Z, `${p.id}: N > Z`);
      else if (p.Z > 1) assert.ok(Math.abs(p.N - p.Z) <= 1, `${p.id}: N ≈ Z`);
      assert.ok(p.Z <= 83, `${p.id}: no stable nucleus above Z = 83`);
    }
  },
  'starts at carbon-12 with the N = Z line and the whole graph; the summary compares N with Z'() {
    const { drawn, updates, options } = recorder();
    const explorer = new NeutronProtonExplorer(options);
    const s = explorer.getSnapshot();
    assert.deepEqual([s.selected.id, s.showLine, s.view.id], [DEFAULT_POINT_ID, true, 'all']);
    assert.deepEqual({ ...s.limits }, { light: 20, stable: 83 });
    assert.match(s.summaryTh, /N เท่ากับ Z พอดี/);
    explorer.selectPoint('Bi-209');
    assert.deepEqual({ ...explorer.getSnapshot().text }, { name: 'บิสมัท-209', protons: '83', neutrons: '126', ratio: '1.52', region: 'Z > 20' });
    explorer.selectPoint('H-1');
    assert.match(explorer.getSnapshot().summaryTh, /N น้อยกว่า Z อยู่ 1/);
    assert.equal(drawn.length, 3);
    assert.equal(updates.length, 3);
  },
  'the enlarged view never hides the selected nucleus'() {
    const explorer = new NeutronProtonExplorer();
    explorer.selectPoint('Au-197');
    explorer.setView('light');
    assert.equal(explorer.getSnapshot().selected.id, DEFAULT_POINT_ID, 'gold is outside the view, so the default is shown');
    explorer.selectPoint('Cl-35');
    assert.equal(explorer.getSnapshot().view.id, 'light');
    explorer.selectPoint('Pb-208');
    assert.equal(explorer.getSnapshot().view.id, 'all', 'choosing a heavy nucleus returns to the whole graph');
  },
  'line toggle, reset and rejection of unknown values'() {
    const explorer = new NeutronProtonExplorer();
    explorer.toggleLine();
    assert.equal(explorer.getSnapshot().showLine, false);
    assertThrows(() => explorer.selectPoint('U-238'), RangeError, 'uranium-238 is not in table 20.1');
    assertThrows(() => explorer.setView('zoom'), RangeError, 'unknown view');
    assertThrows(() => describeRegion('x'), RangeError, 'unknown region');
    explorer.reset();
    assert.deepEqual([explorer.getSnapshot().showLine, explorer.getSnapshot().selected.id], [true, 'C-12']);
  }
});

await run('INFO01 — binding energy per nucleon', {
  '22 points by mass number: 21 calculated from masses and helium-4 given; nothing else'() {
    assert.equal(CURVE_POINTS.length, 22);
    assert.deepEqual(CURVE_POINTS.filter((p) => p.kind === 'given').map((p) => [p.id, p.energyPerNucleon]), [['He-4', 6.82]]);
    for (const p of CURVE_POINTS.filter((x) => x.kind === 'calculated')) {
      const { Z, A, atomicMassU } = getNuclide(p.id);
      const oracle = ((Z * 1.007276 + (A - Z) * 1.008665 + Z * 0.000549 - atomicMassU) * 931.5) / A;
      assertClose(p.energyPerNucleon, oracle, 1e-9, p.id);
    }
    for (const id of ['H-1', 'Ni-62', 'U-238-EX']) assert.ok(!CURVE_POINTS.some((p) => p.id === id), `${id} is not plotted`);
  },
  'the data agree with the text of page 127: the maximum is in A ≈ 55–70 and the deuteron has the smallest value'() {
    const sorted = [...CURVE_POINTS].sort((a, b) => b.energyPerNucleon - a.energyPerNucleon);
    assert.ok(sorted[0].A >= MOST_BOUND_BAND.from && sorted[0].A <= MOST_BOUND_BAND.to, sorted[0].id);
    assert.equal(sorted.at(-1).id, 'H-2');
    assert.deepEqual({ ...MOST_BOUND_BAND }, { from: 55, to: 70 });
  },
  'starts at iron-56 and compares it with uranium-238 (8.79 against 7.57 MeV/nucleon)'() {
    const s = new BindingCurveExplorer().getSnapshot();
    assert.equal(s.selected.id, 'Fe-56');
    assert.deepEqual([...COMPARISON_IDS], ['Fe-56', 'U-238']);
    assert.equal(s.text.energyPerNucleon, '8.79');
    assert.match(s.comparisonTh, /8\.79.*7\.57.*1801\.71.*492\.27/);
  },
  'potassium-39 uses the Owner-approved value (8.56 MeV/nucleon, decision R1-D01)'() {
    const k = CURVE_POINTS.find((p) => p.id === 'K-39');
    assert.deepEqual([k.energy.toFixed(2), k.energyPerNucleon.toFixed(2)], ['333.72', '8.56']);
  },
  'selecting, toggling the comparison and reset; a bad index throws and changes nothing'() {
    const { drawn, options } = recorder();
    const explorer = new BindingCurveExplorer(options);
    explorer.selectIndex(0);
    assert.equal(explorer.getSnapshot().selected.id, 'H-2');
    assert.match(explorer.getSnapshot().summaryTh, /น้อยกว่าช่วง 55–70/);
    explorer.toggleComparison();
    assert.equal(explorer.getSnapshot().showComparison, false);
    for (const bad of [-1, 22, 1.5, NaN, '3']) assertThrows(() => explorer.selectIndex(bad), RangeError, String(bad));
    assert.equal(explorer.getSnapshot().selected.id, 'H-2');
    explorer.reset();
    assert.deepEqual([explorer.getSnapshot().selected.id, explorer.getSnapshot().showComparison], ['Fe-56', true]);
    assert.equal(drawn.length, 4);
  }
});

await run('Plotters — geometry (pure functions)', {
  'SIM01: the true-scale bars start at zero and the magnified panel shows the last 1.2 % only'() {
    const { trueScale, magnified } = splitPanels(1070, 360);
    assert.ok(trueScale.y1 <= magnified.y0, 'the two panels do not overlap');
    assert.equal(massToX(0, 0, 12, 100, 500), 100);
    assert.equal(massToX(12, 0, 12, 100, 500), 500);
    assert.equal(massToX(6, 0, 12, 100, 500), 300);
    for (const { id } of NUCLIDE_CHOICES) {
      const { values } = buildBindingSnapshot(id, '20.2a');
      assert.ok(values.atomicMass >= values.totalMass * (1 - WINDOW_FRACTION), `${id}: the end of the atomic-mass bar is inside the magnified window`);
    }
  },
  'SIM02: every point of each view lies inside the plot and can be picked at its own position'() {
    const explorer = new NeutronProtonExplorer();
    for (const viewId of Object.keys(VIEWS)) {
      explorer.setView(viewId);
      const snapshot = explorer.getSnapshot();
      for (const size of SIZES) {
        const area = npPlot.plotArea(size.width, size.height);
        for (const point of snapshot.points.filter((p) => p.Z <= snapshot.view.maxZ)) {
          const at = npPlot.pointToCanvas(point, snapshot.view, area);
          assert.ok(at.x >= area.left && at.x <= area.right && at.y >= area.top && at.y <= area.bottom, `${point.id} inside`);
          assert.equal(npPlot.findPointAt(snapshot, size, at), point.id);
        }
      }
    }
    assert.equal(npPlot.findPointAt(explorer.getSnapshot(), SIZES[2], { x: -500, y: -500 }), null);
  },
  'SIM02: the axes increase to the right and upwards'() {
    const area = npPlot.plotArea(1070, 460);
    const low = npPlot.pointToCanvas({ Z: 1, N: 1 }, VIEWS.all, area);
    const high = npPlot.pointToCanvas({ Z: 80, N: 120 }, VIEWS.all, area);
    assert.ok(high.x > low.x && high.y < low.y);
  },
  'INFO01: every point lies inside the plot and can be picked at its own position'() {
    const snapshot = new BindingCurveExplorer().getSnapshot();
    for (const size of SIZES) {
      const area = curvePlot.plotArea(size.width, size.height);
      snapshot.points.forEach((point, index) => {
        assert.ok(point.A <= curvePlot.MAX_A && point.energyPerNucleon <= curvePlot.MAX_E);
        const at = curvePlot.pointToCanvas(point, area);
        assert.ok(at.x >= area.left && at.x <= area.right && at.y >= area.top && at.y <= area.bottom, `${point.id} inside`);
        assert.equal(curvePlot.findIndexAt(snapshot, size, at), index, point.id);
      });
    }
    assert.equal(curvePlot.findIndexAt(snapshot, SIZES[2], { x: -500, y: -500 }), -1);
  }
});
