/**
 * @file integration.test.js
 * @description Static integration checks for the 20.1 project (no browser needed):
 *  - Domain-Centric Architecture: layers import only downwards; physics/application have no
 *    DOM / Canvas / localStorage / network / KaTeX code.
 *  - Every relative import resolves to an existing file that exports the imported name.
 *  - No Unit 19.3 residue in src/ or index.html (u19_3_ keys, de Broglie / Davisson–Germer / double-slit code).
 *  - index.html: unique ids, handler arguments valid, ARIA references resolve, worked-example
 *    placeholders exist, PART A–D content present, static tables equal the physics data.
 *  - Dependency freeze: package.json adds nothing beyond the approved 19.3 set.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run, assert } from './helpers/harness.js';
import { APP_CONFIG, ASSESSMENT_SETTINGS, STORAGE_NAMESPACE } from '../src/shared/config.js';
import { SECTION_IDS, LEARN_TAB_IDS } from '../src/adapters/ui/tab-navigator.js';
import { listWorkedExampleIds } from '../src/application/worked-examples.js';
import { BINDING_UNITS, BindingEnergyExplorer, EQUATIONS } from '../src/application/binding-energy-explorer.js';
import { NeutronProtonExplorer, STABLE_POINTS } from '../src/application/neutron-proton-explorer.js';
import { BindingCurveExplorer, CURVE_POINTS } from '../src/application/binding-curve-explorer.js';
import { STABLE_NUCLIDES } from '../src/physics/nuclide-data.js';
import { ELECTRON_MASS_U, NEUTRON_MASS_U, PROTON_MASS_U } from '../src/shared/constants.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const read = (path) => readFileSync(path, 'utf8');

function listJsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listJsFiles(full) : full.endsWith('.js') ? [full] : [];
  });
}

/** Remove block comments and whole-line `//` comments so prose cannot trigger code checks. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const sourceFiles = listJsFiles(SRC);
const layerOf = (file) => relative(SRC, file).split(sep)[0];
const html = read(join(ROOT, 'index.html'));

/** Parse `import ... from '<spec>'` statements (static imports only). */
function parseImports(source) {
  const imports = [];
  const pattern = /import\s+(?:([\w*\s{},]+?)\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const names = match[1]
      ? [...match[1].matchAll(/\b([A-Za-z_$][\w$]*)\b(?:\s+as\s+[\w$]+)?/g)]
          .map((m) => m[1])
          .filter((n) => n !== 'as')
      : [];
    imports.push({ spec: match[2], names, clause: match[1] ?? '' });
  }
  return imports;
}

function exportedNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/export\s+(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    m[1].split(',').forEach((part) => names.add(part.trim().split(/\s+as\s+/).pop()));
  }
  return names;
}

const ALLOWED_LAYER_IMPORTS = {
  shared: [],
  physics: ['shared', 'physics'],
  utils: ['shared', 'utils'],
  application: ['shared', 'physics', 'utils', 'application'],
  adapters: ['shared', 'physics', 'utils', 'application', 'adapters'],
  'main.js': ['shared', 'physics', 'utils', 'application', 'adapters']
};

function idsIn(markup) {
  return [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

function sectionMarkup(id) {
  const start = html.indexOf(`<section id="${id}"`);
  assert.ok(start >= 0, `section ${id} exists`);
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
}

function panelMarkup(id) {
  const start = html.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `panel ${id} exists`);
  const afterTag = html.indexOf('>', start) + 1;
  const candidates = [
    html.indexOf('<div id="learn-tab-', afterTag), // next panel
    html.indexOf('<!-- References -->', afterTag), // references block after the last panel
    html.indexOf('</section>', afterTag)
  ].filter((index) => index > 0);
  return html.slice(start, Math.min(...candidates));
}

await run('Architecture — layering and purity', {
  'source tree has the expected layers and no leftover 19.3 modules'() {
    const layers = new Set(sourceFiles.map(layerOf));
    for (const layer of ['shared', 'physics', 'utils', 'application', 'adapters', 'main.js']) {
      assert.ok(layers.has(layer), `layer ${layer} present`);
    }
    const expected = {
      physics: ['nuclear-binding.js', 'nuclide-data.js', 'units.js'],
      application: [
        'assessment-bank.js', 'assessment-rules.js', 'binding-curve-explorer.js', 'binding-energy-explorer.js', 'neutron-proton-explorer.js',
        'nuclide-format.js', 'practice-session.js', 'timed-assessment.js', 'worked-examples.js'
      ]
    };
    for (const [layer, files] of Object.entries(expected)) assert.deepEqual(readdirSync(join(SRC, layer)).sort(), files, `files of src/${layer}`);
  },
  'imports only point downwards through the layers'() {
    for (const file of sourceFiles) {
      const layer = layerOf(file);
      const allowed = ALLOWED_LAYER_IMPORTS[layer];
      assert.ok(allowed, `unknown layer for ${relative(ROOT, file)}`);
      for (const { spec } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = layerOf(resolve(dirname(file), spec));
        assert.ok(
          allowed.includes(target),
          `${relative(ROOT, file)} (${layer}) must not import from ${target} via "${spec}"`
        );
      }
    }
  },
  'physics, application, utils and shared contain no DOM / Canvas / storage / network / KaTeX code'() {
    const forbidden = [
      /\bdocument\b/, /\bwindow\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\b/,
      /\bCanvas\w*/, /\bgetContext\b/, /\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bkatex\b/i,
      /\binnerHTML\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bMath\.random\b/, /\bDate\.now\b/
    ];
    for (const file of sourceFiles.filter((f) => ['physics', 'application', 'utils', 'shared'].includes(layerOf(f)))) {
      const code = stripComments(read(file));
      for (const pattern of forbidden) {
        assert.doesNotMatch(code, pattern, `${relative(ROOT, file)} must not use ${pattern}`);
      }
    }
  },
  'every relative import resolves and every imported name is exported'() {
    for (const file of sourceFiles) {
      for (const { spec, names, clause } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(dirname(file), spec);
        assert.ok(existsSync(target), `${relative(ROOT, file)}: import "${spec}" does not resolve`);
        if (clause.includes('{')) {
          const exported = exportedNames(read(target));
          const braces = clause.slice(clause.indexOf('{') + 1, clause.indexOf('}'));
          for (const raw of braces.split(',').map((s) => s.trim()).filter(Boolean)) {
            const name = raw.split(/\s+as\s+/)[0];
            assert.ok(exported.has(name), `${relative(ROOT, file)}: "${name}" is not exported by ${spec}`);
          }
        }
        assert.ok(Array.isArray(names));
      }
    }
  },
  'no source file is orphaned: every module is reachable from src/main.js'() {
    const seen = new Set();
    const visit = (file) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const { spec } of parseImports(read(file))) {
        if (spec.startsWith('.')) visit(resolve(dirname(file), spec));
      }
    };
    visit(join(SRC, 'main.js'));
    for (const file of sourceFiles) {
      assert.ok(seen.has(file), `${relative(ROOT, file)} is not imported by anything`);
    }
  }
});

await run('Unit 19.3 residue — nothing carried over', {
  'no u19_3_ key or 19.3-only identifier remains in source code'() {
    const stale = [
      /u19_\d_/, /de[\s-]?broglie/i, /davisson/i, /double[\s-]?slit/i, /wave[\s–-]?particle/i, /planck/i, /wavelength/i, /photon/i,
      /photoelectric/i, /เดอบรอยล์|ทวิภาวะ|โฟตอน|ความยาวคลื่น/
    ];
    for (const file of sourceFiles) {
      const source = read(file);
      for (const pattern of stale) assert.doesNotMatch(source, pattern, `${relative(ROOT, file)} still contains ${pattern}`);
    }
    for (const pattern of stale) assert.doesNotMatch(html, pattern, `index.html still contains ${pattern}`);
    assert.doesNotMatch(html, /บทที่ 19|19\.[123]\b/, 'index.html still refers to chapter 19');
  },
  'index.html has no Firebase/auth; inputs and canvases sit only in the interactive sections'() {
    assert.doesNotMatch(html, /firebase|cloud\s*functions|signInWith|getAuth/i);
    // Canvases live ONLY inside #sec-simulations (P02); text fields, sliders and radios live ONLY
    // inside #sec-simulations (P02), #sec-practice and #sec-exam (P03).
    const outsideSimulations = html.replace(sectionMarkup('sec-simulations'), '');
    assert.doesNotMatch(outsideSimulations, /<canvas\b/i, 'the only canvases on the page are SIM01, SIM02 and INFO01');
    const outsideInteractive = ['sec-simulations', 'sec-practice', 'sec-exam']
      .reduce((rest, id) => rest.replace(sectionMarkup(id), ''), html);
    assert.doesNotMatch(outsideInteractive, /<form\b|<input\b|<textarea\b|<select\b/i, 'inputs only in the simulation, practice and exam sections');
    assert.doesNotMatch(html, /<form\b|<textarea\b|<select\b/i, 'no form, textarea or select anywhere: fields are plain inputs handled by the adapters');
  },
  'index.html loads only local scripts (no CDN JavaScript)'() {
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(scripts.length >= 3);
    for (const src of scripts) {
      assert.ok(src.startsWith('./'), `script "${src}" must be a local file`);
    }
    assert.ok(scripts.includes('./dist/bundle.js'));
    assert.ok(scripts.some((s) => s.includes('vendor/katex/katex.min.js')));
  }
});

await run('Project identity', {
  'config, package.json and page identify Unit 20.1'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.equal(pkg.name, 'unit-20-nuclear-physics-20.1');
    assert.equal(APP_CONFIG.projectName, 'Unit-20-Nuclear-Physics-20.1');
    assert.equal(pkg.version, '0.1.0');
    assert.equal(APP_CONFIG.version, '0.1.0');
    assert.equal(APP_CONFIG.sectionNumber, '20.1');
    assert.equal(APP_CONFIG.standardVersion, 'v1.13.0');
    assert.equal(STORAGE_NAMESPACE, 'u20_1_');
    assert.match(html, /<title>[^<]*20\.1[^<]*<\/title>/);
    assert.match(html, /เสถียรภาพของนิวเคลียส/);
    assert.doesNotMatch(JSON.stringify(pkg), /broglie|davisson|19\.3/i);
    const lock = JSON.parse(read(join(ROOT, 'package-lock.json')));
    assert.deepEqual([lock.name, lock.version, lock.packages[''].name], [pkg.name, pkg.version, pkg.name]);
  },
  'course metadata (Owner-confirmed D06): semester 2 and course code ว33206 agree across page, config and README'() {
    assert.equal(APP_CONFIG.courseCode, 'ว33206');
    assert.match(html, /ว33206 ฟิสิกส์ 6 \| ภาคเรียนที่ 2/);
    assert.match(html, /รายวิชา ฟิสิกส์ 6 รหัสวิชา ว33206/);
    assert.match(read(join(ROOT, 'README.md')), /ว33206[^\n]*ภาคเรียนที่ 2/);
    assert.doesNotMatch(html, /ภาคเรียนที่ 1/);
  },
  'dependency freeze: no dependency beyond the approved 19.3 set'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@tailwindcss/cli', 'katex', 'tailwindcss']);
    assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['@e2e-dev/web', 'e2e', 'esbuild']);
  },
  'every file named in the npm test script exists'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    const files = [...pkg.scripts.test.matchAll(/node\s+(\S+)/g)].map((m) => m[1]);
    assert.ok(files.length >= 4);
    for (const file of files) assert.ok(existsSync(join(ROOT, file)), `${file} listed in npm test must exist`);
  },
  'feature flags: learning (P01), simulations (P02), practice and exam (P03) are all available'() {
    assert.deepEqual({ ...APP_CONFIG.features.learning }, { available: true, phase: 'P01' });
    assert.deepEqual({ ...APP_CONFIG.features.simulations }, { available: true, phase: 'P02' });
    assert.deepEqual({ ...APP_CONFIG.features.practice }, { available: true, phase: 'P03' });
    assert.deepEqual({ ...APP_CONFIG.features.exam }, { available: true, phase: 'P03' });
    assert.ok(Object.isFrozen(APP_CONFIG.features));
  },
  'P03 baseline values in the config match the directive (20 practice questions, 5 exam questions, 10 points, 15 minutes, pass 60%, ±3%)'() {
    assert.equal(APP_CONFIG.minRollNumber, 1);
    assert.equal(APP_CONFIG.maxRollNumber, 40);
    assert.equal(APP_CONFIG.numericAnswerTolerance, 0.03);
    assert.deepEqual(
      { ...APP_CONFIG.exam },
      { durationMinutes: 15, totalQuestions: 5, maxScore: 10, scorePerQuestion: 2, passingScore: 6, tolerancePercent: 3.0 }
    );
    assert.equal(ASSESSMENT_SETTINGS.practiceQuestionCount, 20);
    assert.equal(ASSESSMENT_SETTINGS.practiceCategories, 3);
    assert.equal(ASSESSMENT_SETTINGS.examConceptQuestions + ASSESSMENT_SETTINGS.examCalculationQuestions, APP_CONFIG.exam.totalQuestions);
    assert.ok(Object.isFrozen(ASSESSMENT_SETTINGS));
  }
});

await run('index.html — structure, handlers and accessibility', {
  'ids are unique'() {
    const ids = idsIn(html);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual([...new Set(duplicates)], [], 'duplicate ids found');
  },
  'a section with a focusable h2 exists for every navigation target'() {
    assert.deepEqual([...SECTION_IDS], ['home', 'learn', 'simulations', 'practice', 'exam']);
    for (const id of SECTION_IDS) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `sec-${id} needs <h2 tabindex="-1">`);
    }
  },
  'tabs and panels pair up with matching ARIA references'() {
    assert.deepEqual([...LEARN_TAB_IDS], ['part-a', 'part-b', 'part-c', 'part-d']);
    for (const key of LEARN_TAB_IDS) {
      const tab = html.match(new RegExp(`<button[^>]*id="btn-tab-${key}"[^>]*>`));
      assert.ok(tab, `tab button btn-tab-${key}`);
      assert.match(tab[0], /role="tab"/);
      assert.match(tab[0], new RegExp(`aria-controls="learn-tab-${key}"`));
      assert.match(tab[0], /aria-selected="(true|false)"/);
      const panel = html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`));
      assert.ok(panel, `panel learn-tab-${key}`);
      assert.match(panel[0], /role="tabpanel"/);
      assert.match(panel[0], new RegExp(`aria-labelledby="btn-tab-${key}"`));
    }
    assert.match(html, /role="tablist"/);
  },
  'initial state shows PART A only (selected tab matches visible panel)'() {
    assert.match(html.match(/<button[^>]*id="btn-tab-part-a"[^>]*>/)[0], /aria-selected="true"/);
    assert.doesNotMatch(html.match(/<div[^>]*id="learn-tab-part-a"[^>]*>/)[0], /\bhidden\b/);
    for (const key of ['part-b', 'part-c', 'part-d']) {
      assert.match(html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`))[0], /\bhidden\b/);
    }
  },
  'inline handlers call registered functions with valid arguments'() {
    const registered = new Set(['showSection', 'switchLearnTab', 'openLearnPart', 'toggleMobileMenu']);
    const handlers = [...html.matchAll(/onclick="(\w+)\(([^)]*)\)"/g)];
    assert.ok(handlers.length > 15);
    for (const [, fn, rawArg] of handlers) {
      assert.ok(registered.has(fn), `onclick calls unregistered function ${fn}`);
      const arg = rawArg.replace(/['"]/g, '');
      if (fn === 'showSection') assert.ok(SECTION_IDS.includes(arg), `showSection('${arg}') is not a section`);
      if (fn === 'switchLearnTab' || fn === 'openLearnPart') {
        assert.ok(LEARN_TAB_IDS.includes(arg), `${fn}('${arg}') is not a tab`);
      }
    }
  },
  'data-nav-target values, aria-controls and aria-labelledby all resolve'() {
    const ids = new Set(idsIn(html));
    for (const [, target] of html.matchAll(/data-nav-target="([^"]+)"/g)) {
      assert.ok(SECTION_IDS.includes(target), `data-nav-target="${target}" is not a section`);
    }
    for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
      assert.ok(ids.has(ref), `ARIA reference "${ref}" has no matching id`);
    }
  },
  'header buttons have unique ids'() {
    assert.equal((html.match(/id="btn-header-home"/g) ?? []).length, 1);
    assert.equal((html.match(/id="btn-mobile-home"/g) ?? []).length, 1);
    assert.match(html, /id="btn-mobile-menu"[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/);
  },
  'skip link, main landmark, lang and viewport are present'() {
    assert.match(html, /<html lang="th">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /<a href="#main-content" class="skip-link">/);
    assert.match(html, /<main id="main-content"/);
  },
  'skip link does not rely on sr-only (Font Awesome CDN ships an unlayered .sr-only that defeats focus:not-sr-only)'() {
    const skipLink = html.match(/<a href="#main-content"[^>]*>/)[0];
    assert.doesNotMatch(skipLink, /sr-only/);
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\.skip-link\s*\{[^}]*position:\s*absolute/);
    assert.match(css, /\.skip-link:focus\s*\{[^}]*top:\s*0\.5rem/);
  },
  'sideways-scrolling equations and tables are keyboard-reachable only while they overflow (STB-04)'() {
    const adapterPath = join(SRC, 'adapters', 'ui', 'scroll-regions.js');
    assert.ok(existsSync(adapterPath), 'scroll-regions adapter exists in the UI adapter layer');
    const adapter = stripComments(read(adapterPath));
    // Targets both kinds of scroller found in the page, gives a name + role, and is conditional on overflow.
    assert.match(adapter, /\.overflow-x-auto,\s*\.katex-display/);
    assert.match(adapter, /setAttribute\('tabindex',\s*'0'\)/);
    assert.match(adapter, /setAttribute\('role',\s*role\)/);
    assert.match(adapter, /setAttribute\('aria-label',\s*label\)/);
    assert.match(adapter, /scrollWidth\s*-\s*element\.clientWidth\s*>/);
    assert.match(adapter, /removeAttribute\('tabindex'\)/, 'access is removed again when content stops overflowing');
    // Must not observe the attributes it writes (no self-triggering loop).
    assert.match(adapter, /attributeFilter:\s*\['class',\s*'hidden'\]/);
    // Wired from the composition root; the page itself carries no permanent tab stop on scroll wrappers.
    assert.match(stripComments(read(join(SRC, 'main.js'))), /ScrollRegionsAdapter\.init\(\)/);
    assert.doesNotMatch(html, /overflow-x-auto[^"]*"[^>]*tabindex/);
    // Visible focus indicator that is not clipped by an overflow ancestor.
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\[data-scroll-region\]:focus-visible\s*\{[^}]*outline:\s*3px solid[^}]*outline-offset:\s*-3px/);
  },
  'every image-like SVG with meaning has a text alternative and icons are hidden from AT'() {
    for (const svg of html.matchAll(/<svg\b[^>]*>/g)) {
      const tag = svg[0];
      assert.ok(/role="img"/.test(tag) || /aria-hidden="true"/.test(tag), `svg without role/aria-hidden: ${tag.slice(0, 80)}`);
      if (/role="img"/.test(tag)) assert.match(tag, /aria-label="[^"]{10,}"/);
    }
    for (const icon of html.matchAll(/<i class="fa-[^"]*"([^>]*)>/g)) {
      assert.match(icon[1], /aria-hidden="true"/, 'decorative Font Awesome icon needs aria-hidden');
    }
  },
  'data tables have captions and scoped header cells'() {
    const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
    assert.ok(tables.length >= 3);
    for (const table of tables) {
      assert.match(table, /<caption\b/);
      assert.match(table, /<th scope="col"/);
    }
  }
});

await run('index.html — learning content (PART A–D)', {
  'every worked-example placeholder maps to a registered example and each example is used once'() {
    const used = [...html.matchAll(/data-worked-example="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(used, [...listWorkedExampleIds()], 'the six examples in the order of the lesson');
  },
  'examples sit in the right parts: PART C has the deuteron case and examples 20.1–20.2, PART D has example 20.3'() {
    const c = panelMarkup('learn-tab-part-c');
    for (const id of ['deuteron', 'carbon-12', 'chlorine-35', 'manganese-55']) assert.match(c, new RegExp(`data-worked-example="${id}"`));
    const d = panelMarkup('learn-tab-part-d');
    for (const id of ['iron-56', 'uranium-238']) assert.match(d, new RegExp(`data-worked-example="${id}"`));
  },
  'the five learning objectives and the 5 hours of the teacher manual are on the home page'() {
    const home = sectionMarkup('sec-home');
    for (const text of [
      'ใช้เวลาเรียนประมาณ 5 ชั่วโมง', 'อธิบายธรรมชาติของแรงนิวเคลียร์', 'ความสัมพันธ์ระหว่างแรงนิวเคลียร์กับเสถียรภาพของนิวเคลียส',
      'ความสัมพันธ์ระหว่างพลังงานยึดเหนี่ยวกับส่วนพร่องมวล', 'คำนวณพลังงานยึดเหนี่ยวและพลังงานยึดเหนี่ยวต่อนิวคลีออน',
      'ความสัมพันธ์ระหว่างพลังงานยึดเหนี่ยวกับเสถียรภาพของนิวเคลียส'
    ]) assert.ok(home.includes(text), `home page should contain "${text}"`);
  },
  'PART A covers nucleons, nuclear symbols, isotopes, the unit u and the bridge to PART B'() {
    const a = panelMarkup('learn-tab-part-a');
    for (const text of ['นิวคลีออน (nucleon)', 'เลขอะตอม', 'เลขมวล', 'A = Z + N', 'ไอโซโทป', '1.660540', 'โปรเทียม', 'ดิวเทอรอน', 'ทริทอน', 'IUPAC']) {
      assert.ok(a.includes(text), `PART A should mention "${text}"`);
    }
    assert.match(a, /openLearnPart\('part-b'\)/);
  },
  'PART B covers the nuclear force, its history, stable nuclei, the N–Z conclusions and six misconceptions'() {
    const b = panelMarkup('learn-tab-part-b');
    for (const text of ['แรงนิวเคลียร์ (nuclear force)', 'พ.ศ. 2462', 'พ.ศ. 2475', 'พ.ศ. 2478', 'ไม่ขึ้นกับประจุและมวล', 'very short-range force',
      'ไม่ส่งผลต่ออิเล็กตรอน', 'ประมาณ 270 ชนิด', 'stable nucleus', 'belt of stability', 'r = aA^{1/3}']) {
      assert.ok(b.includes(text), `PART B should contain "${text}"`);
    }
    assert.equal((b.match(/ความเข้าใจคลาดเคลื่อน<\/div>/g) ?? []).length, 6, 'six misconception pairs from the teacher manual');
    assert.equal((b.match(/แนวคิดที่ถูกต้อง<\/div>/g) ?? []).length, 6, 'each with its correction');
  },
  'PART C covers the definition, mass defect, equations 20.1a–20.2b, the origin of 931.5 MeV and three misconceptions'() {
    const c = panelMarkup('learn-tab-part-c');
    for (const text of ['binding energy', '13.6 eV', '2.22 MeV', 'mass defect', '(20.1a)', '(20.1b)', '(20.2a)', '(20.2b)',
      '1.492419', '931.4945', '[Zm_p + (A - Z)m_n + Zm_e] - m_x', '[Zm_H + (A - Z)m_n] - m_x']) {
      assert.ok(c.includes(text), `PART C should contain "${text}"`);
    }
    assert.equal((c.match(/ความเข้าใจคลาดเคลื่อน<\/div>/g) ?? []).length, 3, 'three misconception pairs from the teacher manual');
    assert.equal((c.match(/แนวคิดที่ถูกต้อง<\/div>/g) ?? []).length, 3, 'each with its correction');
  },
  'PART D covers E/A, the 55–70 range, nickel-62, the limit of E/A and the five check questions with answers'() {
    const d = panelMarkup('learn-tab-part-d');
    for (const text of ['(20.3a)', '(20.3b)', '55–70', '{}^{62}_{28}\\text{Ni}', 'ชวนคิด', 'อาจเสถียรหรือไม่เสถียรก็ได้', '6.82', '7.47', 'คำถามตรวจสอบความเข้าใจ 20.1']) {
      assert.ok(d.includes(text), `PART D should contain "${text}"`);
    }
    const questions = d.slice(d.indexOf('คำถามตรวจสอบความเข้าใจ 20.1'));
    assert.equal((questions.match(/ดูแนวคำตอบ/g) ?? []).length, 5, 'five questions, each with a suggested answer');
  },
  'extra-knowledge boxes are labelled "เสริม" (Owner decision D-09) and appear only in PART B'() {
    assert.equal((panelMarkup('learn-tab-part-b').match(/>เสริม<\/span>/g) ?? []).length, 4);
    for (const part of ['a', 'c', 'd']) assert.doesNotMatch(panelMarkup(`learn-tab-part-${part}`), />เสริม<\/span>/);
  },
  'sections 20.2–20.5 are only pointed to, never taught'() {
    const visible = html.replace(/<!--[\s\S]*?-->/g, '');
    assert.doesNotMatch(visible, /ครึ่งชีวิต|ฟิชชัน|ฟิวชัน|ควาร์ก|เลปตอน|กัมมันตภาพ \(activity\)|N_0/);
  },
  'sources are disclosed, without copying the source files into the repository'() {
    assert.match(html, /แหล่งอ้างอิงของเนื้อหา/);
    assert.match(html, /หนังสือเรียน/);
    assert.match(html, /คู่มือครู/);
    assert.ok(!existsSync(join(ROOT, 'PhysicsBook6.md')));
  }
});

/** Rows of a data table as arrays of plain text (tags removed, LaTeX kept). */
function tableRows(name) {
  const table = html.match(new RegExp(`<table\\b[^>]*data-table="${name.replace('.', '\\.')}"[\\s\\S]*?</table>`));
  assert.ok(table, `table ${name} exists`);
  const body = table[0].slice(table[0].indexOf('<tbody'));
  return [...body.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map(([row]) =>
    [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map(([, cell]) => cell.replace(/<[^>]+>/g, '').trim())
  );
}

await run('index.html — numbers in the static tables agree with the physics data', {
  'table 20.1 repeats nuclide-data.js: 16 isotopes, symbol, Z, A, mass and natural abundance'() {
    assert.deepEqual(tableRows('20.1'), STABLE_NUCLIDES.map((n) => [
      n.nameTh, `\\({}^{${n.A}}_{${n.Z}}\\text{${n.symbol}}\\)`, String(n.Z), String(n.A), n.atomicMassU.toFixed(6), n.naturalPercent.toFixed(2)
    ]));
  },
  'table 20.3 and the particle cards repeat the approved constants'() {
    const masses = tableRows('20.3').map((row) => row.at(-1));
    assert.deepEqual(masses, [PROTON_MASS_U, NEUTRON_MASS_U, ELECTRON_MASS_U].map((m) => m.toFixed(6)));
    const a = panelMarkup('learn-tab-part-a');
    for (const mass of masses) assert.ok(a.includes(`${mass} u`), `PART A shows ${mass} u`);
  },
  'the SIM02 table repeats the plotted points'() {
    assert.deepEqual(tableRows('sim02'), STABLE_POINTS.map((p) => [p.nameTh, String(p.Z), String(p.N), p.neutronProtonRatio.toFixed(2)]));
  },
  'the INFO01 table repeats the plotted points'() {
    assert.deepEqual(tableRows('info01'), CURVE_POINTS.map((p) => [
      p.nameTh, String(p.A), p.energy.toFixed(2), p.energyPerNucleon.toFixed(2), p.sourceTh
    ]));
  },
  'the initial readouts in the markup equal the default snapshots (no flash of other numbers)'() {
    const snapshots = {
      sim01: new BindingEnergyExplorer().getSnapshot(),
      sim02: new NeutronProtonExplorer().getSnapshot(),
      info01: new BindingCurveExplorer().getSnapshot()
    };
    for (const [id, snapshot] of Object.entries(snapshots)) {
      const found = [...html.matchAll(new RegExp(`data-${id}-value="(\\w+)">([^<]*)<`, 'g'))];
      assert.ok(found.length >= 4, `${id} has readouts`);
      for (const [, key, shown] of found) {
        assert.equal(shown.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/ /g, ' '), snapshot.text[key], `${id} ${key}`);
      }
    }
  }
});

await run('index.html — practice and exam sections (P03)', {
  'Practice and Exam sections are available, announce nothing as coming soon and offer a way back'() {
    for (const id of ['practice', 'exam']) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, new RegExp(`^<section id="sec-${id}" data-availability="available"`));
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `${id} has a focusable heading`);
      assert.doesNotMatch(section, /data-availability="unavailable"|เร็ว ๆ นี้|ยังไม่เปิดให้ใช้งาน/);
      assert.doesNotMatch(section, /<canvas|<form|<select|<textarea|<script|innerHTML/i);
      assert.match(section, /showSection\('home'\)/, `${id} offers a way back to the home page`);
    }
    assert.match(sectionMarkup('sec-practice'), /showSection\('learn'\)/, 'practice links back to the lesson');
  },
  'home cards and mobile menu: all four destinations are available (no "coming soon")'() {
    const cards = [...html.matchAll(/<button[^>]*data-nav-card="(\w+)"[^>]*data-availability="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(cards.map((c) => c[1]), ['learn', 'simulations', 'practice', 'exam']);
    assert.deepEqual(cards.map((c) => c[2]), ['available', 'available', 'available', 'available']);
    assert.doesNotMatch(html, /เร็ว ๆ นี้/, 'no coming-soon text is left anywhere on the page');
    const menu = html.slice(html.indexOf('<nav id="mobile-menu"'), html.indexOf('</nav>', html.indexOf('<nav id="mobile-menu"')));
    for (const target of ['learn', 'simulations', 'practice', 'exam']) {
      assert.match(menu, new RegExp(`data-nav-target="${target}"`), `mobile menu offers ${target}`);
    }
  },
  'every element the PRA01 and EXAM01 adapters look up exists in the page'() {
    const ids = new Set(idsIn(html));
    for (const file of ['practice-ui.js', 'timed-assessment-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/\bq\('#([\w-]+)'\)/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 12, `${file} looks up its elements through q()`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
    const practiceModes = [...sectionMarkup('sec-practice').matchAll(/<input type="radio" name="practice-mode" value="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(practiceModes, ['standard', 'random'], 'Standard Mode and Random Mode are both offered');
  },
  'the page ships no answers, names or scores: results are filled in by the adapters only'() {
    const practice = sectionMarkup('sec-practice');
    const exam = sectionMarkup('sec-exam');
    for (const id of ['practice-question', 'practice-navigator']) {
      assert.match(practice, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    for (const id of ['exam-question', 'exam-navigator', 'exam-result-summary']) {
      assert.match(exam, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    assert.match(exam, /<ol id="exam-result-review"[^>]*><\/ol>/);
    for (const field of ['exam-name', 'exam-class', 'exam-number', 'practice-number']) {
      const input = html.match(new RegExp(`<input id="${field}"[^>]*>`))[0];
      assert.doesNotMatch(input, /\svalue=/, `${field} is not pre-filled`);
      assert.match(input, /\bmaxlength="\d+"/, `${field} has a length limit`);
      assert.match(input, /autocomplete="off"/, `${field} is not auto-completed by the browser`);
    }
    assert.doesNotMatch(practice + exam, /92\.16|298\.2|8\.79|1801|0\.367|59\.93|คะแนนที่ได้/, 'no worked answers or scores in the static markup');
  },
  'EXAM01 start screen: warning panel, then identity fields, then back and start buttons; rules come from EXAM_RULES'() {
    const exam = sectionMarkup('sec-exam');
    const start = exam.slice(exam.indexOf('id="exam-start-view"'), exam.indexOf('id="exam-running-view"'));
    const order = [start.indexOf('อ่านก่อนเริ่มสอบ'), start.indexOf('id="exam-name"'), start.indexOf('id="exam-number"'), start.indexOf('id="exam-start"')];
    assert.ok(order.every((index) => index >= 0), 'warning panel, name, number and start button all exist');
    assert.deepEqual([...order].sort((a, b) => a - b), order, 'warning panel, identity fields, start button in that order');
    assert.ok(start.indexOf("showSection('home')") < start.indexOf('id="exam-start"'), 'the back button comes before the start button');
    for (const [, key] of start.matchAll(/data-exam-rule="(\w+)"/g)) {
      assert.match(start, new RegExp(`<strong data-exam-rule="${key}"></strong>`), `${key} is filled in by the adapter, not hard-coded`);
    }
    for (const key of ['questionCount', 'totalScore', 'durationMinutes', 'passingScore', 'tolerancePercent']) {
      assert.match(start, new RegExp(`data-exam-rule="${key}"`), `the start screen states ${key}`);
    }
    assert.match(start, /Local Storage/, 'the privacy note says results stay in this browser');
  },
  'the lesson links to SIM01 (PART C), SIM02 (PART B) and INFO01 (PART D), and nothing is announced as coming soon'() {
    for (const [part, link] of [['b', 'sim02'], ['c', 'sim01'], ['d', 'info01']]) {
      const panel = panelMarkup(`learn-tab-part-${part}`);
      assert.match(panel, new RegExp(`data-link="${link}"[^]*?showSection\\('simulations'\\)`), `PART ${part.toUpperCase()} opens the Simulations page for ${link}`);
      assert.doesNotMatch(panel, /data-availability="unavailable"|<canvas/);
    }
  },
  'the exam asks for the minimum identity only: name, class, student number (no student ID, email, phone or birth date)'() {
    const exam = sectionMarkup('sec-exam');
    const fields = [...exam.matchAll(/<input id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(fields, ['exam-name', 'exam-class', 'exam-number']);
    assert.doesNotMatch(html, /รหัสนักเรียน|เลขประจำตัว|อีเมล|เบอร์โทร|วันเกิด|type="email"|type="tel"|type="date"/);
  }
});

const NO_SIDE_EFFECTS = [
  /\binnerHTML\b/, /\binsertAdjacentHTML\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bfetch\s*\(/,
  /\bXMLHttpRequest\b/, /\bsetInterval\b/, /\bsetTimeout\b/, /\brequestAnimationFrame\b/, /\beval\s*\(/, /\bMath\.random\b/
];

/** The card of one simulation: from its wrapper to the next card or the end of the section. */
function simMarkup(id, nextId) {
  const section = sectionMarkup('sec-simulations');
  const start = section.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `${id} is on the page`);
  const end = nextId ? section.indexOf(`<div id="${nextId}"`) : section.length;
  return section.slice(start, end);
}

await run('index.html and adapters — Simulations section', {
  'the section is available, holds SIM01, SIM02 and INFO01, and announces nothing as coming soon'() {
    const section = sectionMarkup('sec-simulations');
    assert.match(section, /^<section id="sec-simulations" data-availability="available"/);
    assert.match(section, /<h2\b[^>]*tabindex="-1"/);
    assert.match(section, /showSection\('home'\)/, 'a way back to the home page');
    assert.match(section, /openLearnPart\('part-b'\)/, 'a link to the theory (PART B)');
    assert.equal((section.match(/<canvas\b/g) ?? []).length, 3, 'SIM01, SIM02 and INFO01 each have one canvas');
    assert.doesNotMatch(section, /data-availability="unavailable"|เร็ว ๆ นี้/);
  },
  'each adapter finds every element it looks up'() {
    const ids = new Set(idsIn(html));
    for (const file of ['binding-energy-explorer-ui.js', 'neutron-proton-explorer-ui.js', 'binding-curve-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/['"`]#((?:sim01|sim02|info01)[\w-]*)['"`]/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 4, `${file} looks up its elements by id`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
  },
  'each canvas has a text alternative and a polite live summary'() {
    for (const [id, live] of [['sim01', 'sim01-summary'], ['sim02', 'sim02-description'], ['info01', 'info01-description']]) {
      const section = sectionMarkup('sec-simulations');
      assert.match(section, new RegExp(`<canvas id="${id}-canvas" role="img" aria-label="[^"]{10,}"`));
      assert.match(section, new RegExp(`id="${live}" role="status"`));
    }
  },
  'the adapters use no innerHTML, storage, network, timers, animation loop, randomness or eval'() {
    for (const file of [
      'adapters/ui/binding-energy-explorer-ui.js', 'adapters/ui/neutron-proton-explorer-ui.js', 'adapters/ui/binding-curve-ui.js',
      'adapters/ui/nuclide-picker.js', 'adapters/canvas/binding-energy-plotter.js', 'adapters/canvas/neutron-proton-plotter.js',
      'adapters/canvas/binding-curve-plotter.js'
    ]) {
      const code = stripComments(read(join(SRC, file)));
      for (const pattern of NO_SIDE_EFFECTS) assert.doesNotMatch(code, pattern, `${file} must not use ${pattern}`);
    }
  },
  'the plotters only draw: they import nothing from the physics or application layers'() {
    for (const name of ['binding-energy', 'neutron-proton', 'binding-curve']) {
      assert.deepEqual(parseImports(read(join(SRC, `adapters/canvas/${name}-plotter.js`))), [], `${name}-plotter draws the snapshot it is given`);
    }
  }
});

await run('index.html and adapters — SIM01 binding-energy calculator', {
  'SIM01 offers both equations, shows six quantities with units and fills nuclides and steps from the application layer'() {
    const sim = simMarkup('sim01', 'sim02');
    assert.deepEqual([...sim.matchAll(/name="sim01-equation" value="([^"]+)"/g)].map((m) => m[1]), EQUATIONS.map((e) => e.id));
    for (const quantity of Object.keys(BINDING_UNITS)) {
      assert.match(sim, new RegExp(`data-sim01-value="${quantity}"`), `${quantity} value`);
      assert.match(sim, new RegExp(`data-sim01-unit="${quantity}"`), `${quantity} unit`);
    }
    assert.match(sim, /<div id="sim01-nuclides" role="radiogroup" aria-labelledby="sim01-nuclides-label"[^>]*><\/div>/);
    assert.match(sim, /id="sim01-steps"[^>]*><\/ol>/, 'steps are not hard-coded');
    assert.match(sim, /สเกลจริง/, 'the page says which part of the picture is to scale');
  }
});

await run('index.html and adapters — SIM02 N–Z explorer', {
  'SIM02 has the line toggle, two views, reset and the five readouts'() {
    const sim = simMarkup('sim02', 'info01');
    assert.match(sim, /<button type="button" id="sim02-line" aria-pressed="true"/);
    assert.match(sim, /data-sim02-view="all" aria-pressed="true"/);
    assert.match(sim, /data-sim02-view="light" aria-pressed="false"/);
    assert.match(sim.match(/<button type="button" id="sim02-reset"[^]*?<\/button>/)[0], /Reset/);
    for (const quantity of ['name', 'protons', 'neutrons', 'ratio', 'region']) {
      assert.match(sim, new RegExp(`data-sim02-value="${quantity}"`), quantity);
    }
    assert.match(sim, /หน้า 117/, 'the activity is credited to the textbook');
  }
});

await run('index.html and adapters — INFO01 E/A infographic', {
  'the caption says the graph is built from textbook data and is not figure 20.4'() {
    assert.match(simMarkup('info01'), /<span id="info01-caption">กราฟนี้สร้างจากข้อมูลในหนังสือเรียน ไม่ใช่รูป 20\.4<\/span>/);
  },
  'nickel-62 is mentioned in text only and is never a data point'() {
    assert.match(simMarkup('info01'), /นิกเกิล-62 มีค่ามากที่สุดตามหนังสือเรียน แต่ไม่มีจุดบนกราฟนี้/);
    assert.ok(!CURVE_POINTS.some((p) => p.id === 'Ni-62' || p.A === 62));
  },
  'helium-4 is described as a given value, without claiming that the textbook has no helium-4 mass'() {
    // The textbook prints the mass of helium-4 in section 20.3 (4.002602 u), see I-10 in PROJECT_STATE.md.
    assert.match(simMarkup('info01'), /<strong>ฮีเลียม-4:<\/strong> ใช้ค่า 6\.82 MeV\/nucleon ตามที่แบบฝึกหัด 20\.1 ข้อ 4 กำหนด ไม่ได้คำนวณจากมวลอะตอม/);
    assert.doesNotMatch(html, /ฮีเลียม-4:<\/strong> หนังสือเรียนไม่ได้ให้มวลอะตอม/);
  },
  'the slider covers every point and starts at iron-56'() {
    const slider = html.match(/<input type="range" id="info01-nuclide"[^>]*>/)[0];
    assert.match(slider, /min="0"/);
    assert.match(slider, new RegExp(`max="${CURVE_POINTS.length - 1}"`));
    assert.match(slider, /step="1"/);
    assert.match(slider, new RegExp(`value="${CURVE_POINTS.findIndex((p) => p.id === 'Fe-56')}"`));
    assert.match(html, /<label for="info01-nuclide"/);
  }
});
