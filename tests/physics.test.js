/**
 * @file physics.test.js
 * @description Physics Domain tests for Unit 20.1. Every test oracle of the implementation plan
 * (§7) is asserted here against `src/physics/nuclear-binding.js`. The textbook and teacher-manual
 * answers below are TEST FIXTURES: production code never contains them.
 *
 * Tolerances: mass defects ±1 × 10^-6 u, energies ±0.01 MeV or half a unit of the last digit the
 * textbook prints, whichever is named in the test.
 * Run with: node tests/physics.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import * as constants from '../src/shared/constants.js';
import {
  atomicMassFromBindingEnergy,
  bindingEnergyJoules,
  bindingEnergyMeV,
  bindingEnergyPerNucleon,
  constituentMass,
  hydrogenConstituentMass,
  massDefectFromBindingEnergy,
  massDefectFromBindingEnergyPerNucleon,
  massDefectFromConstituents,
  massDefectFromHydrogen,
  neutronNumber,
  nuclearMass,
  nucleonMass,
  stabilityRegion
} from '../src/physics/nuclear-binding.js';
import { getNuclide, GIVEN_BINDING_DATA } from '../src/physics/nuclide-data.js';
import {
  megaelectronvoltsToJoules,
  requireFiniteNumber,
  requireInteger,
  requireNonNegative,
  requirePositive
} from '../src/physics/units.js';

const near = (actual, expected, absolute, message) =>
  assert.ok(Math.abs(actual - expected) <= absolute, `${message}: expected ${expected} ± ${absolute}, received ${actual}`);

/** Δm, E and E/A of a listed nuclide with equation 20.2a or 20.2b. */
function solve(id, equation = '20.2a') {
  const { Z, A, atomicMassU } = getNuclide(id);
  const massDefect = equation === '20.2a'
    ? massDefectFromConstituents(Z, A, atomicMassU)
    : massDefectFromHydrogen(Z, A, atomicMassU);
  const energy = bindingEnergyMeV(massDefect);
  return { massDefect, energy, perNucleon: bindingEnergyPerNucleon(energy, A) };
}

await run('Constants — the Owner-approved values (D-03, D-03b)', {
  'every constant has the approved value'() {
    assert.equal(constants.PROTON_MASS_U, 1.007276);
    assert.equal(constants.NEUTRON_MASS_U, 1.008665);
    assert.equal(constants.ELECTRON_MASS_U, 0.000549);
    assert.equal(constants.HYDROGEN_ATOM_MASS_U, 1.007825);
    assert.equal(constants.U_TO_MEV, 931.5);
    assert.equal(constants.U_TO_KG, 1.66e-27);
    assert.equal(constants.SPEED_OF_LIGHT, 3.0e8);
    assert.equal(constants.ELEMENTARY_CHARGE, 1.602e-19);
    assertClose(constants.MEV_TO_JOULES, 1.602e-13, 1e-12);
    assert.ok(Object.isFrozen(constants.CONSTITUENT_MASSES_U) && Object.isFrozen(constants.HYDROGEN_MASSES_U));
  },
  'm_H equals m_p + m_e, so equations 20.2a and 20.2b agree for every nuclide'() {
    near(constants.PROTON_MASS_U + constants.ELECTRON_MASS_U, constants.HYDROGEN_ATOM_MASS_U, 1e-12, 'm_p + m_e');
    for (const id of ['H-2', 'C-12', 'Cl-35', 'Fe-56', 'U-238']) {
      near(solve(id, '20.2a').massDefect, solve(id, '20.2b').massDefect, 1e-9, id);
    }
  }
});

await run('Oracles — textbook examples 20.1–20.3 and the deuteron', {
  'deuteron: nuclear mass 2.013553 u, nucleons 2.015941 u, Δm 0.002388 u, E 2.22 MeV (pp.120–122)'() {
    const { Z, A, atomicMassU } = getNuclide('H-2');
    near(nuclearMass(Z, atomicMassU), 2.013553, 1e-9, 'nuclear mass');
    near(nucleonMass(Z, A), 2.015941, 1e-9, 'nucleon mass');
    near(nucleonMass(Z, A) - nuclearMass(Z, atomicMassU), 0.002388, 1e-6, 'Δm from the nuclear mass');
    near(solve('H-2').massDefect, 0.002388, 1e-6, 'Δm from equation 20.2a');
    near(solve('H-2').energy, 2.22, 0.005, 'E');
  },
  '1 u is equivalent to 1.492419e-10 J and 931.4945 MeV (p.121, with the constants printed there)'() {
    const joules = bindingEnergyJoules(1, { uToKg: 1.660540e-27, c: 2.997925e8 });
    assertClose(joules, 1.492419e-10, 1e-6, 'energy of 1 u in J');
    near(joules / 1.602177e-13, 931.4945, 0.001, 'energy of 1 u in MeV');
  },
  'example 20.1 carbon-12: 12.098940 u, Δm 0.098940 u, 92.16 MeV, 1.48e-11 J (pp.123–124)'() {
    near(constituentMass(6, 12), 12.098940, 1e-9, 'mass of the parts');
    const c12 = solve('C-12');
    near(c12.massDefect, 0.098940, 1e-6, 'Δm');
    near(c12.energy, 92.16, 0.01, 'E in MeV');
    near(bindingEnergyJoules(c12.massDefect), 1.48e-11, 0.005e-11, 'E in J with 1.66e-27 kg and 3e8 m/s');
  },
  'example 20.2 chlorine-35 and manganese-55 (p.125)'() {
    near(solve('Cl-35').massDefect, 0.320142, 1e-6, 'Cl Δm');
    near(solve('Cl-35').energy, 298.21227, 0.01, 'Cl E');
    near(solve('Mn-55').massDefect, 0.517527, 1e-6, 'Mn Δm');
    near(solve('Mn-55').energy, 482.0764, 0.01, 'Mn E');
  },
  'example 20.3 iron-56 and uranium-238 with equation 20.2b (pp.128–129)'() {
    near(hydrogenConstituentMass(26, 56) - 55.934935, 0.528465, 1e-6, 'Fe parts');
    near(solve('Fe-56', '20.2b').massDefect, 0.528465, 1e-6, 'Fe Δm');
    near(solve('Fe-56', '20.2b').perNucleon, 8.79, 0.005, 'Fe E/A');
    near(solve('U-238', '20.2b').massDefect, 1.934203, 1e-6, 'U Δm');
    near(solve('U-238', '20.2b').perNucleon, 7.57, 0.005, 'U E/A');
  }
});

await run('Oracles — exercise 20.1 and end-of-chapter problems 1–3', {
  'exercise 20.1 item 1: uranium-238 (238.050788 u)'() {
    const u = solve('U-238-EX');
    near(u.massDefect, 1.934202, 1e-6, 'Δm');
    near(u.energy, 1801.709, 0.001, 'E');
    near(u.perNucleon, 7.570206, 0.000002, 'E/A');
  },
  'exercise 20.1 item 2: calcium-40 (the manual misprints "10.367209 u"; the value used is 0.367209 u)'() {
    const ca = solve('Ca-40');
    near(ca.massDefect, 0.367209, 1e-6, 'Δm');
    near(ca.energy, 342.0552, 0.0001, 'E');
    near(ca.perNucleon, 8.551380, 0.000001, 'E/A');
  },
  'exercise 20.1 item 3: calcium-40 has the larger E/A although uranium-238 has the larger E'() {
    assert.ok(solve('Ca-40').perNucleon > solve('U-238-EX').perNucleon);
    assert.ok(solve('Ca-40').energy < solve('U-238-EX').energy);
  },
  'exercise 20.1 item 4: helium with 6.82 MeV/nucleon → Δm 0.029 u'() {
    const he = GIVEN_BINDING_DATA['He-4'];
    near(massDefectFromBindingEnergyPerNucleon(he.energyPerNucleonMeV, he.A), 0.029286, 1e-6, 'Δm');
  },
  'exercise 20.1 item 5 and problem 1 ก: lithium-7'() {
    const li = solve('Li-7');
    near(li.massDefect, 0.042130, 1e-6, 'Δm');
    near(li.energy, 39.244, 0.001, 'E');
    near(li.perNucleon, 5.606, 0.001, 'E/A');
  },
  'problem 1 ข: potassium-39 (Owner decision R1-D01: equation 20.2a with the electron masses included)'() {
    const k = solve('K-39');
    near(k.massDefect, 0.358265, 1e-6, 'Δm');
    near(k.energy, 333.72, 0.01, 'E');
    near(k.perNucleon, 8.56, 0.005, 'E/A');
    // The printed manual answer (0.347834 u) is the same sum with 19 electron masses left out.
    near(nucleonMass(19, 39) - 38.963710, 0.347834, 1e-6, 'cause of the manual value');
  },
  'problem 1 ค: cadmium-114'() {
    const cd = solve('Cd-114');
    near(cd.massDefect, 1.044129, 1e-6, 'Δm');
    near(cd.energy, 972.61, 0.01, 'E');
    near(cd.perNucleon, 8.53, 0.005, 'E/A');
  },
  'problem 2: nickel-60 with E = 526.80 MeV → atomic mass 59.930841 u'() {
    const ni = GIVEN_BINDING_DATA['Ni-60'];
    near(atomicMassFromBindingEnergy(ni.Z, ni.A, ni.energyMeV), 59.930841, 1e-6, 'atomic mass');
  },
  'problem 3: magnesium-24 with 8.26 MeV/nucleon → Δm 0.213 u'() {
    const mg = GIVEN_BINDING_DATA['Mg-24'];
    near(massDefectFromBindingEnergyPerNucleon(mg.energyPerNucleonMeV, mg.A), 0.213, 0.0005, 'Δm');
  },
  'hydrogen-1 (edge case): Δm is exactly 0 and E is exactly 0 with both equations'() {
    for (const equation of ['20.2a', '20.2b']) {
      const h = solve('H-1', equation);
      assert.deepEqual([h.massDefect, h.energy, h.perNucleon], [0, 0, 0], equation);
    }
  }
});

await run('Consistency — the functions agree with each other', {
  'atomic mass → E → atomic mass returns the same mass'() {
    for (const id of ['Li-7', 'K-39', 'Cd-114', 'Pb-208']) {
      const { Z, A, atomicMassU } = getNuclide(id);
      near(atomicMassFromBindingEnergy(Z, A, solve(id).energy), atomicMassU, 1e-9, id);
    }
  },
  'E → Δm and E/A → Δm invert equations 20.1b and 20.3b'() {
    const fe = solve('Fe-56');
    near(massDefectFromBindingEnergy(fe.energy), fe.massDefect, 1e-12, 'from E');
    near(massDefectFromBindingEnergyPerNucleon(fe.perNucleon, 56), fe.massDefect, 1e-12, 'from E/A');
  },
  'nucleon mass − nuclear mass equals equation 20.2a (the electron masses cancel)'() {
    for (const id of ['H-2', 'C-12', 'Fe-56']) {
      const { Z, A, atomicMassU } = getNuclide(id);
      near(nucleonMass(Z, A) - nuclearMass(Z, atomicMassU), solve(id).massDefect, 1e-9, id);
    }
  },
  'joules by E = Δm c² and by 1 MeV = 1.602e-13 J differ by less than 0.2% (rounded learning constants)'() {
    const c12 = solve('C-12');
    assertClose(bindingEnergyJoules(c12.massDefect), megaelectronvoltsToJoules(c12.energy), 0.002);
  },
  'a problem can replace the constants (decision D-03)'() {
    assert.equal(bindingEnergyMeV(2, 900), 1800);
    assertClose(bindingEnergyJoules(1, { uToKg: 2e-27, c: 1e8 }), 2e-11, 1e-12);
    near(massDefectFromHydrogen(1, 2, 2, { mH: 1.01, mn: 1.02 }), 0.03, 1e-12, 'own masses');
  }
});

await run('Stability regions — N = A − Z and the statements of pp.118–119', {
  'neutronNumber gives N = A − Z'() {
    assert.equal(neutronNumber(1, 1), 0);
    assert.equal(neutronNumber(6, 14), 8);
    assert.equal(neutronNumber(92, 238), 146);
  },
  'boundaries 19 / 20 / 21 / 83 / 84'() {
    assert.deepEqual([1, 19, 20, 21, 83, 84, 92].map(stabilityRegion),
      ['light', 'light', 'boundary', 'medium', 'medium', 'unstable', 'unstable']);
  }
});

await run('Invalid input is rejected, never corrected', {
  'Z and A must be integers with 1 ≤ Z ≤ A'() {
    for (const fn of [neutronNumber, constituentMass, hydrogenConstituentMass, nucleonMass]) {
      assertThrows(() => fn(0, 4), RangeError, 'Z = 0');
      assertThrows(() => fn(-1, 4), RangeError, 'Z < 0');
      assertThrows(() => fn(5, 4), RangeError, 'A < Z');
      assertThrows(() => fn(1.5, 4), TypeError, 'fractional Z');
      assertThrows(() => fn(2, NaN), TypeError, 'NaN A');
      assertThrows(() => fn('2', 4), TypeError, 'string Z');
    }
    for (const bad of [0, -3]) assertThrows(() => stabilityRegion(bad), RangeError, `region ${bad}`);
    for (const bad of [1.5, NaN, null, '20']) assertThrows(() => stabilityRegion(bad), TypeError, `region ${bad}`);
  },
  'masses must be positive numbers'() {
    for (const fn of [massDefectFromConstituents, massDefectFromHydrogen]) {
      assertThrows(() => fn(6, 12, 0), RangeError, 'zero mass');
      assertThrows(() => fn(6, 12, -12), RangeError, 'negative mass');
      assertThrows(() => fn(6, 12, undefined), TypeError, 'missing mass');
      assertThrows(() => fn(6, 12, Infinity), TypeError, 'infinite mass');
    }
    assertThrows(() => massDefectFromConstituents(6, 12, 12, { mp: 1, mn: 1, me: 0 }), RangeError, 'zero electron mass');
    assertThrows(() => massDefectFromConstituents(6, 12, 12, { mp: 1, mn: 1 }), TypeError, 'missing electron mass');
    assertThrows(() => nuclearMass(6, 0.001), RangeError, 'lighter than its electrons');
    assertThrows(() => nuclearMass(0, 12), RangeError, 'Z = 0');
  },
  'energies and mass defects must not be negative; A must be at least 1'() {
    assertThrows(() => bindingEnergyMeV(-0.1), RangeError, 'negative Δm');
    assertThrows(() => bindingEnergyJoules(-0.1), RangeError, 'negative Δm (J)');
    assertThrows(() => bindingEnergyMeV('0.1'), TypeError, 'string Δm');
    assertThrows(() => bindingEnergyMeV(0.1, 0), RangeError, 'zero conversion factor');
    assertThrows(() => bindingEnergyPerNucleon(10, 0), RangeError, 'A = 0');
    assertThrows(() => bindingEnergyPerNucleon(-1, 4), RangeError, 'negative E');
    assertThrows(() => massDefectFromBindingEnergy(-5), RangeError, 'negative E');
    assertThrows(() => massDefectFromBindingEnergyPerNucleon(7, 0), RangeError, 'A = 0');
    assertThrows(() => massDefectFromBindingEnergyPerNucleon(7, 2.5), TypeError, 'fractional A');
    assertThrows(() => atomicMassFromBindingEnergy(1, 1, 1e6), RangeError, 'energy above the whole mass');
  },
  'the guards reject non-numbers instead of coercing them'() {
    for (const bad of [NaN, Infinity, '5', null, undefined]) {
      for (const guard of [requireFiniteNumber, requirePositive, requireNonNegative, requireInteger, megaelectronvoltsToJoules]) {
        assertThrows(() => guard(bad, 'x'), TypeError, `${guard.name}(${String(bad)})`);
      }
    }
    assertThrows(() => requirePositive(0, 'x'), RangeError, 'zero');
    assertThrows(() => requireNonNegative(-1, 'x'), RangeError, 'negative');
    assertThrows(() => requireInteger(1.5, 'x'), TypeError, 'fraction');
    assert.equal(requireNonNegative(0, 'x'), 0);
  }
});
