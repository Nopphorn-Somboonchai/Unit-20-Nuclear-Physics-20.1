import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import * as constants from '../src/shared/constants.js';
import { getNuclide, GIVEN_BINDING_DATA } from '../src/physics/nuclide-data.js';
import { bindingEnergyMeV, massDefectFromHydrogen } from '../src/physics/nuclear-binding.js';
import { buildQuestion } from '../src/application/assessment-bank.js';
import { gradeAnswer } from '../src/application/assessment-rules.js';

test('learner-facing sources use the approved dataset', () => {
  const obsolete = /\b(?:931\.5|1\.660540|2\.997925|3(?:\.00)?e\+?8|1\.66e-27|6\.82|4\.00260[24]|238\.050787|7\.016005|13\.003354|16\.999134|26\.981538|38\.963710|54\.938048|55\.934935|83\.911497|109\.903008|113\.903361|181\.948206|196\.966570|208\.980401)\b|\b(?:1\.66|3\.00)\s*(?:×|\\times)|\b1\.6\s*(?:×|\\times)\s*10(?:⁻¹⁹|\^\{?-19)/u;
  const files = ['index.html', ...readdirSync('src', { recursive: true })
    .filter((file) => file.endsWith('.js')).map((file) => `src/${file}`)];
  const matches = files.flatMap((file) => {
    const match = readFileSync(file, 'utf8').match(obsolete);
    return match ? [`${file}: ${match[0]}`] : [];
  });
  assert.deepEqual(matches, []);
});

test('rounded constituent masses and energy conversions are consistent', () => {
  const { PROTON_MASS_U, ELECTRON_MASS_U, HYDROGEN_ATOM_MASS_U, U_TO_KG, SPEED_OF_LIGHT, ELEMENTARY_CHARGE, U_TO_MEV } = constants;
  assert.equal((PROTON_MASS_U + ELECTRON_MASS_U).toFixed(6), HYDROGEN_ATOM_MASS_U.toFixed(6));
  assert.equal(U_TO_MEV, 931.494);
  assert.ok(Math.abs(U_TO_KG * SPEED_OF_LIGHT ** 2 / (ELEMENTARY_CHARGE * 1e6) / U_TO_MEV - 1) <= 0.0002);
});

test('helium-4 comes from mass and N6 displays 7.07', () => {
  assert.equal(GIVEN_BINDING_DATA['He-4'], undefined);
  const { Z, A, atomicMassU } = getNuclide('He-4');
  assert.equal(atomicMassU, 4.002603);
  assert.equal((bindingEnergyMeV(massDefectFromHydrogen(Z, A, atomicMassU)) / A).toFixed(2), '7.07');
  assert.match(buildQuestion('N6', { mode: 'standard' }).stemTh, /7\.07/);
});

test('electron omission in an atomic-mass calculation is rejected', () => {
  const question = buildQuestion('N2', { mode: 'standard' });
  const { Z } = getNuclide(question.params.nuclide);
  const missingElectrons = question.expected - Z * constants.ELECTRON_MASS_U * constants.U_TO_MEV;
  assert.equal(question.tolerance, 0.01);
  assert.equal(gradeAnswer(question, String(missingElectrons)).status, 'incorrect');
});

test('zero tolerance grades exact numeric answers including zero', () => {
  const question = { type: 'numeric', expected: 1.23456789, tolerance: 0 };
  assert.equal(gradeAnswer(question, '1.23456789').status, 'correct');
  assert.equal(gradeAnswer(question, '1.23456788').status, 'incorrect');
  assert.equal(gradeAnswer({ ...question, expected: 0 }, '0').status, 'correct');
});
