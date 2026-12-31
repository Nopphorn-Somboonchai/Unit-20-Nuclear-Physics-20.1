(() => {
  // src/shared/config.js
  var STORAGE_NAMESPACE = "u20_1_";
  var APP_CONFIG = {
    appName: "Physics Unit 20.1: Nuclear Stability",
    projectName: "Unit-20-Nuclear-Physics-20.1",
    version: "0.1.0",
    standardVersion: "v1.13.0",
    courseCode: "\u0E2733206",
    courseName: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C 6 (\u0E21.6)",
    chapterNumber: 20,
    sectionNumber: "20.1",
    chapterTitleTh: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C (20.1 \u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A)",
    chapterTitleEn: "Nuclear Physics: 20.1 Nuclear Stability",
    schoolName: "\u0E42\u0E23\u0E07\u0E40\u0E23\u0E35\u0E22\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E2A\u0E2D\u0E19\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E43\u0E19\u0E1E\u0E23\u0E30\u0E2D\u0E38\u0E1B\u0E16\u0E31\u0E21\u0E20\u0E4C\u0E2F",
    author: "Nopphorn Somboonchai",
    /**
     * Feature availability. P01 delivers the learning content, P02 adds the simulations (SIM01,
     * SIM02 and the INFO01 infographic) and P03 adds PRA01 (20-question practice)
     * and EXAM01 (5-question timed practice exam).
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "P01" }),
      simulations: Object.freeze({ available: true, phase: "P02" }),
      practice: Object.freeze({ available: true, phase: "P03" }),
      exam: Object.freeze({ available: true, phase: "P03" })
    }),
    // --- P03 baseline values (Practice / Timed Exam), Owner-approved in P01 and used since P03. ---
    minRollNumber: 1,
    maxRollNumber: 40,
    numericAnswerTolerance: 0.03,
    atomicMassAnswerTolerance: 0.01,
    exam: {
      durationMinutes: 15,
      totalQuestions: 5,
      maxScore: 10,
      scorePerQuestion: 2,
      passingScore: 6,
      // 60%
      tolerancePercent: 3
      // ±3% tolerance for numeric responses
    },
    storageKeys: {
      examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
      examSession: `${STORAGE_NAMESPACE}exam_active_session`,
      userPreferences: `${STORAGE_NAMESPACE}user_prefs`
    }
  };
  var ASSESSMENT_SETTINGS = Object.freeze({
    practiceQuestionCount: 20,
    practiceCategories: 3,
    examConceptQuestions: 3,
    examCalculationQuestions: 2,
    studentNumberRange: Object.freeze({
      min: APP_CONFIG.minRollNumber,
      max: APP_CONFIG.maxRollNumber
    }),
    maxGenerationRetries: 3,
    maxAnswerLength: 40,
    fullNameLength: Object.freeze({ min: 2, max: 60 }),
    classroomLength: Object.freeze({ min: 1, max: 20 })
  });

  // src/shared/constants.js
  var PROTON_MASS_U = 1.007276;
  var NEUTRON_MASS_U = 1.008665;
  var ELECTRON_MASS_U = 549e-6;
  var HYDROGEN_ATOM_MASS_U = 1.007825;
  var U_TO_MEV = 931.494;
  var U_TO_KG = 1660539e-33;
  var SPEED_OF_LIGHT = 2998e5;
  var ELEMENTARY_CHARGE = 1602e-22;
  var MEV_TO_JOULES = ELEMENTARY_CHARGE * 1e6;
  var CONSTITUENT_MASSES_U = Object.freeze({
    mp: PROTON_MASS_U,
    mn: NEUTRON_MASS_U,
    me: ELECTRON_MASS_U
  });
  var HYDROGEN_MASSES_U = Object.freeze({
    mH: HYDROGEN_ATOM_MASS_U,
    mn: NEUTRON_MASS_U
  });

  // src/adapters/formula/katex-adapter.js
  var KaTeXAdapter = class {
    /**
     * Render LaTeX string into a target DOM element
     * @param {string} latex
     * @param {HTMLElement|string} elementOrId
     * @param {boolean} [displayMode=false]
     * @returns {boolean}
     */
    static render(latex, elementOrId, displayMode = false) {
      if (typeof document === "undefined") return false;
      const el3 = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
      if (!el3) {
        console.warn(`[KaTeXAdapter] Target element "${elementOrId}" not found in DOM`);
        return false;
      }
      if (typeof window.katex === "undefined") {
        el3.textContent = latex;
        return false;
      }
      try {
        window.katex.render(latex, el3, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
        return true;
      } catch (err) {
        console.error("[KaTeXAdapter] KaTeX render error:", err);
        el3.textContent = latex;
        return false;
      }
    }
    /**
     * Render LaTeX string to HTML string
     * @param {string} latex
     * @param {boolean} [displayMode=false]
     * @returns {string}
     */
    static renderToString(latex, displayMode = false) {
      if (typeof window === "undefined" || typeof window.katex === "undefined") {
        return latex;
      }
      try {
        return window.katex.renderToString(latex, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
      } catch {
        return latex;
      }
    }
    /**
     * Safely scan and render all mathematical formulas in a container element
     * @param {HTMLElement|string} [container=document.body]
     */
    static renderAllMath(container = document.body) {
      if (typeof document === "undefined") return;
      const targetEl = typeof container === "string" ? document.getElementById(container) : container;
      if (!targetEl) return;
      if (typeof window !== "undefined" && typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(targetEl, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "\\[", right: "\\]", display: true },
              { left: "\\(", right: "\\)", display: false },
              { left: "$", right: "$", display: false }
            ],
            ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input", "select", "option"],
            throwOnError: false,
            strict: false,
            errorColor: "#ef4444"
          });
        } catch (err) {
          console.warn("[KaTeXAdapter] renderMathInElement failed:", err);
        }
      }
    }
  };

  // src/adapters/ui/tab-navigator.js
  var SECTION_IDS = Object.freeze(["home", "learn", "simulations", "practice", "exam"]);
  var LEARN_TAB_IDS = Object.freeze(["part-a", "part-b", "part-c", "part-d"]);
  var TAB_ACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 bg-white text-blue-600 shadow-sm cursor-pointer";
  var TAB_INACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 cursor-pointer";
  var TabNavigatorAdapter = class {
    static currentSection = "home";
    static currentLearnTab = "part-a";
    /**
     * Switch between primary sections.
     * @param {'home'|'learn'|'simulations'|'practice'|'exam'} targetSection
     * @param {{ focus?: boolean }} [options] - Move focus to the section heading (default true).
     * @throws {RangeError} For an unknown section id.
     */
    static showSection(targetSection, { focus = true } = {}) {
      if (!SECTION_IDS.includes(targetSection)) {
        throw new RangeError(`Unknown section: "${targetSection}"`);
      }
      this.currentSection = targetSection;
      if (typeof document === "undefined") return;
      SECTION_IDS.forEach((sec) => {
        const el3 = document.getElementById(`sec-${sec}`);
        if (el3) el3.classList.toggle("hidden", sec !== targetSection);
      });
      document.querySelectorAll("[data-nav-target]").forEach((btn) => {
        if (btn.dataset.navTarget === targetSection) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
      this.setMobileMenuOpen(false);
      if (targetSection === "learn") {
        this.switchLearnTab(this.currentLearnTab);
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const activeContainer = document.getElementById(`sec-${targetSection}`);
          if (activeContainer) KaTeXAdapter.renderAllMath(activeContainer);
        });
      }
      if (focus) {
        window.scrollTo({ top: 0, behavior: "auto" });
        const heading = document.querySelector(`#sec-${targetSection} h2`);
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    /**
     * Switch between the 4 Learn sub-tabs (PART A–D).
     * @param {'part-a'|'part-b'|'part-c'|'part-d'} tabId
     * @throws {RangeError} For an unknown tab id.
     */
    static switchLearnTab(tabId) {
      if (!LEARN_TAB_IDS.includes(tabId)) {
        throw new RangeError(`Unknown learn tab: "${tabId}"`);
      }
      this.currentLearnTab = tabId;
      if (typeof document === "undefined") return;
      LEARN_TAB_IDS.forEach((key) => {
        const btn = document.getElementById(`btn-tab-${key}`);
        const content = document.getElementById(`learn-tab-${key}`);
        const isActive = key === tabId;
        if (btn) {
          btn.className = isActive ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
          btn.setAttribute("aria-selected", String(isActive));
        }
        if (content) content.classList.toggle("hidden", !isActive);
      });
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const content = document.getElementById(`learn-tab-${tabId}`);
          if (content) KaTeXAdapter.renderAllMath(content);
        });
      }
    }
    /** Open a specific PART of the Learn section from anywhere (e.g. a Home card). */
    static openLearnPart(tabId) {
      this.switchLearnTab(tabId);
      this.showSection("learn");
    }
    static setMobileMenuOpen(isOpen) {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) mobileMenu.classList.toggle("hidden", !isOpen);
      const toggle = document.getElementById("btn-mobile-menu");
      if (toggle) toggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    }
    static toggleMobileMenu() {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) this.setMobileMenuOpen(mobileMenu.classList.contains("hidden"));
    }
    static init() {
      if (typeof window !== "undefined") {
        window.showSection = (sectionId) => this.showSection(sectionId);
        window.switchLearnTab = (tabId) => this.switchLearnTab(tabId);
        window.openLearnPart = (tabId) => this.openLearnPart(tabId);
        window.toggleMobileMenu = () => this.toggleMobileMenu();
      }
      this.showSection("home", { focus: false });
    }
  };

  // src/physics/units.js
  function requireFiniteNumber(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError(`${name} must be a finite number (received: ${String(value)})`);
    }
    return value;
  }
  function requirePositive(value, name) {
    requireFiniteNumber(value, name);
    if (value <= 0) {
      throw new RangeError(`${name} must be greater than zero (received: ${value})`);
    }
    return value;
  }
  function requireNonNegative(value, name) {
    requireFiniteNumber(value, name);
    if (value < 0) {
      throw new RangeError(`${name} must not be negative (received: ${value})`);
    }
    return value;
  }
  function requireInteger(value, name) {
    requireFiniteNumber(value, name);
    if (!Number.isInteger(value)) {
      throw new TypeError(`${name} must be an integer (received: ${value})`);
    }
    return value;
  }

  // src/physics/nuclear-binding.js
  var LIGHT_NUCLEUS_LIMIT = 20;
  var STABLE_NUCLEUS_LIMIT = 83;
  var removeFloatNoise = (massU) => Math.round(massU * 1e12) / 1e12;
  function requireNuclide(Z, A) {
    requireInteger(Z, "Z");
    requireInteger(A, "A");
    if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
    if (A < Z) throw new RangeError(`A must not be smaller than Z (received: Z = ${Z}, A = ${A})`);
  }
  function neutronNumber(Z, A) {
    requireNuclide(Z, A);
    return A - Z;
  }
  function constituentMass(Z, A, { mp: mp3, mn: mn3, me: me3 } = CONSTITUENT_MASSES_U) {
    requireNuclide(Z, A);
    requirePositive(mp3, "mp");
    requirePositive(mn3, "mn");
    requirePositive(me3, "me");
    return removeFloatNoise(Z * mp3 + (A - Z) * mn3 + Z * me3);
  }
  function hydrogenConstituentMass(Z, A, { mH: mH3, mn: mn3 } = HYDROGEN_MASSES_U) {
    requireNuclide(Z, A);
    requirePositive(mH3, "mH");
    requirePositive(mn3, "mn");
    return removeFloatNoise(Z * mH3 + (A - Z) * mn3);
  }
  function massDefectFromConstituents(Z, A, atomicMassU, masses = CONSTITUENT_MASSES_U) {
    requirePositive(atomicMassU, "atomicMassU");
    return removeFloatNoise(constituentMass(Z, A, masses) - atomicMassU);
  }
  function massDefectFromHydrogen(Z, A, atomicMassU, masses = HYDROGEN_MASSES_U) {
    requirePositive(atomicMassU, "atomicMassU");
    return removeFloatNoise(hydrogenConstituentMass(Z, A, masses) - atomicMassU);
  }
  function nuclearMass(Z, atomicMassU, me3 = CONSTITUENT_MASSES_U.me) {
    requireInteger(Z, "Z");
    if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
    requirePositive(atomicMassU, "atomicMassU");
    requirePositive(me3, "me");
    const mass = removeFloatNoise(atomicMassU - Z * me3);
    if (mass <= 0) throw new RangeError("atomicMassU must be larger than the total electron mass");
    return mass;
  }
  function nucleonMass(Z, A, { mp: mp3, mn: mn3 } = CONSTITUENT_MASSES_U) {
    requireNuclide(Z, A);
    requirePositive(mp3, "mp");
    requirePositive(mn3, "mn");
    return removeFloatNoise(Z * mp3 + (A - Z) * mn3);
  }
  function bindingEnergyMeV(massDefectU, uToMeV = U_TO_MEV) {
    requireNonNegative(massDefectU, "massDefectU");
    requirePositive(uToMeV, "uToMeV");
    return massDefectU * uToMeV;
  }
  function bindingEnergyJoules(massDefectU, { uToKg = U_TO_KG, c = SPEED_OF_LIGHT } = {}) {
    requireNonNegative(massDefectU, "massDefectU");
    requirePositive(uToKg, "uToKg");
    requirePositive(c, "c");
    return massDefectU * uToKg * c * c;
  }
  function bindingEnergyPerNucleon(bindingEnergy, A) {
    requireNonNegative(bindingEnergy, "bindingEnergy");
    requireInteger(A, "A");
    if (A < 1) throw new RangeError(`A must be at least 1 (received: ${A})`);
    return bindingEnergy / A;
  }
  function massDefectFromBindingEnergy(energyMeV, uToMeV = U_TO_MEV) {
    requireNonNegative(energyMeV, "energyMeV");
    requirePositive(uToMeV, "uToMeV");
    return energyMeV / uToMeV;
  }
  function massDefectFromBindingEnergyPerNucleon(energyPerNucleonMeV, A, uToMeV = U_TO_MEV) {
    requireNonNegative(energyPerNucleonMeV, "energyPerNucleonMeV");
    requireInteger(A, "A");
    if (A < 1) throw new RangeError(`A must be at least 1 (received: ${A})`);
    return massDefectFromBindingEnergy(energyPerNucleonMeV * A, uToMeV);
  }
  function atomicMassFromBindingEnergy(Z, A, energyMeV, { masses = CONSTITUENT_MASSES_U, uToMeV = U_TO_MEV } = {}) {
    const mass = constituentMass(Z, A, masses) - massDefectFromBindingEnergy(energyMeV, uToMeV);
    if (mass <= 0) throw new RangeError("energyMeV is larger than the energy equivalent of the whole atom");
    return mass;
  }
  function stabilityRegion(Z) {
    requireInteger(Z, "Z");
    if (Z < 1) throw new RangeError(`Z must be at least 1 (received: ${Z})`);
    if (Z < LIGHT_NUCLEUS_LIMIT) return "light";
    if (Z === LIGHT_NUCLEUS_LIMIT) return "boundary";
    if (Z <= STABLE_NUCLEUS_LIMIT) return "medium";
    return "unstable";
  }

  // src/physics/nuclide-data.js
  var NIST = "NIST Atomic Weights and Isotopic Compositions";
  var TABLE_20_1 = "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 116 (\u0E15\u0E32\u0E23\u0E32\u0E07 20.1)";
  var nuclide = (id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source) => Object.freeze({ id, symbol, elementTh, nameTh, Z, A, atomicMassU, naturalPercent, source: source ? NIST + " \xB7 " + source : NIST });
  var STABLE_NUCLIDES = Object.freeze([
    nuclide("H-1", "H", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19-1", 1, 1, HYDROGEN_ATOM_MASS_U, 99.98, TABLE_20_1),
    nuclide("H-2", "H", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19-2", 1, 2, 2.014102, 0.02, TABLE_20_1),
    nuclide("C-12", "C", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12", 6, 12, 12, 98.9, TABLE_20_1),
    nuclide("C-13", "C", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-13", 6, 13, 13.003355, 1.1, TABLE_20_1),
    nuclide("O-16", "O", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19-16", 8, 16, 15.994915, 99.76, TABLE_20_1),
    nuclide("O-17", "O", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19-17", 8, 17, 16.999132, 0.04, TABLE_20_1),
    nuclide("Al-27", "Al", "\u0E2D\u0E30\u0E25\u0E39\u0E21\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21", "\u0E2D\u0E30\u0E25\u0E39\u0E21\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21-27", 13, 27, 26.981539, 100, TABLE_20_1),
    nuclide("Cl-35", "Cl", "\u0E04\u0E25\u0E2D\u0E23\u0E35\u0E19", "\u0E04\u0E25\u0E2D\u0E23\u0E35\u0E19-35", 17, 35, 34.968853, 75.78, TABLE_20_1),
    nuclide("Mn-55", "Mn", "\u0E41\u0E21\u0E07\u0E01\u0E32\u0E19\u0E35\u0E2A", "\u0E41\u0E21\u0E07\u0E01\u0E32\u0E19\u0E35\u0E2A-55", 25, 55, 54.938044, 100, TABLE_20_1),
    nuclide("Kr-84", "Kr", "\u0E04\u0E23\u0E34\u0E1B\u0E17\u0E2D\u0E19", "\u0E04\u0E23\u0E34\u0E1B\u0E17\u0E2D\u0E19-84", 36, 84, 83.911498, 56.99, TABLE_20_1),
    nuclide("Cd-110", "Cd", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21-110", 48, 110, 109.903007, 12.49, TABLE_20_1),
    nuclide("Ba-138", "Ba", "\u0E41\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E21", "\u0E41\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E21-138", 56, 138, 137.905247, 71.7, TABLE_20_1),
    nuclide("W-182", "W", "\u0E17\u0E31\u0E07\u0E2A\u0E40\u0E15\u0E19", "\u0E17\u0E31\u0E07\u0E2A\u0E40\u0E15\u0E19-182", 74, 182, 181.948204, 26.5, TABLE_20_1),
    nuclide("Au-197", "Au", "\u0E17\u0E2D\u0E07\u0E04\u0E33", "\u0E17\u0E2D\u0E07\u0E04\u0E33-197", 79, 197, 196.966569, 100, TABLE_20_1),
    nuclide("Pb-208", "Pb", "\u0E15\u0E30\u0E01\u0E31\u0E48\u0E27", "\u0E15\u0E30\u0E01\u0E31\u0E48\u0E27-208", 82, 208, 207.976652, 52.3, TABLE_20_1),
    nuclide("Bi-209", "Bi", "\u0E1A\u0E34\u0E2A\u0E21\u0E31\u0E17", "\u0E1A\u0E34\u0E2A\u0E21\u0E31\u0E17-209", 83, 209, 208.980399, 100, TABLE_20_1)
  ]);
  var PROBLEM_NUCLIDES = Object.freeze([
    nuclide("He-4", "He", "\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21", "\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21-4", 2, 4, 4.002603, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 175"),
    nuclide("Li-7", "Li", "\u0E25\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21", "\u0E25\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21-7", 3, 7, 7.016003, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 130 (\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 5)"),
    nuclide("K-39", "K", "\u0E42\u0E1E\u0E41\u0E17\u0E2A\u0E40\u0E0B\u0E35\u0E22\u0E21", "\u0E42\u0E1E\u0E41\u0E17\u0E2A\u0E40\u0E0B\u0E35\u0E22\u0E21-39", 19, 39, 38.963706, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 1)"),
    nuclide("Ca-40", "Ca", "\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21", "\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21-40", 20, 40, 39.962591, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 130 (\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 2)"),
    nuclide("Fe-56", "Fe", "\u0E40\u0E2B\u0E25\u0E47\u0E01", "\u0E40\u0E2B\u0E25\u0E47\u0E01-56", 26, 56, 55.934936, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 128 (\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.3)"),
    nuclide("Ni-60", "Ni", "\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25", "\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25-60", 28, 60, 59.930786, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 2)"),
    nuclide("Cd-114", "Cd", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21-114", 48, 114, 113.903365, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 1)"),
    nuclide("U-238", "U", "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21", "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238", 92, 238, 238.050788, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 128 \u0E41\u0E25\u0E30 130 (\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.3 \u0E41\u0E25\u0E30\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 1)")
  ]);
  var ALL_NUCLIDES = Object.freeze(
    [...STABLE_NUCLIDES, ...PROBLEM_NUCLIDES].sort((a, b) => a.A - b.A || a.Z - b.Z)
  );
  var NITROGEN_14 = nuclide("N-14", "N", "\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19", "\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19-14", 7, 14, 14.003074, null, "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 175");
  var BY_ID = new Map([...ALL_NUCLIDES, NITROGEN_14].map((item) => [item.id, item]));
  var nickel = getNuclide("Ni-60");
  var GIVEN_BINDING_DATA = Object.freeze({
    "Mg-24": Object.freeze({
      id: "Mg-24",
      symbol: "Mg",
      elementTh: "\u0E41\u0E21\u0E01\u0E19\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21",
      nameTh: "\u0E41\u0E21\u0E01\u0E19\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21-24",
      Z: 12,
      A: 24,
      energyPerNucleonMeV: 8.26,
      source: "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 3)"
    }),
    "Ni-60": Object.freeze({
      ...nickel,
      energyMeV: Number(bindingEnergyMeV(massDefectFromHydrogen(nickel.Z, nickel.A, nickel.atomicMassU)).toFixed(2))
    })
  });
  function getNuclide(id) {
    const found = BY_ID.get(id);
    if (!found) throw new RangeError(`No atomic mass in the sources for nuclide "${String(id)}"`);
    return found;
  }

  // src/utils/format.js
  function toSuperscriptExponent(exp) {
    const map = {
      "-": "\u207B",
      "0": "\u2070",
      "1": "\xB9",
      "2": "\xB2",
      "3": "\xB3",
      "4": "\u2074",
      "5": "\u2075",
      "6": "\u2076",
      "7": "\u2077",
      "8": "\u2078",
      "9": "\u2079"
    };
    return String(exp).split("").map((ch) => map[ch] || ch).join("");
  }
  function splitScientific(val, decimals) {
    const [mantissa, exponent] = val.toExponential(decimals).split("e");
    return { mantissa, exponent: Number(exponent) };
  }
  function requireNumber(num) {
    const val = Number(num);
    if (typeof num === "boolean" || num === null || num === void 0 || Number.isNaN(val)) {
      throw new TypeError(`Cannot format a non-numeric value: ${String(num)}`);
    }
    return val;
  }
  function formatSignificantWith(num, sigFigs, scientific, infinityText) {
    const val = requireNumber(num);
    if (!Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 15) {
      throw new RangeError(`sigFigs must be an integer from 1 to 15 (received: ${sigFigs})`);
    }
    if (val === 0) return "0";
    if (!Number.isFinite(val)) return val > 0 ? infinityText : `-${infinityText}`;
    const absVal = Math.abs(val);
    if (absVal >= 0.01 && absVal < 1e4) {
      const fixed = val.toPrecision(sigFigs);
      return fixed.includes("e") ? String(Math.round(Number(fixed))) : fixed;
    }
    const { mantissa, exponent } = splitScientific(val, sigFigs - 1);
    return scientific(mantissa, exponent);
  }
  function formatLatexSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \\times 10^{${e}}`,
      "\\infty"
    );
  }
  function formatSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \xD7 10${toSuperscriptExponent(e)}`,
      "\u221E"
    );
  }

  // src/application/nuclide-format.js
  var SUPERSCRIPT = "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079";
  var superscript = (value) => [...String(value)].map((digit) => SUPERSCRIPT[Number(digit)]).join("");
  var shortSymbol = ({ symbol, A }) => `${superscript(A)}${symbol}`;
  var nuclearSymbolLatex = ({ symbol, Z, A }) => `{}^{${A}}_{${Z}}\\text{${symbol}}`;
  var formatMassU = (massU) => massU.toFixed(6);
  var formatMeV = (energy, decimals = 2) => energy.toFixed(decimals);
  var massLatex = (massU) => `${formatMassU(massU)}\\ \\text{u}`;
  var energyLatex = (energyMeV, decimals = 2) => `${formatMeV(energyMeV, decimals)}\\ \\text{MeV}`;
  var perNucleonLatex = (value, decimals = 2) => `${formatMeV(value, decimals)}\\ \\text{MeV/nucleon}`;
  var scientificLatex = (value, significantFigures, unitLatex) => `${formatLatexSignificant(value, significantFigures)}\\ ${unitLatex}`;

  // src/application/worked-examples.js
  var { mp, mn, me } = CONSTITUENT_MASSES_U;
  var { mH } = HYDROGEN_MASSES_U;
  var nucleusGiven = (item) => [
    nuclearSymbolLatex(item),
    `A = ${item.A}`,
    `Z = ${item.Z}`,
    `N = A - Z = ${neutronNumber(item.Z, item.A)}`
  ];
  var PARTICLE_GIVEN = [
    `m_p = ${massLatex(mp)}`,
    `m_n = ${massLatex(mn)}`,
    `m_e = ${massLatex(me)}`
  ];
  function buildDeuteron() {
    const item = getNuclide("H-2");
    const nucleus = nuclearMass(item.Z, item.atomicMassU);
    const nucleons = nucleonMass(item.Z, item.A);
    const massDefect = massDefectFromConstituents(item.Z, item.A, item.atomicMassU);
    const energyMeV = bindingEnergyMeV(massDefect);
    return {
      titleTh: "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19",
      problemTh: "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E04\u0E37\u0E2D\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21 \u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 1 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 1 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E15\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 \u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E2A\u0E48\u0E27\u0E19\u0E19\u0E35\u0E49\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      given: [`m_{\\text{atom}} = ${massLatex(item.atomicMassU)}`, ...PARTICLE_GIVEN],
      steps: [
        {
          labelTh: "\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A = \u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 \u2212 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E2D\u0E30\u0E15\u0E2D\u0E21",
          latex: `${formatMassU(item.atomicMassU)}\\ \\text{u} - ${formatMassU(me)}\\ \\text{u} = ${massLatex(nucleus)}`
        },
        {
          labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 = \u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 + \u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19",
          latex: `${formatMassU(mp)}\\ \\text{u} + ${formatMassU(mn)}\\ \\text{u} = ${massLatex(nucleons)}`
        },
        {
          labelTh: "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 (\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A)",
          latex: `\\Delta m = ${formatMassU(nucleons)}\\ \\text{u} - ${formatMassU(nucleus)}\\ \\text{u} = ${massLatex(massDefect)}`
        },
        {
          labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25",
          latex: `E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(energyMeV)}`
        }
      ],
      answer: { massDefect, energyMeV, latex: `\\Delta m = ${massLatex(massDefect)},\\quad E = ${energyLatex(energyMeV)}` },
      notes: [
        {
          kind: "info",
          textTh: "\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E33\u0E2A\u0E38\u0E14\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E01\u0E21\u0E21\u0E32\u0E17\u0E35\u0E48\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E1E\u0E2D\u0E14\u0E35"
        }
      ]
    };
  }
  function buildCarbon() {
    const item = getNuclide("C-12");
    const { Z, A, atomicMassU } = item;
    const N = neutronNumber(Z, A);
    const total = constituentMass(Z, A);
    const massDefect = massDefectFromConstituents(Z, A, atomicMassU);
    const energyMeV = bindingEnergyMeV(massDefect);
    const energyJ = bindingEnergyJoules(massDefect);
    return {
      titleTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12",
      problemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-12 \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${formatMassU(atomicMassU)} u \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E21\u0E35\u0E04\u0E48\u0E32\u0E15\u0E32\u0E21\u0E15\u0E32\u0E23\u0E32\u0E07 20.3`,
      given: [...nucleusGiven(item), `m_{\\text{C-12}} = ${massLatex(atomicMassU)}`, ...PARTICLE_GIVEN],
      steps: [
        {
          labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E2D\u0E30\u0E15\u0E2D\u0E21 (\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E2D\u0E22\u0E48\u0E32\u0E07\u0E25\u0E30 6)",
          latex: `${Z}(${formatMassU(mp)}\\ \\text{u}) + ${N}(${formatMassU(mn)}\\ \\text{u}) + ${Z}(${formatMassU(me)}\\ \\text{u}) = ${massLatex(total)}`
        },
        {
          labelTh: "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.2a)",
          latex: `\\Delta m = ${formatMassU(total)}\\ \\text{u} - ${formatMassU(atomicMassU)}\\ \\text{u} = ${massLatex(massDefect)}`
        },
        {
          labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E08\u0E39\u0E25 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1a)",
          latex: `E = (\\Delta m)c^2 = (${formatMassU(massDefect)} \\times ${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg})(${formatLatexSignificant(SPEED_OF_LIGHT, 4)}\\ \\text{m/s})^2 = ${scientificLatex(energyJ, 3, "\\text{J}")}`
        },
        {
          labelTh: "\u0E2B\u0E23\u0E37\u0E2D\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 MeV \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1b)",
          latex: `E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(energyMeV)}`
        }
      ],
      answer: {
        massDefect,
        energyMeV,
        energyJ,
        latex: `E = ${scientificLatex(energyJ, 3, "\\text{J}")}\\quad\\text{\u0E2B\u0E23\u0E37\u0E2D}\\quad ${energyLatex(energyMeV)}`
      },
      notes: []
    };
  }
  var STANDARD_DATA_NOTE = Object.freeze({ kind: "info", textTh: "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E0A\u0E49\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 (NIST/CODATA) \u0E08\u0E36\u0E07\u0E15\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E40\u0E25\u0E47\u0E01\u0E19\u0E49\u0E2D\u0E22" });
  function buildEnergyExample(nuclideId) {
    const item = getNuclide(nuclideId);
    const { Z, A, atomicMassU } = item;
    const N = neutronNumber(Z, A);
    const massDefect = massDefectFromConstituents(Z, A, atomicMassU);
    const energyMeV = bindingEnergyMeV(massDefect);
    const massName = `m_{\\text{${item.id}}}`;
    return {
      titleTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07${item.nameTh}`,
      problemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07${item.nameTh} \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E21\u0E35\u0E04\u0E48\u0E32\u0E15\u0E32\u0E21\u0E15\u0E32\u0E23\u0E32\u0E07 20.3 \u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E21\u0E35\u0E04\u0E48\u0E32\u0E15\u0E32\u0E21\u0E15\u0E32\u0E23\u0E32\u0E07 20.1`,
      given: [...nucleusGiven(item), `${massName} = ${massLatex(atomicMassU)}`, ...PARTICLE_GIVEN],
      steps: [
        { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.2a)", latex: `\\Delta m = (${Z}m_p + ${N}m_n + ${Z}m_e) - ${massName}` },
        {
          labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32",
          latex: `\\begin{aligned} \\Delta m &= [${Z}(${formatMassU(mp)}) + ${N}(${formatMassU(mn)}) + ${Z}(${formatMassU(me)})]\\ \\text{u} \\\\ &\\quad - ${formatMassU(atomicMassU)}\\ \\text{u} \\\\ &= ${massLatex(massDefect)} \\end{aligned}`
        },
        {
          labelTh: "\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1b)",
          latex: `E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ` + energyLatex(energyMeV, 4)
        }
      ],
      answer: { massDefect, energyMeV, latex: `E = ${energyLatex(energyMeV, 1)}` },
      notes: [STANDARD_DATA_NOTE]
    };
  }
  function buildPerNucleonExample(nuclideId, notes) {
    const item = getNuclide(nuclideId);
    const { Z, A, atomicMassU } = item;
    const N = neutronNumber(Z, A);
    const massDefect = massDefectFromHydrogen(Z, A, atomicMassU);
    const energyMeV = bindingEnergyMeV(massDefect);
    const energyPerNucleonMeV = bindingEnergyPerNucleon(energyMeV, A);
    const massName = `m_{\\text{${item.id}}}`;
    return {
      titleTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07${item.nameTh}`,
      problemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07${item.nameTh} \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E2B\u0E49`,
      given: [
        ...nucleusGiven(item),
        `${massName} = ${massLatex(atomicMassU)}`,
        `m_H = ${massLatex(mH)}`,
        `m_n = ${massLatex(mn)}`
      ],
      steps: [
        {
          labelTh: "\u0E17\u0E23\u0E32\u0E1A\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.2b)",
          latex: `\\Delta m = [Zm_H + (A - Z)m_n] - m_x = (${Z}m_H + ${N}m_n) - ${massName}`
        },
        {
          labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32",
          latex: `\\begin{aligned} \\Delta m &= (${Z})(${formatMassU(mH)}\\ \\text{u}) + (${N})(${formatMassU(mn)}\\ \\text{u}) \\\\ &\\quad - ${formatMassU(atomicMassU)}\\ \\text{u} \\\\ &= ${massLatex(massDefect)} \\end{aligned}`
        },
        {
          labelTh: "\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.3b)",
          latex: `\\dfrac{E}{A} = \\dfrac{(${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u})}{${A}\\ \\text{nucleons}} = ` + perNucleonLatex(energyPerNucleonMeV)
        }
      ],
      answer: {
        massDefect,
        energyMeV,
        energyPerNucleonMeV,
        latex: `\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleonMeV)}`
      },
      notes: [...notes, STANDARD_DATA_NOTE]
    };
  }
  var EXAMPLES = /* @__PURE__ */ new Map([
    ["deuteron", buildDeuteron],
    ["carbon-12", buildCarbon],
    ["chlorine-35", () => buildEnergyExample("Cl-35")],
    ["manganese-55", () => buildEnergyExample("Mn-55")],
    ["iron-56", () => buildPerNucleonExample("Fe-56", [])],
    ["uranium-238", () => buildPerNucleonExample("U-238", [
      {
        kind: "info",
        textTh: "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E40\u0E2B\u0E25\u0E47\u0E01-56 \u0E41\u0E15\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32"
      }
    ])]
  ]);
  function buildWorkedExample(id) {
    const build = EXAMPLES.get(id);
    if (!build) throw new RangeError(`Unknown worked example: "${id}"`);
    return { id, ...build() };
  }

  // src/adapters/ui/worked-examples-ui.js
  var NOTE_STYLES = Object.freeze({
    info: {
      box: "bg-sky-50 border-sky-200 text-sky-900",
      icon: "fa-solid fa-circle-info text-sky-600"
    },
    warning: {
      box: "bg-amber-50 border-amber-300 text-amber-900",
      icon: "fa-solid fa-triangle-exclamation text-amber-600"
    }
  });
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var WorkedExamplesUIAdapter = class {
    /** Render every worked example placeholder found under `root`. */
    static renderAll(root = document) {
      root.querySelectorAll("[data-worked-example]").forEach((host) => this.renderExample(host));
    }
    /** @param {HTMLElement} host */
    static renderExample(host) {
      const id = host.dataset.workedExample;
      const label = host.dataset.exampleLabel || "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07";
      let example;
      try {
        example = buildWorkedExample(id);
      } catch (err) {
        console.error("[WorkedExamplesUIAdapter]", err);
        host.replaceChildren(el("p", "text-sm text-red-700", `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 "${id}" \u0E44\u0E14\u0E49`));
        return;
      }
      const title = el("h4", "text-base font-bold text-slate-900", `${label}: ${example.titleTh}`);
      const problem = el("p", "text-sm text-slate-700 leading-relaxed", example.problemTh);
      const givenList = el("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
      example.given.forEach((latex) => givenList.append(el("li", "", `\\(${latex}\\)`)));
      const givenBlock = el("div", "space-y-1");
      givenBlock.append(el("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), givenList);
      const stepList = el("ol", "space-y-2");
      example.steps.forEach((step, index) => {
        const item = el("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
        item.append(
          el("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
          el("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
        );
        stepList.append(item);
      });
      const answer = el("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer.append(
        el("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
        el("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${example.answer.latex}\\]`)
      );
      const noteNodes = example.notes.map((note) => {
        const style = NOTE_STYLES[note.kind] ?? NOTE_STYLES.info;
        const box = el("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
        const icon2 = el("i", `${style.icon} mt-0.5`);
        icon2.setAttribute("aria-hidden", "true");
        box.append(icon2, el("span", "", note.textTh));
        return box;
      });
      host.replaceChildren(title, problem, givenBlock, stepList, answer, ...noteNodes);
    }
  };

  // src/adapters/ui/scroll-regions.js
  var CANDIDATE_SELECTOR = ".overflow-x-auto, .katex-display";
  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  var MANAGED_ATTRIBUTE = "data-scroll-region";
  var OVERFLOW_TOLERANCE_PX = 1;
  var EQUATION_REGION_LABEL = "\u0E2A\u0E21\u0E01\u0E32\u0E23 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var GENERIC_REGION_LABEL = "\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var initialised = false;
  var refreshScheduled = false;
  function isOverflowing(element) {
    return element.scrollWidth - element.clientWidth > OVERFLOW_TOLERANCE_PX;
  }
  function hasKeyboardAccess(element) {
    return element.matches(FOCUSABLE_SELECTOR) || element.querySelector(FOCUSABLE_SELECTOR) !== null;
  }
  function describeRegion(element) {
    const caption = element.querySelector("table > caption");
    const captionText = caption ? caption.textContent.trim() : "";
    if (captionText) return { role: "region", label: captionText };
    if (element.classList.contains("katex-display")) return { role: "group", label: EQUATION_REGION_LABEL };
    return { role: "group", label: GENERIC_REGION_LABEL };
  }
  function enable(element) {
    const { role, label } = describeRegion(element);
    element.setAttribute("tabindex", "0");
    element.setAttribute("role", role);
    element.setAttribute("aria-label", label);
    element.setAttribute(MANAGED_ATTRIBUTE, "");
  }
  function disable(element) {
    element.removeAttribute("tabindex");
    element.removeAttribute("role");
    element.removeAttribute("aria-label");
    element.removeAttribute(MANAGED_ATTRIBUTE);
  }
  function update(element) {
    const managed = element.hasAttribute(MANAGED_ATTRIBUTE);
    if (isOverflowing(element)) {
      if (!managed && !hasKeyboardAccess(element) && !element.hasAttribute("role")) enable(element);
    } else if (managed && document.activeElement !== element) {
      disable(element);
    }
  }
  var ScrollRegionsAdapter = class {
    /**
     * Evaluate every scroll container under `root` and add or remove its keyboard access.
     * @param {ParentNode} [root=document]
     */
    static refresh(root = document) {
      if (typeof document === "undefined") return;
      root.querySelectorAll(CANDIDATE_SELECTOR).forEach(update);
    }
    /** Coalesce bursts of layout changes into one refresh per animation frame. */
    static scheduleRefresh() {
      if (refreshScheduled || typeof requestAnimationFrame !== "function") return;
      refreshScheduled = true;
      requestAnimationFrame(() => {
        refreshScheduled = false;
        this.refresh();
      });
    }
    /** Start keeping scroll containers keyboard-accessible. Safe to call more than once. */
    static init() {
      if (typeof document === "undefined" || initialised) return;
      initialised = true;
      window.addEventListener("resize", () => this.scheduleRefresh());
      window.addEventListener("load", () => this.scheduleRefresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this.scheduleRefresh());
        document.fonts.addEventListener?.("loadingdone", () => this.scheduleRefresh());
      }
      if (typeof MutationObserver === "function") {
        new MutationObserver(() => this.scheduleRefresh()).observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "hidden"]
        });
      }
      this.scheduleRefresh();
    }
  };

  // src/adapters/canvas/canvas-renderer.js
  var CanvasRenderer = class {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
        throw new Error("[CanvasRenderer] Valid HTMLCanvasElement is required");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.dpr = typeof window !== "undefined" && window.devicePixelRatio || 1;
      this.onResize = null;
      this.resize();
      this._handleResize = () => {
        this.resize();
        if (typeof this.onResize === "function") {
          this.onResize();
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("resize", this._handleResize);
      }
      if (typeof ResizeObserver !== "undefined") {
        this._resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              if (Math.abs(width - this.width) > 1 || Math.abs(height - this.height) > 1) {
                this.resize();
                if (typeof this.onResize === "function") {
                  this.onResize();
                }
              }
            }
          }
        });
        this._resizeObserver.observe(this.canvas);
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.round(rect.width) || this.canvas.clientWidth || 800;
      const height = Math.round(rect.height) || this.canvas.clientHeight || 380;
      this.width = width;
      this.height = height;
      const targetWidth = Math.floor(width * this.dpr);
      const targetHeight = Math.floor(height * this.dpr);
      if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
        this.canvas.width = targetWidth;
        this.canvas.height = targetHeight;
      }
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clear(bgColor = "#090D16") {
      this.ctx.fillStyle = bgColor;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    drawLine(x1, y1, x2, y2, color = "#FFFFFF", lineWidth = 1, dash = []) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = lineWidth;
      if (dash.length > 0) this.ctx.setLineDash(dash);
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.restore();
    }
    drawArrow(x1, y1, x2, y2, color = "#3B82F6", lineWidth = 2, headSize = 7) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.fillStyle = color;
      this.ctx.lineWidth = lineWidth;
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(x2, y2);
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle - Math.PI / 6),
        y2 - headSize * Math.sin(angle - Math.PI / 6)
      );
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle + Math.PI / 6),
        y2 - headSize * Math.sin(angle + Math.PI / 6)
      );
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    }
    drawRoundedRect(x, y, w, h, r = 8, { fill = null, stroke = null, lineWidth = 1 } = {}) {
      const radius = Math.min(r, w / 2, h / 2);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawLabel(text, x, y, {
      font = "12px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      bgColor = null,
      borderColor = null,
      padding = 4
    } = {}) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      if (bgColor || borderColor) {
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = 14;
        let rectX = x - textWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - textWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - textHeight / 2 - padding / 2,
          textWidth + padding * 2,
          textHeight + padding,
          5,
          { fill: bgColor, stroke: borderColor, lineWidth: 1 }
        );
      }
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    drawStackedLabel(lines, x, y, {
      font = "11px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      lineHeight = 15,
      bgColor = null,
      padding = 4
    } = {}) {
      if (!lines || lines.length === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const totalHeight = lines.length * lineHeight;
      const startY = y - totalHeight / 2 + lineHeight / 2;
      if (bgColor) {
        let maxWidth = 0;
        for (const line of lines) {
          const w = ctx.measureText(line).width;
          if (w > maxWidth) maxWidth = w;
        }
        let rectX = x - maxWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - maxWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - totalHeight / 2 - padding / 2,
          maxWidth + padding * 2,
          totalHeight + padding,
          6,
          { fill: bgColor }
        );
      }
      ctx.fillStyle = color;
      lines.forEach((line, idx) => {
        ctx.fillText(line, x, startY + idx * lineHeight);
      });
      ctx.restore();
    }
    destroy() {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", this._handleResize);
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
    }
  };

  // src/adapters/canvas/binding-energy-plotter.js
  var COLORS = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    text: "#e2e8f0",
    tick: "#94a3b8",
    faint: "#64748b",
    title: "#67e8f9",
    total: "#22d3ee",
    atom: "#fbbf24",
    defect: "#f472b6",
    defectFill: "rgba(244, 114, 182, 0.22)",
    labelBackground: "rgba(15, 23, 42, 0.92)"
  });
  var FONT_UI = "Prompt, Sarabun, sans-serif";
  var FONT_MONO = "Fira Code, monospace";
  var clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  var WINDOW_FRACTION = 0.012;
  function splitPanels(width, height) {
    const pad = width < 420 ? 8 : 14;
    const gap = 10;
    const half = (height - 2 * pad - gap) / 2;
    return {
      trueScale: { x0: pad, y0: pad, x1: width - pad, y1: pad + half },
      magnified: { x0: pad, y0: pad + half + gap, x1: width - pad, y1: height - pad }
    };
  }
  function massToX(mass, from, to, x0, x1) {
    return x0 + clamp((mass - from) / (to - from), 0, 1) * (x1 - x0);
  }
  var BindingEnergyPlotter = class {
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
        align: "left"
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
      this.#panel(box, compact ? `\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07 ${symbol} (\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01 0)` : `\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07 ${symbol} \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A (\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07 \u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01 0)`);
      const left = box.x0 + 12;
      const right = box.x1 - 12;
      const rows = this.#rows(box, 8);
      const bars = [
        { mass: values.totalMass, color: COLORS.total, label: `\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A ${text.totalMass} ${units.totalMass}` },
        { mass: values.atomicMass, color: COLORS.atom, label: `\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${text.atomicMass} ${units.atomicMass}` }
      ];
      bars.forEach((bar, index) => {
        const { captionY, barY, barHeight } = rows[index];
        const end = massToX(bar.mass, 0, values.totalMass, left, right);
        this.r.drawLabel(bar.label, left, captionY, {
          font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`,
          color: COLORS.text,
          align: "left"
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
      this.#panel(box, compact ? `\u0E02\u0E22\u0E32\u0E22\u0E1B\u0E25\u0E32\u0E22\u0E41\u0E16\u0E1A (1.2% \u0E2A\u0E38\u0E14\u0E17\u0E49\u0E32\u0E22 \u2248 ${times} \u0E40\u0E17\u0E48\u0E32)` : `\u0E02\u0E22\u0E32\u0E22\u0E1B\u0E25\u0E32\u0E22\u0E14\u0E49\u0E32\u0E19\u0E02\u0E27\u0E32\u0E02\u0E2D\u0E07\u0E41\u0E16\u0E1A (\u0E41\u0E2A\u0E14\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30 1.2% \u0E2A\u0E38\u0E14\u0E17\u0E49\u0E32\u0E22 \u0E02\u0E22\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${times} \u0E40\u0E17\u0E48\u0E32)`);
      const left = box.x0 + 12;
      const right = box.x1 - 12;
      const from = values.totalMass * (1 - WINDOW_FRACTION);
      const rows = this.#rows(box, 30);
      const xOf = (mass) => massToX(mass, from, values.totalMass, left, right);
      const atomEnd = xOf(values.atomicMass);
      [
        { end: right, color: COLORS.total, label: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A" },
        { end: atomEnd, color: COLORS.atom, label: "\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21" }
      ].forEach((bar, index) => {
        const { captionY, barY, barHeight } = rows[index];
        this.r.drawLabel(bar.label, left, captionY, {
          font: `${compact ? 10.5 : 11}px ${FONT_UI}`,
          color: COLORS.text,
          align: "left"
        });
        ctx.fillStyle = bar.color;
        ctx.fillRect(left, barY, Math.max(0, bar.end - left), barHeight);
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
        this.r.drawLabel("\u0E21\u0E27\u0E25\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E1E\u0E2D\u0E14\u0E35: \u0394m = 0", (left + right) / 2, centerY, {
          font: `bold ${compact ? 11 : 12}px ${FONT_UI}`,
          color: COLORS.defect
        });
        return;
      }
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
        `\u0394m = ${text.massDefect} ${units.massDefect}  \u2192  E = ${text.energy} ${units.energy}`,
        right,
        centerY + 2,
        { font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`, color: COLORS.defect, align: "right" }
      );
    }
  };

  // src/application/binding-energy-explorer.js
  var EQUATIONS = Object.freeze([
    Object.freeze({ id: "20.2a" }),
    Object.freeze({ id: "20.2b" })
  ]);
  var DEFAULT_NUCLIDE_ID = "C-12";
  var DEFAULT_EQUATION_ID = "20.2a";
  var BINDING_UNITS = Object.freeze({
    totalMass: "u",
    atomicMass: "u",
    massDefect: "u",
    energy: "MeV",
    energyJoules: "J",
    energyPerNucleon: "MeV/nucleon"
  });
  var hasTwin = (item) => ALL_NUCLIDES.some((other) => other.id !== item.id && other.Z === item.Z && other.A === item.A);
  var NUCLIDE_CHOICES = Object.freeze(
    ALL_NUCLIDES.map((item) => Object.freeze({
      id: item.id,
      symbol: shortSymbol(item),
      element: item.symbol,
      A: item.A,
      nameTh: hasTwin(item) ? `${item.nameTh} (\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(item.atomicMassU)} u)` : item.nameTh,
      captionTh: hasTwin(item) ? `${formatMassU(item.atomicMassU)} u` : ""
    }))
  );
  function requireEquation(id) {
    if (!EQUATIONS.some((equation) => equation.id === id)) {
      throw new RangeError(`Unknown equation: "${String(id)}"`);
    }
  }
  function buildSteps(item, equationId, values) {
    const { mp: mp3, mn: mn3, me: me3 } = CONSTITUENT_MASSES_U;
    const { mH: mH3 } = HYDROGEN_MASSES_U;
    const { Z, A, atomicMassU } = item;
    const { N } = values;
    const isA = equationId === "20.2a";
    const sumSymbols = isA ? `${Z}m_p + ${N}m_n + ${Z}m_e` : `${Z}m_H + ${N}m_n`;
    const sumNumbers = isA ? `${Z}(${formatMassU(mp3)}) + ${N}(${formatMassU(mn3)}) + ${Z}(${formatMassU(me3)})` : `${Z}(${formatMassU(mH3)}) + ${N}(${formatMassU(mn3)})`;
    const massKg = values.massDefect * U_TO_KG;
    const isBound2 = values.massDefect > 0;
    return Object.freeze([
      {
        id: "total",
        labelTh: isA ? "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E2D\u0E30\u0E15\u0E2D\u0E21 (\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19)" : "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19",
        latex: `\\begin{aligned} M &= ${sumSymbols} \\\\ &= ${sumNumbers} \\\\ &= ${massLatex(values.totalMass)} \\end{aligned}`
      },
      {
        id: "mass-defect",
        labelTh: `\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (${equationId}): \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21 \u2212 \u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21`,
        latex: `\\Delta m = ${formatMassU(values.totalMass)} - ${formatMassU(atomicMassU)} = ${massLatex(values.massDefect)}` + (isBound2 ? ` = ${scientificLatex(massKg, 3, "\\text{kg}")}` : "")
      },
      {
        id: "energy",
        labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1b) \u0E41\u0E25\u0E30 (20.1a)",
        latex: isBound2 ? `\\begin{aligned} E &= (${formatMassU(values.massDefect)}\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = ${energyLatex(values.energy)} \\\\ E &= (${formatLatexSignificant(massKg, 3)}\\ \\text{kg})(${formatLatexSignificant(SPEED_OF_LIGHT, 4)}\\ \\text{m/s})^2 = ${scientificLatex(values.energyJoules, 3, "\\text{J}")} \\end{aligned}` : `E = (0\\ \\text{u})(${U_TO_MEV}\\ \\text{MeV/u}) = 0\\ \\text{MeV}`
      },
      {
        id: "per-nucleon",
        labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.3b)",
        latex: `\\dfrac{E}{A} = \\dfrac{${energyLatex(values.energy)}}{${A}\\ \\text{nucleon}} = ${perNucleonLatex(values.energyPerNucleon)}`
      }
    ].map((step) => Object.freeze(step)));
  }
  function buildBindingSnapshot(nuclideId, equationId) {
    const item = getNuclide(nuclideId);
    requireEquation(equationId);
    const { Z, A, atomicMassU } = item;
    const N = neutronNumber(Z, A);
    const isA = equationId === "20.2a";
    const totalMass = isA ? constituentMass(Z, A) : hydrogenConstituentMass(Z, A);
    const massDefect = isA ? massDefectFromConstituents(Z, A, atomicMassU) : massDefectFromHydrogen(Z, A, atomicMassU);
    const energy = bindingEnergyMeV(massDefect);
    const energyJoules = bindingEnergyJoules(massDefect);
    const energyPerNucleon = bindingEnergyPerNucleon(energy, A);
    const values = Object.freeze({
      N,
      totalMass,
      atomicMass: atomicMassU,
      massDefect,
      energy,
      energyJoules,
      energyPerNucleon
    });
    const isSingleNucleon = A === 1;
    const text = Object.freeze({
      totalMass: formatMassU(totalMass),
      atomicMass: formatMassU(atomicMassU),
      massDefect: formatMassU(massDefect),
      energy: formatMeV(energy),
      energyJoules: energyJoules === 0 ? "0" : formatSignificant(energyJoules, 3),
      energyPerNucleon: formatMeV(energyPerNucleon)
    });
    return Object.freeze({
      nuclide: item,
      symbol: shortSymbol(item),
      equationId,
      isSingleNucleon,
      values,
      text,
      units: BINDING_UNITS,
      steps: buildSteps(item, equationId, values),
      sourceTh: `\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E32\u0E01${item.source}`,
      summaryTh: isSingleNucleon ? "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19-1 \u0E21\u0E35\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E40\u0E1E\u0E35\u0E22\u0E07 1 \u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 (\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19) \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E2D\u0E37\u0E48\u0E19\u0E43\u0E2B\u0E49\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E1E\u0E2D\u0E14\u0E35 \u0E44\u0E14\u0E49 \u0394m = 0 \u0E41\u0E25\u0E30 E = 0" : `${item.nameTh} \u0E21\u0E35\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 ${Z} \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 ${N} \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 ${text.massDefect} u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 ${text.energy} MeV \u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 ${text.energyPerNucleon} MeV \u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19`
    });
  }
  var BindingEnergyExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null }} [options]
     */
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(DEFAULT_NUCLIDE_ID, DEFAULT_EQUATION_ID);
    }
    /** @param {string} nuclideId */
    selectNuclide(nuclideId) {
      this._apply(nuclideId, this.state.equationId);
    }
    /** @param {string} equationId */
    selectEquation(equationId) {
      this._apply(this.state.nuclideId, equationId);
    }
    reset() {
      this._apply(DEFAULT_NUCLIDE_ID, DEFAULT_EQUATION_ID);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (typeof this.plotter?.render === "function") this.plotter.render(this.snapshot);
    }
    /** The snapshot is built first, so an unknown id throws and leaves the state unchanged. */
    _apply(nuclideId, equationId) {
      this.snapshot = buildBindingSnapshot(nuclideId, equationId);
      this.state = { nuclideId, equationId };
      this.render();
      if (typeof this.onUpdate === "function") this.onUpdate(this.snapshot);
    }
  };

  // src/adapters/ui/nuclide-picker.js
  var CHIP_CLASS = "inline-flex items-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 cursor-pointer hover:bg-slate-50 has-[:checked]:border-cyan-600 has-[:checked]:bg-cyan-50 has-[:checked]:font-bold";
  function buildNuclidePicker(host, { name, choices, onSelect }) {
    const radios = choices.map((choice) => {
      const label = document.createElement("label");
      label.className = CHIP_CLASS;
      label.title = choice.nameTh;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = name;
      radio.value = choice.id;
      radio.className = "h-4 w-4 shrink-0 accent-cyan-600";
      radio.setAttribute("aria-label", choice.nameTh);
      radio.addEventListener("change", () => {
        if (radio.checked) onSelect(choice.id);
      });
      const symbol = document.createElement("span");
      symbol.className = "font-mono";
      const massNumber = document.createElement("sup");
      massNumber.textContent = String(choice.A);
      symbol.append(massNumber, choice.element);
      label.append(radio, symbol);
      if (choice.captionTh) {
        const caption = document.createElement("span");
        caption.className = "text-[11px] font-mono text-slate-600";
        caption.textContent = choice.captionTh;
        label.append(caption);
      }
      host.append(label);
      return radio;
    });
    return {
      select(id) {
        for (const radio of radios) radio.checked = radio.value === id;
      }
    };
  }

  // src/adapters/ui/binding-energy-explorer-ui.js
  var noBreak = (text) => text.replace(/ /g, "\xA0");
  function buildStep(step, index) {
    const item = document.createElement("li");
    item.className = "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 min-w-0";
    item.dataset.sim01Step = step.id;
    const label = document.createElement("div");
    label.className = "text-xs font-bold text-slate-600";
    label.textContent = `${index + 1}. ${step.labelTh}`;
    const formula = document.createElement("div");
    formula.className = "text-sm text-slate-900 overflow-x-auto";
    formula.textContent = `\\[${step.latex}\\]`;
    item.append(label, formula);
    return item;
  }
  var BindingEnergyExplorerUIAdapter = class {
    /**
     * Wire SIM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {BindingEnergyExplorer | null} The explorer, or null when `#sim01` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sim01");
      if (!host) return null;
      const canvas = host.querySelector("#sim01-canvas");
      const stepList = host.querySelector("#sim01-steps");
      const source = host.querySelector("#sim01-source");
      const summary = host.querySelector("#sim01-summary");
      const resetButton = host.querySelector("#sim01-reset");
      const equationRadios = [...host.querySelectorAll('input[name="sim01-equation"]')];
      const picker = buildNuclidePicker(host.querySelector("#sim01-nuclides"), {
        name: "sim01-nuclide",
        choices: NUCLIDE_CHOICES,
        onSelect: (id) => explorer.selectNuclide(id)
      });
      const showSnapshot = (snapshot) => {
        picker.select(snapshot.nuclide.id);
        for (const radio of equationRadios) radio.checked = radio.value === snapshot.equationId;
        host.querySelectorAll("[data-sim01-value]").forEach((el3) => {
          el3.textContent = noBreak(snapshot.text[el3.dataset.sim01Value]);
        });
        host.querySelectorAll("[data-sim01-unit]").forEach((el3) => {
          el3.textContent = snapshot.units[el3.dataset.sim01Unit];
        });
        stepList.replaceChildren(...snapshot.steps.map(buildStep));
        KaTeXAdapter.renderAllMath(stepList);
        source.textContent = snapshot.sourceTh;
        summary.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E41\u0E1C\u0E19\u0E20\u0E32\u0E1E\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E21\u0E27\u0E25: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new BindingEnergyPlotter(renderer);
      } catch (err) {
        console.warn("[BindingEnergyExplorer] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new BindingEnergyExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      for (const radio of equationRadios) {
        radio.addEventListener("change", () => {
          if (radio.checked) explorer.selectEquation(radio.value);
        });
      }
      resetButton.addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/neutron-proton-plotter.js
  var COLORS2 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    faint: "#64748b",
    grid: "rgba(148, 163, 184, 0.14)",
    title: "#67e8f9",
    point: "#22d3ee",
    selected: "#fbbf24",
    line: "#f472b6",
    unstable: "rgba(244, 114, 182, 0.12)",
    labelBackground: "rgba(15, 23, 42, 0.92)"
  });
  var FONT_UI2 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO2 = "Fira Code, monospace";
  var HIT_RADIUS = 22;
  function plotArea(width, height) {
    const pad = width < 420 ? 8 : 14;
    return { left: pad + 50, right: width - pad - 14, top: pad + 52, bottom: height - pad - 44 };
  }
  function pointToCanvas({ Z, N }, { maxZ, maxN }, { left, right, top, bottom }) {
    return {
      x: left + Z / maxZ * (right - left),
      y: bottom - N / maxN * (bottom - top)
    };
  }
  function findPointAt(snapshot, { width, height }, { x, y }) {
    const area = plotArea(width, height);
    let nearest = null;
    let best = HIT_RADIUS;
    for (const point of snapshot.points) {
      if (point.Z > snapshot.view.maxZ) continue;
      const at = pointToCanvas(point, snapshot.view, area);
      const distance = Math.hypot(at.x - x, at.y - y);
      if (distance <= best) {
        best = distance;
        nearest = point.id;
      }
    }
    return nearest;
  }
  var NeutronProtonPlotter = class {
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
    /** @returns {{ width: number, height: number }} Canvas size in CSS px, for `findPointAt`. */
    get size() {
      return { width: this.r.width, height: this.r.height };
    }
    /**
     * @param {object} snapshot - From `NeutronProtonExplorer.getSnapshot()`.
     */
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 420;
      const pad = compact ? 8 : 14;
      const area = plotArea(width, height);
      this.r.clear(COLORS2.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, {
        fill: COLORS2.panel,
        stroke: COLORS2.panelBorder
      });
      this.r.drawLabel(
        compact ? "\u0E44\u0E2D\u0E42\u0E0B\u0E42\u0E17\u0E1B\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E43\u0E19\u0E15\u0E32\u0E23\u0E32\u0E07 20.1" : "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E44\u0E2D\u0E42\u0E0B\u0E42\u0E17\u0E1B\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E43\u0E19\u0E15\u0E32\u0E23\u0E32\u0E07 20.1",
        pad + 10,
        pad + 15,
        { font: `bold ${compact ? 11 : 12}px ${FONT_UI2}`, color: COLORS2.title, align: "left" }
      );
      this.#drawRegions(snapshot, area, compact);
      this.#drawAxes(snapshot.view, area, compact);
      if (snapshot.showLine) this.#drawEqualLine(snapshot.view, area, compact);
      this.#drawPoints(snapshot, area, compact);
    }
    #drawRegions({ view, limits }, area, compact) {
      const { top, bottom, right } = area;
      const marks = [
        { Z: limits.light, label: `Z = ${limits.light}` },
        { Z: limits.stable, label: `Z = ${limits.stable}` }
      ].filter((mark) => mark.Z < view.maxZ);
      if (limits.stable < view.maxZ) {
        const { x } = pointToCanvas({ Z: limits.stable, N: 0 }, view, area);
        this.ctx.fillStyle = COLORS2.unstable;
        this.ctx.fillRect(x, top, right - x, bottom - top);
        const font = `bold ${compact ? 10 : 11}px ${FONT_UI2}`;
        if (compact) {
          this.ctx.save();
          this.ctx.translate((x + right) / 2, bottom - 8);
          this.ctx.rotate(-Math.PI / 2);
          this.r.drawLabel("\u0E44\u0E21\u0E48\u0E21\u0E35\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23", 0, 0, { font, color: COLORS2.axis, align: "left" });
          this.ctx.restore();
        } else {
          this.r.drawStackedLabel(["Z > 83", "\u0E44\u0E21\u0E48\u0E21\u0E35", "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A", "\u0E17\u0E35\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23"], (x + right) / 2, bottom - 48, {
            font,
            color: COLORS2.axis,
            lineHeight: 14
          });
        }
      }
      for (const mark of marks) {
        const { x } = pointToCanvas({ Z: mark.Z, N: 0 }, view, area);
        this.r.drawLine(x, bottom, x, top - 6, COLORS2.faint, 1.4, [5, 4]);
        this.r.drawLabel(mark.label, x, top - 14, {
          font: `bold ${compact ? 10 : 11}px ${FONT_MONO2}`,
          color: COLORS2.axis
        });
      }
    }
    #drawAxes(view, area, compact) {
      const { left, right, top, bottom } = area;
      const tickFont = `${compact ? 9.5 : 10.5}px ${FONT_MONO2}`;
      for (let value = 0; value <= view.maxZ; value += view.step) {
        const { x } = pointToCanvas({ Z: value, N: 0 }, view, area);
        this.r.drawLine(x, bottom, x, top, COLORS2.grid, 1);
        this.r.drawLine(x, bottom, x, bottom + 4, COLORS2.tick, 1);
        this.r.drawLabel(String(value), x, bottom + 14, { font: tickFont, color: COLORS2.tick });
      }
      for (let value = 0; value <= view.maxN; value += view.step) {
        const { y } = pointToCanvas({ Z: 0, N: value }, view, area);
        this.r.drawLine(left, y, right, y, COLORS2.grid, 1);
        this.r.drawLine(left - 4, y, left, y, COLORS2.tick, 1);
        this.r.drawLabel(String(value), left - 8, y, { font: tickFont, color: COLORS2.tick, align: "right" });
      }
      this.r.drawLine(left, bottom, right, bottom, COLORS2.axis, 1.2);
      this.r.drawLine(left, bottom, left, top, COLORS2.axis, 1.2);
      this.r.drawLabel("\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 Z", (left + right) / 2, bottom + 31, {
        font: `${compact ? 10.5 : 11.5}px ${FONT_UI2}`,
        color: COLORS2.tick
      });
      this.ctx.save();
      this.ctx.translate(left - 38, (top + bottom) / 2);
      this.ctx.rotate(-Math.PI / 2);
      this.r.drawLabel("\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 N", 0, 0, {
        font: `${compact ? 10.5 : 11.5}px ${FONT_UI2}`,
        color: COLORS2.tick
      });
      this.ctx.restore();
    }
    #drawEqualLine(view, area, compact) {
      const end = Math.min(view.maxZ, view.maxN);
      const from = pointToCanvas({ Z: 0, N: 0 }, view, area);
      const to = pointToCanvas({ Z: end, N: end }, view, area);
      this.r.drawLine(from.x, from.y, to.x, to.y, COLORS2.line, 1.6, [7, 5]);
      const at = pointToCanvas({ Z: end * 0.68, N: end * 0.68 }, view, area);
      this.r.drawLabel("N = Z", at.x + 10, at.y + 18, {
        font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO2}`,
        color: COLORS2.line,
        align: "left",
        bgColor: COLORS2.labelBackground,
        padding: 2
      });
    }
    #drawPoints(snapshot, area, compact) {
      const ctx = this.ctx;
      const { view, selected } = snapshot;
      ctx.save();
      for (const point of snapshot.points) {
        if (point.Z > view.maxZ || point.id === selected.id) continue;
        const { x: x2, y: y2 } = pointToCanvas(point, view, area);
        ctx.beginPath();
        ctx.arc(x2, y2, compact ? 4 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = COLORS2.point;
        ctx.fill();
        ctx.strokeStyle = COLORS2.panel;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
      const { x, y } = pointToCanvas(selected, view, area);
      this.r.drawLine(x, y, x, area.bottom, COLORS2.selected, 1, [2, 3]);
      this.r.drawLine(area.left, y, x, y, COLORS2.selected, 1, [2, 3]);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = COLORS2.selected;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS2.selected;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      const label = `${selected.symbol}  Z = ${selected.Z}, N = ${selected.N}`;
      const font = `bold ${compact ? 10.5 : 12}px ${FONT_MONO2}`;
      ctx.save();
      ctx.font = font;
      const labelWidth = ctx.measureText(label).width + 8;
      ctx.restore();
      const fitsLeft = x - 18 - labelWidth > area.left;
      this.r.drawLabel(label, fitsLeft ? x - 18 : x + 18, fitsLeft ? Math.max(area.top + 10, y - 14) : y, {
        font,
        align: fitsLeft ? "right" : "left",
        color: COLORS2.selected,
        bgColor: COLORS2.labelBackground,
        padding: 4
      });
    }
  };

  // src/application/neutron-proton-explorer.js
  var STABLE_POINTS = Object.freeze(
    STABLE_NUCLIDES.map((item) => {
      const N = neutronNumber(item.Z, item.A);
      return Object.freeze({
        id: item.id,
        symbol: shortSymbol(item),
        element: item.symbol,
        nameTh: item.nameTh,
        captionTh: "",
        Z: item.Z,
        N,
        A: item.A,
        neutronProtonRatio: N / item.Z,
        region: stabilityRegion(item.Z)
      });
    })
  );
  var VIEWS = Object.freeze({
    all: Object.freeze({ id: "all", maxZ: 100, maxN: 140, step: 20 }),
    light: Object.freeze({ id: "light", maxZ: 22, maxN: 22, step: 5 })
  });
  var DEFAULT_POINT_ID = "C-12";
  var DEFAULT_STATE = Object.freeze({ pointId: DEFAULT_POINT_ID, showLine: true, viewId: "all" });
  var REGIONS_TH = Object.freeze({
    light: Object.freeze({
      labelTh: "Z < 20",
      textTh: "\u0E0A\u0E48\u0E27\u0E07 Z < 20 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19"
    }),
    boundary: Object.freeze({
      labelTh: "Z = 20",
      textTh: "Z = 20 \u0E40\u0E1B\u0E47\u0E19\u0E40\u0E2A\u0E49\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07"
    }),
    medium: Object.freeze({
      labelTh: "Z > 20",
      textTh: "\u0E0A\u0E48\u0E27\u0E07 Z > 20 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 (N > Z)"
    }),
    unstable: Object.freeze({
      labelTh: "Z > 83",
      textTh: "\u0E0A\u0E48\u0E27\u0E07 Z > 83 \u0E44\u0E21\u0E48\u0E21\u0E35\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E"
    })
  });
  function describeRegion2(region) {
    const found = REGIONS_TH[region];
    if (!found) throw new RangeError(`Unknown stability region: "${String(region)}"`);
    return found;
  }
  function findPoint(id) {
    const point = STABLE_POINTS.find((item) => item.id === id);
    if (!point) throw new RangeError(`"${String(id)}" is not one of the 16 isotopes of table 20.1`);
    return point;
  }
  function findView(id) {
    const view = Object.values(VIEWS).find((item) => item.id === id);
    if (!view) throw new RangeError(`Unknown view: "${String(id)}"`);
    return view;
  }
  function compareNumbers({ N, Z }) {
    if (N === Z) return "N \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A Z \u0E1E\u0E2D\u0E14\u0E35";
    return N > Z ? `N \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 Z \u0E2D\u0E22\u0E39\u0E48 ${N - Z}` : `N \u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 Z \u0E2D\u0E22\u0E39\u0E48 ${Z - N}`;
  }
  function buildSnapshot({ pointId, showLine, viewId }) {
    const selected = findPoint(pointId);
    const view = findView(viewId);
    const region = describeRegion2(selected.region);
    const ratio = selected.neutronProtonRatio.toFixed(2);
    return Object.freeze({
      points: STABLE_POINTS,
      selected,
      view,
      showLine,
      limits: Object.freeze({ light: LIGHT_NUCLEUS_LIMIT, stable: STABLE_NUCLEUS_LIMIT }),
      text: Object.freeze({
        name: selected.nameTh,
        protons: String(selected.Z),
        neutrons: String(selected.N),
        ratio,
        region: region.labelTh
      }),
      summaryTh: `${selected.nameTh} \u0E21\u0E35 Z = ${selected.Z} \u0E41\u0E25\u0E30 N = ${selected.N} (${compareNumbers(selected)}) \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 N/Z = ${ratio} \xB7 ${region.textTh}`
    });
  }
  var NeutronProtonExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null }} [options]
     */
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(DEFAULT_STATE);
    }
    /** @param {string} pointId - The id of one of `STABLE_POINTS`. */
    selectPoint(pointId) {
      const visible = findPoint(pointId).Z <= findView(this.state.viewId).maxZ;
      this._apply({ ...this.state, pointId, viewId: visible ? this.state.viewId : VIEWS.all.id });
    }
    toggleLine() {
      this._apply({ ...this.state, showLine: !this.state.showLine });
    }
    /**
     * @param {'all'|'light'} viewId - If the selected point is outside the new view, the default point
     *   is selected, so the readouts never describe a point that is not on the graph.
     */
    setView(viewId) {
      const visible = findPoint(this.state.pointId).Z <= findView(viewId).maxZ;
      this._apply({ ...this.state, viewId, pointId: visible ? this.state.pointId : DEFAULT_POINT_ID });
    }
    reset() {
      this._apply(DEFAULT_STATE);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (typeof this.plotter?.render === "function") this.plotter.render(this.snapshot);
    }
    _apply(state) {
      this.snapshot = buildSnapshot(state);
      this.state = state;
      this.render();
      if (typeof this.onUpdate === "function") this.onUpdate(this.snapshot);
    }
  };

  // src/adapters/ui/neutron-proton-explorer-ui.js
  var noBreak2 = (text) => text.replace(/ /g, "\xA0");
  var NeutronProtonExplorerUIAdapter = class {
    /**
     * Wire SIM02 if its markup is present.
     * @param {Document} [root=document]
     * @returns {NeutronProtonExplorer | null} The explorer, or null when `#sim02` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sim02");
      if (!host) return null;
      const canvas = host.querySelector("#sim02-canvas");
      const lineButton = host.querySelector("#sim02-line");
      const resetButton = host.querySelector("#sim02-reset");
      const viewButtons = [...host.querySelectorAll("[data-sim02-view]")];
      const description = host.querySelector("#sim02-description");
      const picker = buildNuclidePicker(host.querySelector("#sim02-points"), {
        name: "sim02-point",
        choices: STABLE_POINTS,
        onSelect: (id) => explorer.selectPoint(id)
      });
      const showSnapshot = (snapshot) => {
        picker.select(snapshot.selected.id);
        lineButton.setAttribute("aria-pressed", String(snapshot.showLine));
        for (const button of viewButtons) {
          button.setAttribute("aria-pressed", String(button.dataset.sim02View === snapshot.view.id));
        }
        host.querySelectorAll("[data-sim02-value]").forEach((el3) => {
          el3.textContent = noBreak2(snapshot.text[el3.dataset.sim02Value]);
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E01\u0E23\u0E32\u0E1F\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new NeutronProtonPlotter(renderer);
      } catch (err) {
        console.warn("[NeutronProtonExplorer] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new NeutronProtonExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) {
        renderer.onResize = () => explorer.render();
        canvas.addEventListener("click", (event) => {
          const box = canvas.getBoundingClientRect();
          const position = { x: event.clientX - box.left, y: event.clientY - box.top };
          const id = findPointAt(explorer.getSnapshot(), plotter.size, position);
          if (id) explorer.selectPoint(id);
        });
      }
      lineButton.addEventListener("click", () => explorer.toggleLine());
      for (const button of viewButtons) {
        button.addEventListener("click", () => explorer.setView(button.dataset.sim02View));
      }
      resetButton.addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/binding-curve-plotter.js
  var COLORS3 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    grid: "rgba(148, 163, 184, 0.14)",
    title: "#67e8f9",
    point: "#22d3ee",
    selected: "#fbbf24",
    comparison: "#f472b6",
    band: "rgba(34, 211, 238, 0.14)",
    labelBackground: "rgba(15, 23, 42, 0.92)"
  });
  var FONT_UI3 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO3 = "Fira Code, monospace";
  var clamp2 = (value, low, high) => Math.min(high, Math.max(low, value));
  var MAX_A = 250;
  var MAX_E = 10;
  var HIT_RADIUS2 = 22;
  function plotArea2(width, height) {
    const pad = width < 420 ? 8 : 14;
    return { left: pad + 46, right: width - pad - 14, top: pad + 50, bottom: height - pad - 62 };
  }
  function pointToCanvas2({ A, energyPerNucleon }, { left, right, top, bottom }) {
    return {
      x: left + A / MAX_A * (right - left),
      y: bottom - energyPerNucleon / MAX_E * (bottom - top)
    };
  }
  function findIndexAt(snapshot, { width, height }, { x, y }) {
    const area = plotArea2(width, height);
    let nearest = -1;
    let best = HIT_RADIUS2;
    snapshot.points.forEach((point, index) => {
      const at = pointToCanvas2(point, area);
      const distance = Math.hypot(at.x - x, at.y - y);
      if (distance <= best) {
        best = distance;
        nearest = index;
      }
    });
    return nearest;
  }
  var BindingCurvePlotter = class {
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
      const area = plotArea2(width, height);
      this.r.clear(COLORS3.background);
      this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, {
        fill: COLORS3.panel,
        stroke: COLORS3.panelBorder
      });
      this.r.drawLabel(
        compact ? "E/A \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 A" : "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 (E/A) \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 (A)",
        pad + 10,
        pad + 15,
        { font: `bold ${compact ? 11 : 12}px ${FONT_UI3}`, color: COLORS3.title, align: "left" }
      );
      this.#drawBand(snapshot.band, area, compact);
      this.#drawAxes(area, compact);
      if (snapshot.showComparison) this.#drawComparison(snapshot, area, compact);
      this.#drawPoints(snapshot, area, compact);
      this.#drawLegend(area, compact);
    }
    #drawBand({ from, to }, area, compact) {
      const start = pointToCanvas2({ A: from, energyPerNucleon: 0 }, area).x;
      const end = pointToCanvas2({ A: to, energyPerNucleon: 0 }, area).x;
      this.ctx.fillStyle = COLORS3.band;
      this.ctx.fillRect(start, area.top, end - start, area.bottom - area.top);
      this.r.drawLabel(`A \u2248 ${from}\u2013${to}`, (start + end) / 2, area.top - 11, {
        font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`,
        color: COLORS3.title
      });
    }
    #drawAxes(area, compact) {
      const { left, right, top, bottom } = area;
      const tickFont = `${compact ? 9.5 : 10.5}px ${FONT_MONO3}`;
      for (let A = 0; A <= MAX_A; A += 50) {
        const { x } = pointToCanvas2({ A, energyPerNucleon: 0 }, area);
        this.r.drawLine(x, bottom, x, bottom + 4, COLORS3.tick, 1);
        this.r.drawLabel(String(A), x, bottom + 14, { font: tickFont, color: COLORS3.tick });
      }
      for (let energy = 0; energy <= MAX_E; energy += 2) {
        const { y } = pointToCanvas2({ A: 0, energyPerNucleon: energy }, area);
        this.r.drawLine(left, y, right, y, COLORS3.grid, 1);
        this.r.drawLine(left - 4, y, left, y, COLORS3.tick, 1);
        this.r.drawLabel(String(energy), left - 8, y, { font: tickFont, color: COLORS3.tick, align: "right" });
      }
      this.r.drawLine(left, bottom, right, bottom, COLORS3.axis, 1.2);
      this.r.drawLine(left, bottom, left, top, COLORS3.axis, 1.2);
      this.r.drawLabel("\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 A", (left + right) / 2, bottom + 31, {
        font: `${compact ? 10.5 : 11.5}px ${FONT_UI3}`,
        color: COLORS3.tick
      });
      this.ctx.save();
      this.ctx.translate(left - 34, (top + bottom) / 2);
      this.ctx.rotate(-Math.PI / 2);
      this.r.drawLabel("E/A (MeV/nucleon)", 0, 0, { font: `${compact ? 10.5 : 11.5}px ${FONT_UI3}`, color: COLORS3.tick });
      this.ctx.restore();
    }
    /** Horizontal guide lines for the two nuclei of example 20.3, with their values. */
    #drawComparison({ comparison, selected }, area, compact) {
      for (const point of comparison) {
        const { x, y } = pointToCanvas2(point, area);
        this.r.drawLine(area.left, y, x, y, COLORS3.comparison, 1.4, [5, 4]);
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(x, y, 9, 0, Math.PI * 2);
        this.ctx.strokeStyle = COLORS3.comparison;
        this.ctx.lineWidth = 1.8;
        this.ctx.stroke();
        this.ctx.restore();
        if (point.id === selected.id) continue;
        const toTheLeft = x > (area.left + area.right) / 2;
        this.r.drawLabel(
          `${point.symbol} ${point.energyPerNucleon.toFixed(2)}`,
          toTheLeft ? Math.min(x, area.right - 4) : x,
          y + 22,
          {
            font: `bold ${compact ? 10.5 : 11.5}px ${FONT_MONO3}`,
            color: COLORS3.comparison,
            align: toTheLeft ? "right" : "left",
            bgColor: COLORS3.labelBackground,
            padding: 3
          }
        );
      }
    }
    #marker(x, y, radius, color) {
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = COLORS3.panel;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    #drawPoints({ points, selected }, area, compact) {
      for (const point of points) {
        if (point.id === selected.id) continue;
        const { x: x2, y: y2 } = pointToCanvas2(point, area);
        this.#marker(x2, y2, compact ? 4 : 4.5, COLORS3.point);
      }
      const { x, y } = pointToCanvas2(selected, area);
      this.r.drawLine(x, y, x, area.bottom, COLORS3.selected, 1, [2, 3]);
      this.#marker(x, y, 6, COLORS3.selected);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(x, y, 11, 0, Math.PI * 2);
      this.ctx.strokeStyle = COLORS3.selected;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.restore();
      const label = `${selected.symbol}  E/A = ${selected.energyPerNucleon.toFixed(2)}`;
      const font = `bold ${compact ? 10.5 : 12}px ${FONT_MONO3}`;
      this.ctx.save();
      this.ctx.font = font;
      const half = this.ctx.measureText(label).width / 2 + 6;
      this.ctx.restore();
      const labelY = selected.energyPerNucleon > 5 ? pointToCanvas2({ A: 0, energyPerNucleon: 4.5 }, area).y : y - 26;
      this.r.drawLabel(label, clamp2(x, area.left + half, area.right - half), labelY, {
        font,
        color: COLORS3.selected,
        bgColor: COLORS3.labelBackground,
        padding: 4
      });
    }
    #drawLegend(area, compact) {
      const y = area.bottom + 49;
      const font = `${compact ? 9.5 : 11}px ${FONT_UI3}`;
      const first = compact ? 22 : area.left + 4;
      this.#marker(first, y, 4, COLORS3.point);
      this.r.drawLabel("\u0E04\u0E33\u0E19\u0E27\u0E13\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21", first + 10, y, { font, color: COLORS3.axis, align: "left" });
    }
  };

  // src/application/binding-curve-explorer.js
  var MOST_BOUND_BAND = Object.freeze({ from: 55, to: 70 });
  var COMPARISON_IDS = Object.freeze(["Fe-56", "U-238"]);
  var DEFAULT_CURVE_POINT_ID = "Fe-56";
  function calculatedPoint(item) {
    const energy = bindingEnergyMeV(massDefectFromConstituents(item.Z, item.A, item.atomicMassU));
    return Object.freeze({
      id: item.id,
      symbol: shortSymbol(item),
      nameTh: item.nameTh,
      A: item.A,
      kind: "calculated",
      energy,
      energyPerNucleon: bindingEnergyPerNucleon(energy, item.A),
      sourceTh: "\u0E04\u0E33\u0E19\u0E27\u0E13\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07 NIST"
    });
  }
  var CURVE_POINTS = Object.freeze(
    ALL_NUCLIDES.filter((item) => item.id !== "H-1").map(calculatedPoint)
  );
  var DEFAULT_STATE2 = Object.freeze({
    index: CURVE_POINTS.findIndex((point) => point.id === DEFAULT_CURVE_POINT_ID),
    showComparison: true
  });
  function describePosition(A) {
    const { from, to } = MOST_BOUND_BAND;
    if (A < from) return `\u0E21\u0E35\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E0A\u0E48\u0E27\u0E07 ${from}\u2013${to}`;
    if (A > to) return `\u0E21\u0E35\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E0A\u0E48\u0E27\u0E07 ${from}\u2013${to}`;
    return `\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${from}\u2013${to} \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E0A\u0E48\u0E27\u0E07\u0E2D\u0E37\u0E48\u0E19`;
  }
  function buildSnapshot2({ index, showComparison }) {
    const selected = CURVE_POINTS[index];
    const comparison = COMPARISON_IDS.map((id) => CURVE_POINTS.find((point) => point.id === id));
    const [iron, uranium] = comparison;
    const text = Object.freeze({
      name: selected.nameTh,
      massNumber: String(selected.A),
      energy: formatMeV(selected.energy),
      energyPerNucleon: formatMeV(selected.energyPerNucleon)
    });
    return Object.freeze({
      points: CURVE_POINTS,
      index,
      selected,
      band: MOST_BOUND_BAND,
      showComparison,
      comparison: Object.freeze(comparison),
      text,
      units: Object.freeze({ energy: "MeV", energyPerNucleon: "MeV/nucleon" }),
      summaryTh: `${selected.nameTh} (A = ${selected.A}) \u0E21\u0E35 E/A = ${text.energyPerNucleon} MeV/nucleon ${describePosition(selected.A)} \xB7 ${selected.sourceTh}`,
      comparisonTh: `\u0E40\u0E2B\u0E25\u0E47\u0E01-56 \u0E21\u0E35 E/A = ${formatMeV(iron.energyPerNucleon)} MeV/nucleon \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35 ${formatMeV(uranium.energyPerNucleon)} MeV/nucleon \u0E41\u0E21\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 (${formatMeV(uranium.energy)} MeV) \u0E08\u0E30\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01-56 (${formatMeV(iron.energy)} MeV)`
    });
  }
  var BindingCurveExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null }} [options]
     */
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(DEFAULT_STATE2);
    }
    /**
     * Select the n-th point (0 = smallest mass number).
     * @param {number} index
     * @throws {RangeError} When the index is not an integer inside the list.
     */
    selectIndex(index) {
      if (!Number.isInteger(index) || index < 0 || index >= CURVE_POINTS.length) {
        throw new RangeError(
          `Point index must be an integer from 0 to ${CURVE_POINTS.length - 1} (received: ${String(index)})`
        );
      }
      this._apply({ ...this.state, index });
    }
    toggleComparison() {
      this._apply({ ...this.state, showComparison: !this.state.showComparison });
    }
    reset() {
      this._apply(DEFAULT_STATE2);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (typeof this.plotter?.render === "function") this.plotter.render(this.snapshot);
    }
    _apply(state) {
      this.snapshot = buildSnapshot2(state);
      this.state = state;
      this.render();
      if (typeof this.onUpdate === "function") this.onUpdate(this.snapshot);
    }
  };

  // src/adapters/ui/binding-curve-ui.js
  var noBreak3 = (text) => text.replace(/ /g, "\xA0");
  var BindingCurveUIAdapter = class {
    /**
     * Wire INFO01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {BindingCurveExplorer | null} The explorer, or null when `#info01` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("info01");
      if (!host) return null;
      const canvas = host.querySelector("#info01-canvas");
      const slider = host.querySelector("#info01-nuclide");
      const sliderLabel = host.querySelector("#info01-nuclide-label");
      const compareButton = host.querySelector("#info01-compare");
      const comparison = host.querySelector("#info01-comparison");
      const resetButton = host.querySelector("#info01-reset");
      const description = host.querySelector("#info01-description");
      slider.min = "0";
      slider.max = String(CURVE_POINTS.length - 1);
      slider.step = "1";
      const showSnapshot = (snapshot) => {
        slider.value = String(snapshot.index);
        slider.setAttribute("aria-valuetext", `${snapshot.text.name} \u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 ${snapshot.text.massNumber}`);
        sliderLabel.textContent = noBreak3(`${snapshot.text.name} (A = ${snapshot.text.massNumber})`);
        compareButton.setAttribute("aria-pressed", String(snapshot.showComparison));
        comparison.textContent = snapshot.comparisonTh;
        comparison.classList.toggle("hidden", !snapshot.showComparison);
        host.querySelectorAll("[data-info01-value]").forEach((el3) => {
          el3.textContent = noBreak3(snapshot.text[el3.dataset.info01Value]);
        });
        host.querySelectorAll("[data-info01-unit]").forEach((el3) => {
          el3.textContent = snapshot.units[el3.dataset.info01Unit];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute(
          "aria-label",
          `\u0E01\u0E23\u0E32\u0E1F\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25: ${snapshot.summaryTh}` + (snapshot.showComparison ? ` \xB7 ${snapshot.comparisonTh}` : "")
        );
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new BindingCurvePlotter(renderer);
      } catch (err) {
        console.warn("[BindingCurve] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new BindingCurveExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) {
        renderer.onResize = () => explorer.render();
        canvas.addEventListener("click", (event) => {
          const box = canvas.getBoundingClientRect();
          const position = { x: event.clientX - box.left, y: event.clientY - box.top };
          const index = findIndexAt(explorer.getSnapshot(), plotter.size, position);
          if (index >= 0) explorer.selectIndex(index);
        });
      }
      slider.addEventListener("input", () => explorer.selectIndex(Number(slider.value)));
      compareButton.addEventListener("click", () => explorer.toggleComparison());
      resetButton.addEventListener("click", () => explorer.reset());
      return explorer;
    }
  };

  // src/utils/numeric-answer.js
  var THAI_DIGIT_ZERO = 3664;
  var SUPERSCRIPT_MAP = Object.freeze({
    "\u2070": "0",
    "\xB9": "1",
    "\xB2": "2",
    "\xB3": "3",
    "\u2074": "4",
    "\u2075": "5",
    "\u2076": "6",
    "\u2077": "7",
    "\u2078": "8",
    "\u2079": "9",
    "\u207B": "-",
    "\u207A": "+"
  });
  var DECIMAL = "(?:\\d+\\.?\\d*|\\.\\d+)";
  var PLAIN = new RegExp(`^[+-]?${DECIMAL}(?:[eE][+-]?\\d+)?$`);
  var TIMES_TEN = new RegExp(`^([+-]?${DECIMAL})[\xD7xX*\xB7\u22C5]10\\^?\\(?([+-]?\\d+)\\)?$`);
  var POWER_OF_TEN = /^([+-]?)10\^\(?([+-]?\d+)\)?$/;
  var FRACTION = new RegExp(`^([+-]?${DECIMAL})/(${DECIMAL})$`);
  var MAX_EXPONENT = 400;
  function normalise(text) {
    let out = "";
    let inSuperscript = false;
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (code >= THAI_DIGIT_ZERO && code <= THAI_DIGIT_ZERO + 9) {
        out += String(code - THAI_DIGIT_ZERO);
      } else if (Object.hasOwn(SUPERSCRIPT_MAP, ch)) {
        if (!inSuperscript && !/\^\(?$/.test(out)) out += "^";
        out += SUPERSCRIPT_MAP[ch];
      } else if (ch === "\u2212" || ch === "\u2013" || ch === "\u2014") {
        out += "-";
      } else if (/\s/u.test(ch)) {
      } else {
        out += ch;
      }
      inSuperscript = Object.hasOwn(SUPERSCRIPT_MAP, ch);
    }
    return out;
  }
  function parseNumericAnswer(input) {
    if (typeof input !== "string") return { ok: false, reason: "empty" };
    const text = normalise(input);
    if (text === "") return { ok: false, reason: "empty" };
    let value;
    let match;
    if (PLAIN.test(text)) {
      value = Number(text);
    } else if ((match = TIMES_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = Number(match[1]) * 10 ** exponent;
    } else if ((match = POWER_OF_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = (match[1] === "-" ? -1 : 1) * 10 ** exponent;
    } else if ((match = FRACTION.exec(text)) !== null) {
      const denominator = Number(match[2]);
      if (denominator === 0) return { ok: false, reason: "range" };
      value = Number(match[1]) / denominator;
    } else {
      return { ok: false, reason: "format" };
    }
    if (!Number.isFinite(value)) return { ok: false, reason: "range" };
    return { ok: true, value };
  }
  var BOUNDARY_SLACK = 1e-9;
  function isWithinRelativeTolerance(actual, expected, tolerance) {
    if (!Number.isFinite(expected)) {
      throw new RangeError(`expected must be a finite number (received: ${String(expected)})`);
    }
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new RangeError(`tolerance must be a non-negative number (received: ${String(tolerance)})`);
    }
    if (!Number.isFinite(actual)) return false;
    return Math.abs(actual - expected) <= Math.abs(expected) * tolerance * (1 + BOUNDARY_SLACK);
  }

  // src/utils/seeded-random.js
  function hashSeed(...parts) {
    let hash = 2166136261;
    const text = parts.map((part) => String(part)).join("");
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }
  function createSeededRandom(seed) {
    if (typeof seed !== "number" || !Number.isInteger(seed)) {
      throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    let state = seed >>> 0;
    return function next() {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomIndex(random, size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new RangeError(`size must be a positive integer (received: ${String(size)})`);
    }
    return Math.min(size - 1, Math.floor(random() * size));
  }
  function seededShuffle(items, random) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomIndex(random, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // src/application/assessment-bank.js
  var QUESTION_CATEGORIES = Object.freeze([
    Object.freeze({ id: "concept", shortTh: "\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14", titleTh: "\u0E2B\u0E21\u0E27\u0E14 1 \xB7 \u0E41\u0E19\u0E27\u0E04\u0E34\u0E14\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E41\u0E25\u0E30\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A" }),
    Object.freeze({ id: "calculation", shortTh: "\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13", titleTh: "\u0E2B\u0E21\u0E27\u0E14 2 \xB7 \u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27" }),
    Object.freeze({ id: "application", shortTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C", titleTh: "\u0E2B\u0E21\u0E27\u0E14 3 \xB7 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C" })
  ]);
  var PART_LABELS = Object.freeze({
    A: "PART A",
    B: "PART B",
    C: "PART C",
    D: "PART D"
  });
  var QuestionGenerationError = class extends Error {
    /**
     * @param {string} templateId
     * @param {number} retries - Regenerations that were tried after the first candidate.
     */
    constructor(templateId, retries) {
      super(`Question ${templateId} could not be generated safely after ${retries} retries`);
      this.name = "QuestionGenerationError";
      this.templateId = templateId;
      this.retries = retries;
      this.code = "GENERATION_FAILED";
      this.messageTh = "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E02\u0E49\u0E2D\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E42\u0E1B\u0E23\u0E14\u0E41\u0E08\u0E49\u0E07\u0E04\u0E23\u0E39\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
    }
  };
  var { mp: mp2, mn: mn2, me: me2 } = CONSTITUENT_MASSES_U;
  var { mH: mH2 } = HYDROGEN_MASSES_U;
  var math = (latex) => `\\(${latex}\\)`;
  var namedNuclide = (item) => `${item.nameTh} ${math(nuclearSymbolLatex(item))}`;
  var U_TO_MEV_LATEX = `${U_TO_MEV}\\ \\text{MeV/u}`;
  var PARTICLES_LATEX = `m_p = ${massLatex(mp2)},\\ m_n = ${massLatex(mn2)},\\ m_e = ${massLatex(me2)}`;
  var HYDROGEN_LATEX = `m_H = ${massLatex(mH2)},\\ m_n = ${massLatex(mn2)}`;
  var PARTICLES_TH = `\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${mp2}, ${mn2} \u0E41\u0E25\u0E30 ${me2} u \u0E15\u0E32\u0E21\u0E25\u0E33\u0E14\u0E31\u0E1A`;
  var HYDROGEN_TH = `\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${mH2} u \u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${mn2} u`;
  var ENERGY_TH = `\u0E41\u0E25\u0E30\u0E21\u0E27\u0E25 1 u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 ${U_TO_MEV} MeV`;
  function analyseNuclide(id, equationId = "20.2a") {
    const item = getNuclide(id);
    const { Z, A, atomicMassU } = item;
    const N = neutronNumber(Z, A);
    const isA = equationId === "20.2a";
    const total = isA ? constituentMass(Z, A) : hydrogenConstituentMass(Z, A);
    const massDefect = isA ? massDefectFromConstituents(Z, A, atomicMassU) : massDefectFromHydrogen(Z, A, atomicMassU);
    const energy = bindingEnergyMeV(massDefect);
    const given = [
      `${nuclearSymbolLatex(item)}:\\ Z = ${Z},\\ N = ${N},\\ A = ${A}`,
      `m_{\\text{atom}} = ${massLatex(atomicMassU)}`,
      isA ? PARTICLES_LATEX : HYDROGEN_LATEX
    ];
    const sum = isA ? `${Z}(${formatMassU(mp2)}) + ${N}(${formatMassU(mn2)}) + ${Z}(${formatMassU(me2)})` : `${Z}(${formatMassU(mH2)}) + ${N}(${formatMassU(mn2)})`;
    const steps = [
      {
        labelTh: `\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (${equationId})`,
        latex: `${isA ? `${Z}m_p + ${N}m_n + ${Z}m_e` : `${Z}m_H + ${N}m_n`} = ${sum} = ${massLatex(total)}`
      },
      {
        labelTh: "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 = \u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A \u2212 \u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21",
        latex: `\\Delta m = ${formatMassU(total)} - ${formatMassU(atomicMassU)} = ${massLatex(massDefect)}`
      }
    ];
    return { item, N, massDefect, energy, energyPerNucleon: bindingEnergyPerNucleon(energy, A), given, steps };
  }
  var energyStep = (massDefect, energy) => ({
    labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1b)",
    latex: `E = (\\Delta m)(${U_TO_MEV_LATEX}) = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV_LATEX}) = ${energyLatex(energy)}`
  });
  var perNucleonStep = (energy, A, energyPerNucleon) => ({
    labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.3b)",
    latex: `\\dfrac{E}{A} = \\dfrac{${energyLatex(energy)}}{${A}\\ \\text{nucleons}} = ${perNucleonLatex(energyPerNucleon)}`
  });
  var isBound = (id) => analyseNuclide(id).massDefect > 0;
  var asPrinted = (value) => Number(formatMeV(value));
  function choiceTemplate(def) {
    return Object.freeze({ type: "choice", kind: "concept", ...def });
  }
  function numericTemplate(def) {
    return Object.freeze({ type: "numeric", kind: "calculation", tolerance: APP_CONFIG.numericAnswerTolerance, ...def });
  }
  var STANDARD_DATA_NOTE2 = Object.freeze({ kind: "info", textTh: "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E0A\u0E49\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 (NIST/CODATA) \u0E08\u0E36\u0E07\u0E15\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E40\u0E25\u0E47\u0E01\u0E19\u0E49\u0E2D\u0E22" });
  var BOOK = "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2A\u0E2A\u0E27\u0E17. \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C \u0E40\u0E25\u0E48\u0E21 6";
  var provenance = (sourceTh) => ({ mode }) => mode === "standard" ? `${BOOK} \xB7 ${sourceTh}` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \xB7 ${sourceTh} \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E32\u0E01 NIST)`;
  function bindingEnergyTemplate({ id, standardNuclide, pool, sourceTh, decimals, standardDataChanged = false }) {
    return numericTemplate({
      id,
      category: "calculation",
      part: "C",
      tolerance: APP_CONFIG.atomicMassAnswerTolerance,
      standard: Object.freeze({ nuclide: standardNuclide }),
      grid: Object.freeze({ nuclide: pool }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: provenance(sourceTh),
      unitLabel: "MeV",
      build: ({ nuclide: nuclide2 }) => {
        const { item, massDefect, energy, given, steps } = analyseNuclide(nuclide2);
        return {
          stemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(item.atomicMassU)} u \u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 MeV (${PARTICLES_TH} ${ENERGY_TH})`,
          expected: energy,
          expectedText: `${formatMeV(energy, decimals)} MeV`,
          solution: {
            given,
            steps: [...steps, energyStep(massDefect, energy)],
            answerLatex: `E = ${energyLatex(energy, decimals)}`,
            notes: standardDataChanged && nuclide2 === standardNuclide ? [STANDARD_DATA_NOTE2] : []
          }
        };
      }
    });
  }
  function perNucleonTemplate({ id, standardNuclide, pool, sourceTh, equationId, stemOf, decimals, standardDataChanged = false }) {
    return numericTemplate({
      id,
      category: "calculation",
      part: "D",
      tolerance: APP_CONFIG.atomicMassAnswerTolerance,
      standard: Object.freeze({ nuclide: standardNuclide }),
      grid: Object.freeze({ nuclide: pool }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: provenance(sourceTh),
      unitLabel: "MeV/nucleon",
      build: ({ nuclide: nuclide2 }) => {
        const { item, massDefect, energy, energyPerNucleon, given, steps } = analyseNuclide(nuclide2, equationId);
        return {
          stemTh: `${stemOf(item)} (${equationId === "20.2a" ? PARTICLES_TH : HYDROGEN_TH} ${ENERGY_TH})`,
          expected: energyPerNucleon,
          expectedText: `${formatMeV(energyPerNucleon, decimals)} MeV/nucleon`,
          solution: {
            given,
            steps: [...steps, energyStep(massDefect, energy), perNucleonStep(energy, item.A, energyPerNucleon)],
            answerLatex: `\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleon, decimals)}`,
            notes: standardDataChanged && nuclide2 === standardNuclide ? [STANDARD_DATA_NOTE2] : []
          }
        };
      }
    });
  }
  var URANIUM = analyseNuclide("U-238");
  var CALCIUM = analyseNuclide("Ca-40");
  var TEMPLATES = Object.freeze([
    // ============================== Category 1 — concept ==============================
    choiceTemplate({
      id: "C1",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 ${BOOK} \u0E2B\u0E19\u0E49\u0E32 115 \u0E41\u0E25\u0E30\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 1`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E14\u0E36\u0E07\u0E14\u0E39\u0E14\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19" },
        { id: "b", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E14\u0E36\u0E07\u0E14\u0E39\u0E14\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E01\u0E25\u0E49\u0E01\u0E31\u0E19\u0E21\u0E32\u0E01 \u0E17\u0E31\u0E49\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E17\u0E35\u0E48\u0E21\u0E35\u0E02\u0E19\u0E32\u0E14\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19" },
        { id: "d", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E17\u0E35\u0E48\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E14\u0E36\u0E07\u0E14\u0E39\u0E14\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E2B\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E23\u0E2D\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E14\u0E36\u0E07\u0E14\u0E39\u0E14\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E38\u0E01\u0E04\u0E39\u0E48 \u0E44\u0E21\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E40\u0E01\u0E34\u0E14\u0E43\u0E19\u0E23\u0E30\u0E22\u0E30\u0E43\u0E01\u0E25\u0E49\u0E21\u0E32\u0E01 \u0E04\u0E37\u0E2D\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 \u0E41\u0E23\u0E07\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E15\u0E48\u0E2D\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E0B\u0E36\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E23\u0E2D\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E14\u0E49\u0E14\u0E49\u0E27\u0E22\u0E41\u0E23\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32"
    }),
    choiceTemplate({
      id: "C2",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.1 \u0E02\u0E49\u0E2D 2 \u0E2B\u0E19\u0E49\u0E32 129`,
      stemTh: "\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E15\u0E38\u0E43\u0E14\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E41\u0E25\u0E30\u0E21\u0E35\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 20 \u0E16\u0E36\u0E07 83 \u0E08\u0E36\u0E07\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19",
      options: [
        { id: "a", textTh: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E25\u0E1A \u0E08\u0E36\u0E07\u0E2B\u0E31\u0E01\u0E25\u0E49\u0E32\u0E07\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E1A\u0E27\u0E01\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E2B\u0E32\u0E22\u0E44\u0E1B" },
        { id: "c", textTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E43\u0E19\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21 \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E21\u0E35\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E21\u0E32\u0E01\u0E1E\u0E2D\u0E17\u0E35\u0E48\u0E08\u0E30\u0E0A\u0E14\u0E40\u0E0A\u0E22\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E22\u0E34\u0E48\u0E07\u0E21\u0E35\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E32\u0E01 \u0E22\u0E34\u0E48\u0E07\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E40\u0E2A\u0E21\u0E2D \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E27\u0E21\u0E01\u0E47\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01 \u0E41\u0E15\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E44\u0E14\u0E49 \u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E43\u0E19\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E21\u0E32\u0E30\u0E2A\u0E21\u0E08\u0E36\u0E07\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23 \u0E41\u0E15\u0E48\u0E16\u0E49\u0E32\u0E21\u0E32\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E01\u0E47\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E"
    }),
    choiceTemplate({
      id: "C3",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 \u0E02\u0E49\u0E2D\u0E2A\u0E23\u0E38\u0E1B\u0E08\u0E32\u0E01\u0E01\u0E23\u0E32\u0E1F N\u2013Z ${BOOK} \u0E2B\u0E19\u0E49\u0E32 118\u2013119 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM02`,
      stemTh: "\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E15\u0E38\u0E43\u0E14\u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 83",
      options: [
        { id: "a", textTh: "\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E35\u0E21\u0E32\u0E01\u0E08\u0E19\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E0A\u0E14\u0E40\u0E0A\u0E22\u0E44\u0E14\u0E49 \u0E41\u0E21\u0E49\u0E08\u0E30\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19" },
        { id: "b", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E21\u0E35\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C" },
        { id: "c", textTh: "\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01" },
        { id: "d", textTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E2D\u0E37\u0E48\u0E19\u0E17\u0E38\u0E01\u0E0A\u0E19\u0E34\u0E14" }
      ],
      correctOptionId: "a",
      explanationTh: "\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E40\u0E01\u0E34\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 \u0E41\u0E15\u0E48\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E40\u0E01\u0E34\u0E14\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E17\u0E38\u0E01\u0E04\u0E39\u0E48 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 83 \u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E08\u0E36\u0E07\u0E0A\u0E14\u0E40\u0E0A\u0E22\u0E41\u0E23\u0E07\u0E1C\u0E25\u0E31\u0E01\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E43\u0E2B\u0E0D\u0E48\u0E21\u0E35\u0E04\u0E48\u0E32\u0E21\u0E32\u0E01 \u0E41\u0E15\u0E48\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E19\u0E31\u0E49\u0E19\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23"
    }),
    choiceTemplate({
      id: "C4",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.1 \u0E02\u0E49\u0E2D 3 \u0E2B\u0E19\u0E49\u0E32 129 \u0E41\u0E25\u0E30\u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 3`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E04\u0E37\u0E2D\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2B\u0E25\u0E38\u0E14\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E2D\u0E30\u0E15\u0E2D\u0E21" },
        { id: "b", textTh: "\u0E04\u0E37\u0E2D\u0E1C\u0E25\u0E15\u0E48\u0E32\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A" },
        { id: "c", textTh: "\u0E04\u0E37\u0E2D\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2B\u0E32\u0E22\u0E44\u0E1B\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E41\u0E15\u0E01\u0E2D\u0E2D\u0E01 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19" },
        { id: "d", textTh: "\u0E04\u0E37\u0E2D\u0E1C\u0E25\u0E15\u0E48\u0E32\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E01\u0E31\u0E1A\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u0E0B\u0E36\u0E48\u0E07\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27" }
      ],
      correctOptionId: "d",
      explanationTh: `\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E23\u0E27\u0E21\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u0E08\u0E30\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E2B\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E41\u0E22\u0E01\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19 \u0E2A\u0E48\u0E27\u0E19\u0E02\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E17\u0E35\u0E48\u0E41\u0E15\u0E01\u0E15\u0E48\u0E32\u0E07\u0E01\u0E31\u0E19\u0E19\u0E35\u0E49\u0E04\u0E37\u0E2D\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 \u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 ${math("E = (\\Delta m)c^2")}`
    }),
    choiceTemplate({
      id: "C5",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 4`,
      stemTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E21\u0E35\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E40\u0E2A\u0E21\u0E2D\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48",
      options: [
        { id: "a", textTh: "\u0E40\u0E2A\u0E21\u0E2D \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E1A\u0E2D\u0E01\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07" },
        { id: "b", textTh: "\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E21\u0E2D \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E15\u0E32\u0E21\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E01\u0E32\u0E23\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E15\u0E49\u0E2D\u0E07\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E21\u0E2D \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E01\u0E27\u0E48\u0E32\u0E40\u0E2A\u0E21\u0E2D" },
        { id: "d", textTh: "\u0E40\u0E2A\u0E21\u0E2D \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E44\u0E21\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E22\u0E34\u0E48\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E21\u0E35\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01 \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E22\u0E34\u0E48\u0E07\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E15\u0E49\u0E2D\u0E07\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E17\u0E31\u0E49\u0E07\u0E19\u0E35\u0E49 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E2D\u0E32\u0E08\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E01\u0E47\u0E44\u0E14\u0E49 \u0E02\u0E36\u0E49\u0E19\u0E2D\u0E22\u0E39\u0E48\u0E01\u0E31\u0E1A\u0E1B\u0E31\u0E08\u0E08\u0E31\u0E22\u0E2D\u0E37\u0E48\u0E19\u0E14\u0E49\u0E27\u0E22"
    }),
    choiceTemplate({
      id: "C6",
      category: "concept",
      part: "A",
      provenanceTh: `PART A \xB7 \u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C ${BOOK} \u0E2B\u0E19\u0E49\u0E32 116\u2013117 \xB7 \u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32`,
      stemTh: `\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A ${math(nuclearSymbolLatex(getNuclide("Al-27")))} \u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14`,
      options: [
        { id: "a", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 13 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 14 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 14 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 13 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 13 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 27 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 27 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 13 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" }
      ],
      correctOptionId: "a",
      explanationTh: `\u0E43\u0E19\u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C ${math("{}^{A}_{Z}\\text{X}")} \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E1A\u0E19\u0E04\u0E37\u0E2D\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25 A (\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19) \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E25\u0E48\u0E32\u0E07\u0E04\u0E37\u0E2D\u0E40\u0E25\u0E02\u0E2D\u0E30\u0E15\u0E2D\u0E21 Z (\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19) \u0E08\u0E36\u0E07\u0E21\u0E35\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 13 \u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E21\u0E35\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 ${math("N = A - Z = 27 - 13 = 14")} \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19`
    }),
    choiceTemplate({
      id: "C7",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 \u0E0A\u0E27\u0E19\u0E04\u0E34\u0E14 ${BOOK} \u0E2B\u0E19\u0E49\u0E32 127`,
      stemTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01 ${math("{}^{56}_{26}\\text{Fe}")} \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21 ${math("{}^{23}_{11}\\text{Na}")} \u0E02\u0E49\u0E2D\u0E43\u0E14\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A`,
      options: [
        { id: "a", textTh: "\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E22\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32" },
        { id: "b", textTh: "\u0E22\u0E32\u0E01\u0E07\u0E48\u0E32\u0E22\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E44\u0E21\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E08\u0E38" },
        { id: "c", textTh: "\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E07\u0E48\u0E32\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E1C\u0E25\u0E31\u0E01\u0E01\u0E31\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32" },
        { id: "d", textTh: "\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E22\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32" }
      ],
      correctOptionId: "d",
      explanationTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E04\u0E37\u0E2D\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E21\u0E35\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E01\u0E32\u0E23\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E08\u0E36\u0E07\u0E22\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21"
    }),
    // ============================== Category 2 — calculation ==============================
    bindingEnergyTemplate({
      id: "N1",
      standardNuclide: "C-12",
      pool: ["Li-7", "C-13", "O-16", "O-17", "Al-27"],
      sourceTh: "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.1 \u0E2B\u0E19\u0E49\u0E32 123",
      decimals: 2
    }),
    bindingEnergyTemplate({
      id: "N2",
      standardNuclide: "Cl-35",
      pool: ["Ca-40", "Mn-55", "Kr-84", "Cd-110", "Ba-138"],
      sourceTh: "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.2 \u0E01 \u0E2B\u0E19\u0E49\u0E32 125",
      decimals: 1
    }),
    perNucleonTemplate({
      id: "N3",
      standardNuclide: "Fe-56",
      pool: ["O-16", "Al-27", "Ba-138", "W-182", "Au-197", "Pb-208", "Bi-209"],
      sourceTh: "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.3 \u0E01 \u0E2B\u0E19\u0E49\u0E32 128",
      equationId: "20.2b",
      decimals: 2,
      standardDataChanged: true,
      stemOf: (item) => `\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(item.atomicMassU)} u \u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 MeV/nucleon`
    }),
    bindingEnergyTemplate({
      id: "N4",
      standardNuclide: "U-238",
      pool: ["Cd-114", "W-182", "Au-197", "Pb-208", "Bi-209"],
      sourceTh: "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 1 \u0E02 \u0E2B\u0E19\u0E49\u0E32 130",
      decimals: 3,
      standardDataChanged: true
    }),
    numericTemplate({
      id: "N5",
      category: "calculation",
      part: "C",
      tolerance: APP_CONFIG.atomicMassAnswerTolerance,
      standard: Object.freeze({ nuclide: "Ca-40" }),
      // K-39 is left out: its mass defect is close to that of Ca-40.
      grid: Object.freeze({ nuclide: ["Al-27", "Cl-35", "Mn-55", "Fe-56", "Kr-84"] }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: provenance("\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 2 \u0E01 \u0E2B\u0E19\u0E49\u0E32 130"),
      unitLabel: "u",
      build: ({ nuclide: nuclide2 }) => {
        const { item, massDefect, given, steps } = analyseNuclide(nuclide2);
        return {
          stemTh: `\u0E08\u0E07\u0E2B\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(item.atomicMassU)} u \u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 u (${PARTICLES_TH})`,
          expected: massDefect,
          expectedText: `${formatMassU(massDefect)} u`,
          solution: {
            given,
            steps,
            answerLatex: `\\Delta m = ${massLatex(massDefect)} = ${scientificLatex(massDefect * U_TO_KG, 3, "\\text{kg}")}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N6",
      category: "calculation",
      part: "D",
      standard: Object.freeze({ nuclide: "He-4" }),
      grid: Object.freeze({ nuclide: ["Fe-56", "Kr-84", "Cd-110", "Cd-114"] }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: ({ mode }) => mode === "standard" ? `${BOOK} \xB7 \u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 4 \u0E2B\u0E19\u0E49\u0E32 130` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \xB7 \u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 4 \u0E2B\u0E19\u0E49\u0E32 130 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E04\u0E33\u0E19\u0E27\u0E13\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07 NIST)`,
      unitLabel: "u",
      build: ({ nuclide: nuclide2 }) => {
        const { item, energyPerNucleon: computed } = analyseNuclide(nuclide2);
        const energyPerNucleon = asPrinted(computed);
        const massDefect = massDefectFromBindingEnergyPerNucleon(energyPerNucleon, item.A);
        const energy = energyPerNucleon * item.A;
        return {
          stemTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${formatMeV(energyPerNucleon)} MeV/nucleon \u0E08\u0E07\u0E2B\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E19\u0E35\u0E49\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 u (\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25 1 u \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 ${U_TO_MEV} MeV)`,
          expected: massDefect,
          decimals: 3,
          solution: {
            given: [`\\dfrac{E}{A} = ${perNucleonLatex(energyPerNucleon)}`, `A = ${item.A}`],
            steps: [
              {
                labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A",
                latex: `E = (${item.A}\\ \\text{nucleons})(${perNucleonLatex(energyPerNucleon)}) = ${energyLatex(energy)}`
              },
              {
                labelTh: "\u0E08\u0E31\u0E14\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1b) \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2B\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25",
                latex: `\\Delta m = \\dfrac{E}{${U_TO_MEV_LATEX}} = \\dfrac{${energyLatex(energy)}}{${U_TO_MEV_LATEX}} = ${massLatex(massDefect)}`
              }
            ],
            answerLatex: `\\Delta m \\approx ${formatLatexSignificant(massDefect, 3)}\\ \\text{u}`,
            notes: nuclide2 === "He-4" ? [STANDARD_DATA_NOTE2] : []
          }
        };
      }
    }),
    perNucleonTemplate({
      id: "N7",
      standardNuclide: "Li-7",
      pool: ["H-2", "C-12", "C-13", "O-17"],
      sourceTh: "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 5 \u0E2B\u0E19\u0E49\u0E32 130",
      equationId: "20.2a",
      decimals: 2,
      standardDataChanged: true,
      stemOf: (item) => `\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E43\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E16\u0E39\u0E01\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E44\u0E27\u0E49\u0E14\u0E49\u0E27\u0E22\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 \u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 MeV/nucleon \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${formatMassU(item.atomicMassU)} u`
    }),
    numericTemplate({
      id: "N8",
      category: "calculation",
      part: "C",
      standard: Object.freeze({ nuclide: "Ni-60" }),
      grid: Object.freeze({ nuclide: ["Cl-35", "K-39", "Ca-40", "Mn-55", "Kr-84"] }),
      check: ({ nuclide: nuclide2 }) => nuclide2 in GIVEN_BINDING_DATA || isBound(nuclide2),
      provenanceTh: ({ mode }) => mode === "standard" ? `${BOOK} \xB7 \u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 2 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E1B\u0E23\u0E31\u0E1A\u0E04\u0E33\u0E16\u0E32\u0E21\u0E2A\u0E38\u0E14\u0E17\u0E49\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E44\u0E14\u0E49)` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \xB7 \u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 2 \u0E2B\u0E19\u0E49\u0E32 213 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E04\u0E33\u0E19\u0E27\u0E13\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E32\u0E01 NIST)`,
      unitLabel: "u",
      build: ({ nuclide: nuclide2 }) => {
        const given = GIVEN_BINDING_DATA[nuclide2];
        const item = given ?? getNuclide(nuclide2);
        const energy = given ? given.energyMeV : asPrinted(analyseNuclide(nuclide2).energy);
        const { Z, A } = item;
        const N = neutronNumber(Z, A);
        const massDefect = massDefectFromBindingEnergy(energy);
        const total = constituentMass(Z, A);
        const atomicMass = atomicMassFromBindingEnergy(Z, A, energy);
        const below = A - atomicMass;
        return {
          stemTh: `\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 ${formatMeV(energy)} MeV \u0E08\u0E07\u0E2B\u0E32\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E02\u0E2D\u0E07${item.nameTh} \u0E41\u0E25\u0E49\u0E27\u0E15\u0E2D\u0E1A\u0E27\u0E48\u0E32\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 ${A} u \u0E2D\u0E22\u0E39\u0E48\u0E01\u0E35\u0E48 u (${PARTICLES_TH} ${ENERGY_TH})`,
          expected: below,
          expectedText: `${formatMassU(below)} u (\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(atomicMass)} u)`,
          solution: {
            given: [`Z = ${Z},\\ N = ${N},\\ A = ${A}`, `E = ${energyLatex(energy)}`, PARTICLES_LATEX],
            steps: [
              {
                labelTh: "\u0E2B\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E08\u0E32\u0E01\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27",
                latex: `\\Delta m = \\dfrac{E}{${U_TO_MEV_LATEX}} = \\dfrac{${energyLatex(energy)}}{${U_TO_MEV_LATEX}} = ${massLatex(massDefect)}`
              },
              {
                labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E2D\u0E30\u0E15\u0E2D\u0E21",
                latex: `${Z}m_p + ${N}m_n + ${Z}m_e = ${massLatex(total)}`
              },
              {
                labelTh: "\u0E08\u0E31\u0E14\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.2a) \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2B\u0E32\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21",
                latex: `m_{\\text{atom}} = ${formatMassU(total)} - ${formatMassU(massDefect)} = ${massLatex(atomicMass)}`
              },
              {
                labelTh: `\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A ${A} u`,
                latex: `${A}\\ \\text{u} - ${massLatex(atomicMass)} = ${massLatex(below)}`
              }
            ],
            answerLatex: `m_{\\text{atom}} = ${massLatex(atomicMass)}\\quad\\Rightarrow\\quad ${massLatex(below)}`,
            notes: [
              ...nuclide2 === "Ni-60" ? [STANDARD_DATA_NOTE2] : [],
              {
                kind: "info",
                textTh: `\u0E15\u0E49\u0E2D\u0E07\u0E04\u0E34\u0E14\u0E40\u0E25\u0E02\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 5 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E15\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01 ${A} u \u0E40\u0E1E\u0E35\u0E22\u0E07\u0E40\u0E25\u0E47\u0E01\u0E19\u0E49\u0E2D\u0E22`
              }
            ]
          }
        };
      }
    }),
    // ============================== Category 3 — application ==============================
    numericTemplate({
      id: "A1",
      category: "application",
      part: "C",
      standard: Object.freeze({ nuclide: "H-2" }),
      grid: Object.freeze({ nuclide: ["Li-7", "C-12", "O-16", "Al-27", "Fe-56"] }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: provenance("\u0E01\u0E23\u0E13\u0E35\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19 \u0E2B\u0E19\u0E49\u0E32 120\u2013122 (\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32)"),
      unitLabel: "MeV",
      build: ({ nuclide: nuclide2 }) => {
        const { item, N, massDefect, energy } = analyseNuclide(nuclide2);
        const { Z, A, atomicMassU } = item;
        const nucleus = nuclearMass(Z, atomicMassU);
        const nucleons = nucleonMass(Z, A);
        const isDeuteron = nuclide2 === "H-2";
        return {
          stemTh: `${isDeuteron ? "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19" : "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07"}${isDeuteron ? ` ${math(nuclearSymbolLatex(item))}` : namedNuclide(item)} \u0E21\u0E35\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A ${formatMassU(nucleus)} u (\u0E44\u0E21\u0E48\u0E23\u0E27\u0E21\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19) \u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E35\u0E48 MeV \u0E08\u0E36\u0E07\u0E08\u0E30\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E1E\u0E2D\u0E14\u0E35 (\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${mp2} u \u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${mn2} u ${ENERGY_TH})`,
          expected: energy,
          expectedText: `${formatMeV(energy)} MeV`,
          solution: {
            given: [
              `Z = ${Z},\\ N = ${N}`,
              `m_{\\text{nucleus}} = ${massLatex(nucleus)}`,
              `m_p = ${massLatex(mp2)},\\ m_n = ${massLatex(mn2)}`
            ],
            steps: [
              {
                labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 (\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E23\u0E27\u0E21\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19)",
                latex: `${Z}(${formatMassU(mp2)}) + ${N}(${formatMassU(mn2)}) = ${massLatex(nucleons)}`
              },
              {
                labelTh: "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25",
                latex: `\\Delta m = ${formatMassU(nucleons)} - ${formatMassU(nucleus)} = ${massLatex(massDefect)}`
              },
              energyStep(massDefect, energy)
            ],
            answerLatex: `E = ${energyLatex(energy)}`,
            notes: isDeuteron ? [{ kind: "info", textTh: "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E14\u0E49\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E41\u0E01\u0E21\u0E21\u0E32\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49" }] : []
          }
        };
      }
    }),
    choiceTemplate({
      id: "A2",
      category: "application",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 20.1 \u0E02\u0E49\u0E2D 3 \u0E2B\u0E19\u0E49\u0E32 130`,
      stemTh: `\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 ${formatMeV(URANIUM.energy)} MeV \u0E2A\u0E48\u0E27\u0E19\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21-40 \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 ${formatMeV(CALCIUM.energy)} MeV \u0E02\u0E49\u0E2D\u0E43\u0E14\u0E15\u0E35\u0E04\u0E27\u0E32\u0E21\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07`,
      options: [
        { id: "a", textTh: "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32" },
        { id: "b", textTh: "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32" },
        { id: "c", textTh: "\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E43\u0E19\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21-40 \u0E16\u0E39\u0E01\u0E22\u0E36\u0E14\u0E44\u0E27\u0E49\u0E41\u0E19\u0E48\u0E19\u0E01\u0E27\u0E48\u0E32\u0E42\u0E14\u0E22\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 \u0E41\u0E15\u0E48 E/A \u0E40\u0E1E\u0E35\u0E22\u0E07\u0E04\u0E48\u0E32\u0E40\u0E14\u0E35\u0E22\u0E27\u0E43\u0E0A\u0E49\u0E15\u0E31\u0E14\u0E2A\u0E34\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" },
        { id: "d", textTh: "\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21-40 \u0E15\u0E49\u0E2D\u0E07\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E40\u0E2A\u0E21\u0E2D \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32" }
      ],
      correctOptionId: "c",
      explanationTh: `\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21-40 \u0E21\u0E35 E/A = ${formatMeV(CALCIUM.energy)}/40 = ${formatMeV(CALCIUM.energyPerNucleon)} MeV/nucleon \u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35 E/A = ${formatMeV(URANIUM.energy)}/238 = ${formatMeV(URANIUM.energyPerNucleon)} MeV/nucleon E/A \u0E1A\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E16\u0E39\u0E01\u0E22\u0E36\u0E14\u0E44\u0E27\u0E49\u0E41\u0E19\u0E48\u0E19\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E43\u0E14\u0E42\u0E14\u0E22\u0E40\u0E09\u0E25\u0E35\u0E48\u0E22 \u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E44\u0E1B\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E41\u0E19\u0E48\u0E19\u0E01\u0E27\u0E48\u0E32\u0E44\u0E14\u0E49 \u0E41\u0E15\u0E48 E/A \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E15\u0E31\u0E14\u0E2A\u0E34\u0E19\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E08\u0E30\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E14\u0E49\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E2B\u0E25\u0E31\u0E07\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E21\u0E27\u0E25\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07 \u0E08\u0E36\u0E07\u0E21\u0E35\u0E1A\u0E32\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35 E/A \u0E2A\u0E39\u0E07\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E41\u0E15\u0E48\u0E22\u0E31\u0E07\u0E2A\u0E25\u0E32\u0E22\u0E44\u0E14\u0E49 (\u0E14\u0E39\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19\u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D 20.2)`,
      explanationSourceTh: "\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 \xB7 NIST Atomic Weights and Isotopic Compositions \xB7 \u0E04\u0E33\u0E19\u0E27\u0E13\u0E14\u0E49\u0E27\u0E22 1 u = " + U_TO_MEV + " MeV"
    }),
    numericTemplate({
      id: "A3",
      category: "application",
      part: "C",
      standard: Object.freeze({ nuclide: "C-12" }),
      grid: Object.freeze({ nuclide: ["Li-7", "O-16", "Al-27", "Cl-35", "Mn-55"] }),
      check: ({ nuclide: nuclide2 }) => isBound(nuclide2),
      provenanceTh: provenance("\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 20.1 \u0E2B\u0E19\u0E49\u0E32 123\u2013124 (\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E08\u0E39\u0E25)"),
      unitLabel: "J",
      build: ({ nuclide: nuclide2 }) => {
        const { item, massDefect } = analyseNuclide(nuclide2);
        const massKg = massDefect * U_TO_KG;
        const energy = bindingEnergyJoules(massDefect);
        const massKgLatex = `${formatLatexSignificant(massKg, 4)}\\ \\text{kg}`;
        const speedLatex = `${formatLatexSignificant(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`;
        return {
          stemTh: `\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E02\u0E2D\u0E07${namedNuclide(item)} \u0E21\u0E35\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25 ${formatMassU(massDefect)} u \u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E08\u0E39\u0E25 (\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49 ${math(`1\\ \\text{u} = ${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}`)} \u0E41\u0E25\u0E30 ${math(`c = ${speedLatex}`)})`,
          expected: energy,
          decimals: 3,
          solution: {
            given: [
              `\\Delta m = ${massLatex(massDefect)}`,
              `1\\ \\text{u} = ${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}`,
              `c = ${speedLatex}`
            ],
            steps: [
              { labelTh: "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21", latex: `\\Delta m = (${formatMassU(massDefect)})(${formatLatexSignificant(U_TO_KG, 7)}\\ \\text{kg}) = ${massKgLatex}` },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 (20.1a)", latex: `E = (\\Delta m)c^2 = (${massKgLatex})(${speedLatex})^2` },
              { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: "\\text{kg}\\cdot(\\text{m/s})^2 = \\text{J}" }
            ],
            answerLatex: `E \\approx ${scientificLatex(energy, 3, "\\text{J}")}`,
            notes: []
          }
        };
      }
    }),
    choiceTemplate({
      id: "A4",
      category: "application",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E2B\u0E19\u0E49\u0E32 127 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A INFO01`,
      stemTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E43\u0E14\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E2D\u0E37\u0E48\u0E19",
      options: [
        { id: "a", textTh: "\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 1\u201320" },
        { id: "b", textTh: "\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 55\u201370" },
        { id: "c", textTh: "\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 110\u2013140" },
        { id: "d", textTh: "\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 200\u2013238" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E25\u0E02\u0E21\u0E27\u0E25\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 55\u201370 \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32\u0E0A\u0E48\u0E27\u0E07\u0E2D\u0E37\u0E48\u0E19 \u0E42\u0E14\u0E22\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25-62 \u0E21\u0E35\u0E04\u0E48\u0E32\u0E21\u0E32\u0E01\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14 \u0E2A\u0E48\u0E27\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E43\u0E2B\u0E0D\u0E48\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21-238 \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E21\u0E32\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E41\u0E15\u0E48\u0E04\u0E48\u0E32\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32"
    }),
    numericTemplate({
      id: "A5",
      category: "application",
      part: "D",
      tolerance: APP_CONFIG.atomicMassAnswerTolerance,
      standard: Object.freeze({ heavy: "Cd-114", light: "K-39" }),
      grid: Object.freeze({ heavy: ["Kr-84", "Cd-110", "Ba-138", "W-182"], light: ["Al-27", "Cl-35", "Ca-40"] }),
      check: ({ heavy, light }) => isBound(heavy) && isBound(light),
      provenanceTh: ({ mode }) => mode === "standard" ? `\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E32\u0E01${BOOK} \xB7 \u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 1 \u0E2B\u0E19\u0E49\u0E32 213 (\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A)` : `\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E08\u0E32\u0E01${BOOK} \xB7 \u0E42\u0E08\u0E17\u0E22\u0E4C\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 1 \u0E2B\u0E19\u0E49\u0E32 213 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A`,
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ heavy, light }) => {
        const big = analyseNuclide(heavy);
        const small = analyseNuclide(light);
        const ratio = big.energy / small.energy;
        const massOf = ({ item }) => `${namedNuclide(item)} \u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25\u0E2D\u0E30\u0E15\u0E2D\u0E21 ${formatMassU(item.atomicMassU)} u`;
        const resultOf = ({ item, massDefect, energy }) => ({
          labelTh: `\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E02\u0E2D\u0E07${item.nameTh}`,
          latex: `\\Delta m = ${massLatex(massDefect)},\\quad E = (${formatMassU(massDefect)}\\ \\text{u})(${U_TO_MEV_LATEX}) = ${energyLatex(energy)}`
        });
        return {
          stemTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07${massOf(big)} \u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07${massOf(small)} (${PARTICLES_TH} ${ENERGY_TH})`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [
              `m_{\\text{${big.item.symbol}-${big.item.A}}} = ${massLatex(big.item.atomicMassU)}`,
              `m_{\\text{${small.item.symbol}-${small.item.A}}} = ${massLatex(small.item.atomicMassU)}`,
              PARTICLES_LATEX
            ],
            steps: [
              resultOf(big),
              resultOf(small),
              { labelTh: "\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21", latex: `\\dfrac{${energyLatex(big.energy)}}{${energyLatex(small.energy)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
            ],
            answerLatex: `\\dfrac{E_{\\text{${big.item.symbol}}}}{E_{\\text{${small.item.symbol}}}} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [
              ...heavy === "Cd-114" && light === "K-39" ? [STANDARD_DATA_NOTE2] : [],
              {
                kind: "info",
                textTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E23\u0E27\u0E21\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E15\u0E32\u0E21\u0E08\u0E33\u0E19\u0E27\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E41\u0E15\u0E48\u0E04\u0E48\u0E32\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E43\u0E01\u0E25\u0E49\u0E40\u0E04\u0E35\u0E22\u0E07\u0E01\u0E31\u0E19 \u0E04\u0E37\u0E2D ${formatMeV(big.energyPerNucleon)} \u0E41\u0E25\u0E30 ${formatMeV(small.energyPerNucleon)} MeV/nucleon \u0E15\u0E32\u0E21\u0E25\u0E33\u0E14\u0E31\u0E1A`
              }
            ]
          }
        };
      }
    })
  ]);
  var TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));
  var STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);
  var PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));
  var STANDARD_ANSWERS = /* @__PURE__ */ new Map();
  function standardAnswerOf(template) {
    if (!STANDARD_ANSWERS.has(template.id)) {
      STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
    }
    return STANDARD_ANSWERS.get(template.id);
  }
  function acceptsStandardAnswer(template, params) {
    if (template.keepStandardAnswer) return false;
    return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, template.tolerance);
  }
  function generateRandomParams(template, studentNumber, seed) {
    const keys = Object.keys(template.grid);
    const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const random = createSeededRandom(hashSeed(seed, template.id, attempt));
      const params = {};
      keys.forEach((key, k) => {
        const values = template.grid[key];
        const base = randomIndex(random, values.length);
        params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
      });
      if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
    }
    throw new QuestionGenerationError(template.id, retries);
  }
  function formatRangeLimit(value, round) {
    if (value === 0) return "0";
    const digits = Math.max(5, Math.floor(Math.log10(Math.abs(value))) + 1);
    const step = 10 ** (Math.floor(Math.log10(Math.abs(value))) - digits + 1);
    return formatSignificant(round(value / step) * step, digits);
  }
  function acceptedRangeText(expected, tolerance, unitLabel) {
    if (tolerance === 0) return expected + " " + unitLabel;
    const low = formatRangeLimit(expected - Math.abs(expected) * tolerance, Math.ceil);
    const high = formatRangeLimit(expected + Math.abs(expected) * tolerance, Math.floor);
    return `${low} \u2013 ${high} ${unitLabel}`;
  }
  function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
    const template = TEMPLATE_BY_ID.get(templateId);
    if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
    if (mode !== "standard" && mode !== "random") {
      throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
    }
    if (mode === "random") {
      const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
      if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
        throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
      }
      if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    const base = {
      id: template.id,
      category: template.category,
      kind: template.kind,
      type: template.type,
      part: template.part,
      mode
    };
    if (template.type === "choice") {
      const options = mode === "random" ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, "options"))) : [...template.options];
      return Object.freeze({
        ...base,
        provenanceTh: template.provenanceTh,
        stemTh: template.stemTh,
        options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
        correctOptionId: template.correctOptionId,
        explanationTh: template.explanationTh,
        ...template.explanationSourceTh && { explanationSourceTh: template.explanationSourceTh },
        params: Object.freeze({})
      });
    }
    const params = mode === "standard" ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
    const built = template.build(params);
    const { tolerance } = template;
    const decimals = built.decimals;
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh({ mode }),
      stemTh: built.stemTh,
      unitLabel: template.unitLabel,
      expected: built.expected,
      tolerance,
      expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
      acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
      solution: Object.freeze(built.solution),
      params: Object.freeze({ ...params })
    });
  }
  function buildPracticePaper(context) {
    return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
  }
  function buildExamPaper({ studentNumber, seed }) {
    const concept = TEMPLATES.filter((template) => template.kind === "concept").map((template) => template.id);
    const calculation = TEMPLATES.filter((template) => template.kind === "calculation").map((template) => template.id);
    const pick = (pool, label, count) => seededShuffle(pool, createSeededRandom(hashSeed(seed, "exam", label))).slice(0, count);
    const ids = [
      ...pick(concept, "concept", ASSESSMENT_SETTINGS.examConceptQuestions),
      ...pick(calculation, "calculation", ASSESSMENT_SETTINGS.examCalculationQuestions)
    ];
    return ids.map((id) => buildQuestion(id, { mode: "random", studentNumber, seed }));
  }

  // src/application/assessment-rules.js
  var THAI_DIGIT_ZERO2 = 3664;
  function formatAttemptCode(seed) {
    return seed.toString(16).toUpperCase().padStart(8, "0");
  }
  function toAsciiDigits(text) {
    let out = "";
    for (const ch of text) {
      const code = ch.codePointAt(0);
      out += code >= THAI_DIGIT_ZERO2 && code <= THAI_DIGIT_ZERO2 + 9 ? String(code - THAI_DIGIT_ZERO2) : ch;
    }
    return out;
  }
  function validateStudentNumber(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    const rangeMessage = `\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 ${min} \u0E16\u0E36\u0E07 ${max}`;
    let value;
    if (typeof raw === "number") {
      value = raw;
    } else if (typeof raw === "string") {
      const text = toAsciiDigits(raw.trim());
      if (text === "") return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
      if (!/^\d{1,3}$/.test(text)) return { ok: false, messageTh: rangeMessage };
      value = Number(text);
    } else {
      return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
    }
    if (!Number.isInteger(value) || value < min || value > max) {
      return { ok: false, messageTh: rangeMessage };
    }
    return { ok: true, value };
  }
  function validateFullName(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.fullNameLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M} .'-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E2D\u0E31\u0E0D\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E40\u0E14\u0E35\u0E48\u0E22\u0E27" };
    }
    return { ok: true, value };
  }
  function validateClassroom(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.classroomLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u0E21.6/1" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M}\p{N} ./-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E40\u0E09\u0E35\u0E22\u0E07 \u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07" };
    }
    return { ok: true, value };
  }
  function validateLearner(input = {}) {
    const name = validateFullName(input.fullName);
    const classroom = validateClassroom(input.classroom);
    const number = validateStudentNumber(input.studentNumber);
    if (name.ok && classroom.ok && number.ok) {
      return { ok: true, value: { fullName: name.value, classroom: classroom.value, studentNumber: number.value } };
    }
    const errors = {};
    if (!name.ok) errors.fullName = name.messageTh;
    if (!classroom.ok) errors.classroom = classroom.messageTh;
    if (!number.ok) errors.studentNumber = number.messageTh;
    return { ok: false, errors };
  }
  var NUMERIC_FORMAT_HELP = "\u0E1B\u0E49\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 92.16 \u0E2B\u0E23\u0E37\u0E2D 1.48e-11 \u0E2B\u0E23\u0E37\u0E2D 1.48\xD710^-11 (\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E2A\u0E48\u0E2B\u0E19\u0E48\u0E27\u0E22)";
  function gradeAnswer(question, rawAnswer) {
    if (typeof rawAnswer !== "string" || rawAnswer.trim() === "") {
      return { status: "blank", isCorrect: false, messageTh: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" };
    }
    if (rawAnswer.length > ASSESSMENT_SETTINGS.maxAnswerLength) {
      return { status: "invalid", isCorrect: false, messageTh: "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E22\u0E32\u0E27\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B" };
    }
    if (question.type === "choice") {
      const known = question.options.some((option) => option.id === rawAnswer);
      if (!known) return { status: "invalid", isCorrect: false, messageTh: "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
      const isCorrect2 = rawAnswer === question.correctOptionId;
      return { status: isCorrect2 ? "correct" : "incorrect", isCorrect: isCorrect2 };
    }
    const parsed = parseNumericAnswer(rawAnswer);
    if (!parsed.ok) {
      return {
        status: "invalid",
        isCorrect: false,
        messageTh: parsed.reason === "range" ? "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E0D\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E25\u0E47\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B \u0E2B\u0E23\u0E37\u0E2D\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E28\u0E39\u0E19\u0E22\u0E4C" : NUMERIC_FORMAT_HELP
      };
    }
    const isCorrect = isWithinRelativeTolerance(parsed.value, question.expected, question.tolerance);
    return { status: isCorrect ? "correct" : "incorrect", isCorrect, value: parsed.value };
  }
  function scorePaper(questions, answers) {
    const perQuestion = APP_CONFIG.exam.scorePerQuestion;
    const items = questions.map((question) => {
      const graded = gradeAnswer(question, answers[question.id]);
      return {
        questionId: question.id,
        status: graded.status,
        isCorrect: graded.isCorrect,
        score: graded.isCorrect ? perQuestion : 0,
        maxScore: perQuestion
      };
    });
    const score = items.reduce((sum, item) => sum + item.score, 0);
    const maxScore = items.length * perQuestion;
    return {
      items,
      score,
      maxScore,
      correctCount: items.filter((item) => item.isCorrect).length,
      percent: maxScore === 0 ? 0 : score / maxScore * 100,
      passed: score >= APP_CONFIG.exam.passingScore
    };
  }

  // src/application/practice-session.js
  var PracticeSession = class {
    /**
     * @param {{ mode?: 'standard'|'random', studentNumber?: unknown, seed?: number }} [options]
     *   Random mode needs a valid student number (1–40) and an integer seed.
     * @throws {RangeError|TypeError} For an unknown mode, a bad student number or a missing seed.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    constructor({ mode = "standard", studentNumber, seed } = {}) {
      if (mode !== "standard" && mode !== "random") {
        throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
      }
      this.mode = mode;
      this.studentNumber = null;
      this.seed = null;
      if (mode === "random") {
        const checked = validateStudentNumber(studentNumber);
        if (!checked.ok) throw new RangeError(checked.messageTh);
        if (!Number.isInteger(seed)) throw new TypeError("seed must be an integer in random mode");
        this.studentNumber = checked.value;
        this.seed = seed;
      }
      this.questions = Object.freeze(
        buildPracticePaper(mode === "random" ? { mode, studentNumber: this.studentNumber, seed } : { mode })
      );
      this.results = /* @__PURE__ */ new Map();
    }
    /**
     * @param {string} questionId
     * @returns {Readonly<object>}
     * @throws {RangeError} For an unknown id.
     */
    getQuestion(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      return question;
    }
    /**
     * Check an answer. A blank or unreadable answer is returned as such and is NOT recorded, so a typo
     * never counts as a wrong attempt.
     * @param {string} questionId
     * @param {string} rawAnswer
     * @returns {ReturnType<typeof gradeAnswer>}
     */
    check(questionId, rawAnswer) {
      const question = this.getQuestion(questionId);
      const graded = gradeAnswer(question, rawAnswer);
      if (graded.status === "correct" || graded.status === "incorrect") {
        this.results.set(questionId, { status: graded.status, answer: rawAnswer });
      }
      return graded;
    }
    /** Forget the result of one question so it can be answered again (the numbers stay the same). */
    retry(questionId) {
      this.getQuestion(questionId);
      this.results.delete(questionId);
    }
    /**
     * @param {string} questionId
     * @returns {{ status: QuestionStatus, answer: string }}
     */
    getState(questionId) {
      this.getQuestion(questionId);
      const result = this.results.get(questionId);
      return result ? { status: result.status, answer: result.answer } : { status: "unanswered", answer: "" };
    }
    /**
     * @returns {{ total: number, answered: number, correct: number,
     *             categories: { id: string, shortTh: string, titleTh: string, total: number, answered: number, correct: number }[] }}
     */
    getProgress() {
      const categories = QUESTION_CATEGORIES.map((category) => {
        const members = this.questions.filter((question) => question.category === category.id);
        const answered = members.filter((question) => this.results.has(question.id)).length;
        const correct = members.filter((question) => this.results.get(question.id)?.status === "correct").length;
        return { ...category, total: members.length, answered, correct };
      });
      return {
        total: this.questions.length,
        answered: categories.reduce((sum, item) => sum + item.answered, 0),
        correct: categories.reduce((sum, item) => sum + item.correct, 0),
        categories
      };
    }
  };

  // src/adapters/ui/assessment-view.js
  var OPTION_LETTERS = Object.freeze(["\u0E01", "\u0E02", "\u0E04", "\u0E07", "\u0E08"]);
  var NOTE_STYLES2 = Object.freeze({
    info: { box: "bg-sky-50 border-sky-200 text-sky-900", icon: "fa-solid fa-circle-info text-sky-600" },
    warning: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "fa-solid fa-triangle-exclamation text-amber-600" }
  });
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function icon(classes) {
    const node = el2("i", classes);
    node.setAttribute("aria-hidden", "true");
    return node;
  }
  function createAttemptSeed() {
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
      return cryptoApi.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }
  function renderMath(container) {
    KaTeXAdapter.renderAllMath(container);
  }
  function categoryLabel(question) {
    const category = QUESTION_CATEGORIES.find((item) => item.id === question.category);
    return category ? category.shortTh : question.category;
  }
  function createQuestionForm(question, { idPrefix, number, value = "", disabled = false, onChange, onEnter }) {
    const root = el2("div", "space-y-3");
    const heading = el2("h4", "text-base md:text-lg font-bold text-slate-900 focus:outline-none", `\u0E02\u0E49\u0E2D ${number}`);
    heading.id = `${idPrefix}-heading`;
    heading.tabIndex = -1;
    const chips = el2("div", "flex flex-wrap items-center gap-1.5");
    chips.append(
      el2("span", "text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full px-2 py-0.5", categoryLabel(question)),
      el2("span", "text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 rounded-full px-2 py-0.5", PART_LABELS[question.part]),
      el2(
        "span",
        "text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded-full px-2 py-0.5",
        question.type === "choice" ? "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A" : "\u0E04\u0E33\u0E19\u0E27\u0E13"
      )
    );
    const headRow = el2("div", "flex flex-wrap items-center justify-between gap-2");
    headRow.append(heading, chips);
    const provenance2 = el2("p", "text-[11px] text-slate-600 leading-relaxed", `\u0E17\u0E35\u0E48\u0E21\u0E32: ${question.provenanceTh}`);
    const stem = el2("p", "text-sm md:text-base text-slate-900 leading-relaxed", question.stemTh);
    stem.id = `${idPrefix}-stem`;
    root.append(headRow, provenance2, stem);
    const error = el2("p", "hidden text-xs font-bold text-red-700 flex items-start gap-1");
    error.id = `${idPrefix}-error`;
    error.setAttribute("role", "alert");
    let getValue;
    let setValue;
    let setDisabled;
    let focus;
    if (question.type === "choice") {
      const fieldset = el2("fieldset", "space-y-2");
      fieldset.setAttribute("aria-describedby", stem.id);
      fieldset.append(el2("legend", "sr-only", `\u0E02\u0E49\u0E2D ${number} \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E35\u0E22\u0E27`));
      const radios = [];
      question.options.forEach((option, index) => {
        const label = el2(
          "label",
          "flex items-start gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2.5 min-h-[44px] cursor-pointer hover:bg-slate-50 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-default"
        );
        const radio = el2("input", "mt-1 h-5 w-5 shrink-0 accent-blue-600");
        radio.type = "radio";
        radio.name = `${idPrefix}-choice`;
        radio.value = option.id;
        radio.id = `${idPrefix}-option-${option.id}`;
        radio.addEventListener("change", () => {
          error.classList.add("hidden");
          if (onChange) onChange(option.id);
        });
        radios.push(radio);
        label.append(
          radio,
          el2("span", "font-bold text-slate-700 shrink-0", `${OPTION_LETTERS[index]}.`),
          el2("span", "text-sm md:text-base text-slate-900 leading-relaxed min-w-0", option.textTh)
        );
        fieldset.append(label);
      });
      root.append(fieldset);
      getValue = () => radios.find((radio) => radio.checked)?.value ?? "";
      setValue = (next) => radios.forEach((radio) => {
        radio.checked = radio.value === next;
      });
      setDisabled = (state) => radios.forEach((radio) => {
        radio.disabled = state;
      });
      focus = () => (radios.find((radio) => radio.checked) ?? radios[0]).focus();
    } else {
      const field = el2("div", "space-y-1.5");
      const label = el2("label", "text-sm font-bold text-slate-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13");
      label.htmlFor = `${idPrefix}-answer`;
      const row = el2("div", "flex items-center gap-2 flex-wrap");
      const input = el2(
        "input",
        "w-full max-w-xs rounded-lg border-2 border-slate-300 bg-white px-3 py-2 min-h-[44px] font-mono text-base text-slate-900 focus:border-blue-600 disabled:bg-slate-100"
      );
      input.type = "text";
      input.id = `${idPrefix}-answer`;
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
      input.maxLength = ASSESSMENT_SETTINGS.maxAnswerLength;
      input.setAttribute("aria-describedby", `${idPrefix}-hint ${error.id}`);
      input.addEventListener("input", () => {
        error.classList.add("hidden");
        if (onChange) onChange(input.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && onEnter) {
          event.preventDefault();
          onEnter();
        }
      });
      const unit = el2("span", "font-mono font-bold text-slate-800", question.unitLabel);
      unit.id = `${idPrefix}-unit`;
      row.append(input, unit);
      const hint = el2(
        "p",
        "text-xs text-slate-600 leading-relaxed",
        `\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 ${question.unitLabel} \u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E40\u0E0A\u0E48\u0E19 0.167 \u0E2B\u0E23\u0E37\u0E2D 7.94e-15 \u0E2B\u0E23\u0E37\u0E2D 7.94\xD710^-15 ` + (question.tolerance === 0 ? "(\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E17\u0E38\u0E01\u0E2B\u0E25\u0E31\u0E01)" : `(\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 \xB1${Math.round(question.tolerance * 100)}% \u0E08\u0E32\u0E01\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E14\u0E49)`)
      );
      hint.id = `${idPrefix}-hint`;
      field.append(label, row, hint);
      root.append(field);
      getValue = () => input.value;
      setValue = (next) => {
        input.value = next;
      };
      setDisabled = (state) => {
        input.disabled = state;
      };
      focus = () => input.focus();
    }
    root.append(error);
    setValue(value);
    setDisabled(disabled);
    const showError = (message) => {
      error.replaceChildren(icon("fa-solid fa-circle-exclamation mt-0.5"), el2("span", "", message));
      error.classList.remove("hidden");
    };
    const clearError = () => error.classList.add("hidden");
    return { root, heading, getValue, setValue, setDisabled, showError, clearError, focus };
  }
  function noteBox(note) {
    const style = NOTE_STYLES2[note.kind] ?? NOTE_STYLES2.info;
    const box = el2("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
    box.append(icon(`${style.icon} mt-0.5`), el2("span", "", note.textTh));
    return box;
  }
  function createSolution(question) {
    const box = el2("div", "space-y-3");
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      const correct = question.options[position];
      const answer2 = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer2.append(
        el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"),
        el2("div", "text-sm text-emerald-950", `${OPTION_LETTERS[position]}. ${correct.textTh}`)
      );
      const why = el2("div", "rounded-xl bg-slate-50 border border-slate-200 px-4 py-2");
      why.append(el2("div", "text-xs font-bold text-slate-600", "\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25"), el2("p", "text-sm text-slate-900 leading-relaxed", question.explanationTh));
      if (question.explanationSourceTh) why.append(el2("p", "text-xs text-slate-600", question.explanationSourceTh));
      box.append(answer2, why);
      return box;
    }
    const { solution } = question;
    const given = el2("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
    solution.given.forEach((latex) => given.append(el2("li", "", `\\(${latex}\\)`)));
    const givenBlock = el2("div", "space-y-1");
    givenBlock.append(el2("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), given);
    const steps = el2("ol", "space-y-2");
    solution.steps.forEach((step, index) => {
      const item = el2("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
      item.append(
        el2("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
        el2("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
      );
      steps.append(item);
    });
    const answer = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
    answer.append(
      el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
      el2("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${solution.answerLatex}\\]`),
      el2("div", "text-xs text-emerald-900", `\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A (\xB1${Math.round(question.tolerance * 100)}%): ${question.acceptedRangeText}`)
    );
    box.append(givenBlock, steps, answer, ...solution.notes.map(noteBox));
    return box;
  }
  function correctAnswerText(question) {
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      return `${OPTION_LETTERS[position]}.`;
    }
    return question.expectedText;
  }

  // src/adapters/ui/practice-ui.js
  var CHIP_BASE = "relative min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var CHIP_STATE = Object.freeze({
    unanswered: "bg-white border-slate-300 text-slate-800 hover:bg-slate-50",
    correct: "bg-emerald-100 border-emerald-600 text-emerald-950",
    incorrect: "bg-rose-100 border-rose-600 text-rose-950"
  });
  var CHIP_CURRENT = "ring-2 ring-offset-2 ring-blue-600";
  var STATUS_TEXT = Object.freeze({ unanswered: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A", correct: "\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01", incorrect: "\u0E15\u0E2D\u0E1A\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01" });
  var BUTTON_PRIMARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 cursor-pointer flex items-center justify-center gap-1.5";
  var BUTTON_SECONDARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  var PracticeUIAdapter = class {
    /**
     * Wire PRA01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getSession: () => PracticeSession | null } | null} null when `#practice-setup` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-practice");
      const setup = host?.querySelector("#practice-setup");
      if (!host || !setup) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`PracticeUIAdapter: missing ${selector}`);
        return node;
      };
      const workspace = q("#practice-workspace");
      const modeRadios = [...host.querySelectorAll('input[name="practice-mode"]')];
      const numberField = q("#practice-number-field");
      const numberInput = q("#practice-number");
      const numberError = q("#practice-number-error");
      const startButton = q("#practice-start");
      const scoreText = q("#practice-score");
      const modeLabel = q("#practice-mode-label");
      const newSetButton = q("#practice-new-set");
      const changeButton = q("#practice-change");
      const navigator = q("#practice-navigator");
      const panel = q("#practice-question");
      const liveStatus = q("#practice-status");
      let session = null;
      let index = 0;
      let form = null;
      const selectedMode = () => modeRadios.find((radio) => radio.checked)?.value ?? "standard";
      const syncModeFields = () => {
        numberField.classList.toggle("hidden", selectedMode() !== "random");
        numberError.classList.add("hidden");
      };
      modeRadios.forEach((radio) => radio.addEventListener("change", syncModeFields));
      numberInput.addEventListener("input", () => numberError.classList.add("hidden"));
      numberInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          start();
        }
      });
      syncModeFields();
      function announce(message) {
        liveStatus.textContent = message;
      }
      function updateSummary() {
        const progress = session.getProgress();
        scoreText.textContent = `\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D (\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${progress.answered} \u0E02\u0E49\u0E2D)`;
        const base = session.mode === "random" ? `\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E38\u0E48\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${session.studentNumber} \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E0A\u0E38\u0E14 ${formatAttemptCode(session.seed)}` : "\u0E42\u0E2B\u0E21\u0E14\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 \xB7 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21\u0E15\u0E33\u0E23\u0E32\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19";
        modeLabel.textContent = base;
        newSetButton.classList.toggle("hidden", session.mode !== "random");
      }
      function renderNavigator() {
        const progress = session.getProgress();
        const groups = QUESTION_CATEGORIES.map((category) => {
          const info = progress.categories.find((item) => item.id === category.id);
          const group = el2("div", "space-y-1.5");
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", category.titleTh);
          group.append(
            el2("div", "text-xs font-bold text-slate-700", `${category.titleTh} (\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${info.correct}/${info.total})`)
          );
          const chips = el2("div", "flex flex-wrap gap-2");
          session.questions.forEach((question, position) => {
            if (question.category !== category.id) return;
            const state = session.getState(question.id).status;
            const chip = el2("button", `${CHIP_BASE} ${CHIP_STATE[state]} ${position === index ? CHIP_CURRENT : ""}`);
            chip.type = "button";
            chip.dataset.questionId = question.id;
            chip.dataset.state = state;
            chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${STATUS_TEXT[state]}`);
            if (position === index) chip.setAttribute("aria-current", "step");
            chip.append(el2("span", "", String(position + 1)));
            if (state !== "unanswered") {
              chip.append(icon(state === "correct" ? "fa-solid fa-check text-xs" : "fa-solid fa-xmark text-xs"));
            }
            chip.addEventListener("click", () => goTo(position));
            chips.append(chip);
          });
          group.append(chips);
          return group;
        });
        navigator.replaceChildren(...groups);
      }
      function feedbackNode(question, graded, answer) {
        const correct = graded.status === "correct";
        const box = el2(
          "div",
          `space-y-3 rounded-2xl border-2 p-4 ${correct ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        box.dataset.feedback = graded.status;
        if (question.type === "numeric") box.dataset.expected = String(question.expected);
        box.tabIndex = -1;
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", `\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E02\u0E49\u0E2D ${index + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`);
        const title = el2("div", `flex items-center gap-2 text-base font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
        title.append(
          icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07")
        );
        box.append(title);
        if (question.type === "numeric") {
          box.append(
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${answer} ${question.unitLabel}`),
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${correctAnswerText(question)}`)
          );
        }
        const details = el2("details", "rounded-xl bg-white border border-slate-200 p-3");
        details.open = true;
        const body = el2("div", "mt-3");
        body.append(createSolution(question));
        details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
        box.append(details);
        return box;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = session.questions[index];
        const state = session.getState(question.id);
        const answered = state.status !== "unanswered";
        const feedbackHost = el2("div", "space-y-3");
        form = createQuestionForm(question, {
          idPrefix: "practice-q",
          number: index + 1,
          value: state.answer,
          disabled: answered,
          onEnter: () => check()
        });
        const checkButton = el2("button", BUTTON_PRIMARY);
        checkButton.type = "button";
        checkButton.id = "practice-check";
        checkButton.append(icon("fa-solid fa-circle-check"), el2("span", "", "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A"));
        checkButton.addEventListener("click", () => check());
        checkButton.classList.toggle("hidden", answered);
        const retryButton = el2("button", BUTTON_SECONDARY);
        retryButton.type = "button";
        retryButton.id = "practice-retry";
        retryButton.append(icon("fa-solid fa-rotate-left"), el2("span", "", "\u0E25\u0E2D\u0E07\u0E15\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48"));
        retryButton.addEventListener("click", () => {
          session.retry(question.id);
          refresh({ focusForm: true });
        });
        retryButton.classList.toggle("hidden", !answered);
        const prev = el2("button", BUTTON_SECONDARY);
        prev.type = "button";
        prev.id = "practice-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY);
        next.type = "button";
        next.id = "practice-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === session.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(checkButton, retryButton, prev, next);
        if (answered) {
          feedbackHost.append(feedbackNode(question, { status: state.status }, state.answer));
        }
        panel.replaceChildren(form.root, actions, feedbackHost);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refresh({ focusForm = false, focusHeading = false } = {}) {
        updateSummary();
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        if (focusForm) form.focus();
      }
      function goTo(position) {
        if (position < 0 || position >= session.questions.length) return;
        index = position;
        refresh({ focusHeading: true });
      }
      function check() {
        const question = session.questions[index];
        if (session.getState(question.id).status !== "unanswered") return;
        const graded = session.check(question.id, form.getValue());
        if (graded.status === "blank") {
          form.showError(question.type === "choice" ? "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08" : "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08");
          return;
        }
        if (graded.status === "invalid") {
          form.showError(graded.messageTh);
          return;
        }
        refresh();
        const progress = session.getProgress();
        announce(`\u0E02\u0E49\u0E2D ${index + 1} ${STATUS_TEXT[graded.status]} \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01\u0E2A\u0E30\u0E2A\u0E21 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D`);
        panel.querySelector("[data-feedback]")?.focus();
      }
      function begin(options) {
        try {
          session = new PracticeSession(options);
        } catch (err) {
          console.error("[PracticeUIAdapter]", err);
          numberError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
          numberError.classList.remove("hidden");
          return;
        }
        index = 0;
        setup.classList.add("hidden");
        workspace.classList.remove("hidden");
        refresh({ focusHeading: true });
        announce(`\u0E40\u0E23\u0E34\u0E48\u0E21\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C ${session.questions.length} \u0E02\u0E49\u0E2D`);
      }
      function start() {
        const mode = selectedMode();
        if (mode === "random") {
          const checked = validateStudentNumber(numberInput.value);
          if (!checked.ok) {
            numberError.textContent = checked.messageTh;
            numberError.classList.remove("hidden");
            numberInput.focus();
            return;
          }
          begin({ mode, studentNumber: checked.value, seed: createAttemptSeed() });
        } else {
          begin({ mode });
        }
      }
      startButton.addEventListener("click", start);
      newSetButton.addEventListener("click", () => {
        begin({ mode: "random", studentNumber: session.studentNumber, seed: createAttemptSeed() });
      });
      changeButton.addEventListener("click", () => {
        workspace.classList.add("hidden");
        setup.classList.remove("hidden");
        announce("\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E42\u0E2B\u0E21\u0E14");
        (selectedMode() === "random" ? numberInput : startButton).focus();
      });
      return { getSession: () => session };
    }
  };

  // src/adapters/storage/local-storage.js
  var LocalStorageAdapter = class {
    /**
     * Stores the result record exactly as given. Nothing is added: the record carries its own times
     * (startedAt / submittedAt) and assessment-session.schema.json allows no extra properties.
     */
    static saveExamResult(result) {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        localStorage.setItem(key, JSON.stringify(result));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam result:", err);
        return false;
      }
    }
    static loadExamResult() {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam result:", err);
        return null;
      }
    }
    static clearExamResult() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examResult);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam result:", err);
        return false;
      }
    }
    static saveExamSession(sessionData) {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        localStorage.setItem(key, JSON.stringify(sessionData));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam session:", err);
        return false;
      }
    }
    static loadExamSession() {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam session:", err);
        return null;
      }
    }
    static clearExamSession() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examSession);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam session:", err);
        return false;
      }
    }
    static saveUserPreferences(prefs) {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.userPreferences, JSON.stringify(prefs));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save user preferences:", err);
        return false;
      }
    }
    static loadUserPreferences() {
      try {
        const item = localStorage.getItem(APP_CONFIG.storageKeys.userPreferences);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load user preferences:", err);
        return null;
      }
    }
  };

  // src/application/timed-assessment.js
  var EXAM = APP_CONFIG.exam;
  var SECONDS = 1e3;
  var SESSION_VERSION = 2;
  var MAX_DATE_MS = 864e13;
  var EXAM_RULES = Object.freeze({
    id: "EXAM01",
    titleTh: "\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32 (Practice Exam)",
    subtitleTh: "\u0E1A\u0E17\u0E17\u0E35\u0E48 20.1 \u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A",
    gradeTh: "\u0E21.6",
    unitTh: "20.1",
    topicTh: "\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A",
    contentScopeTh: Object.freeze([
      "\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C A = Z + N",
      "\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E02\u0E2D\u0E07 N \u0E01\u0E31\u0E1A Z",
      "\u0E2A\u0E48\u0E27\u0E19\u0E1E\u0E23\u0E48\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27 E = (\u0394m)(931.494 MeV/u)",
      "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E15\u0E48\u0E2D\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E40\u0E2A\u0E16\u0E35\u0E22\u0E23\u0E20\u0E32\u0E1E\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A"
    ]),
    questionCount: EXAM.totalQuestions,
    pointsPerQuestion: EXAM.scorePerQuestion,
    totalScore: EXAM.maxScore,
    passingScore: EXAM.passingScore,
    passingPercent: EXAM.passingScore / EXAM.maxScore * 100,
    durationMinutes: EXAM.durationMinutes,
    timeLimitSeconds: EXAM.durationMinutes * 60,
    conceptQuestions: ASSESSMENT_SETTINGS.examConceptQuestions,
    calculationQuestions: ASSESSMENT_SETTINGS.examCalculationQuestions,
    conceptPercent: ASSESSMENT_SETTINGS.examConceptQuestions / EXAM.totalQuestions * 100,
    calculationPercent: ASSESSMENT_SETTINGS.examCalculationQuestions / EXAM.totalQuestions * 100,
    tolerancePercent: EXAM.tolerancePercent,
    atomicMassTolerancePercent: APP_CONFIG.atomicMassAnswerTolerance * 100
  });
  var ASSESSMENT_STATUS = Object.freeze({
    IN_PROGRESS: "in-progress",
    SUBMITTED: "submitted",
    AUTO_SUBMITTED: "auto-submitted"
  });
  var AssessmentInputError = class extends Error {
    /** @param {Record<string, string>} errors - Thai message per invalid field. */
    constructor(errors) {
      super("Invalid learner details");
      this.name = "AssessmentInputError";
      this.errors = errors;
    }
  };
  function makeAttemptId(seed, startedAt) {
    return `exam01-${formatAttemptCode(seed)}-${startedAt.toString(36)}`;
  }
  function isoFromMs(ms) {
    return new Date(ms).toISOString();
  }
  var isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  var isUint32 = (value) => Number.isInteger(value) && value >= 0 && value <= 4294967295;
  var isValidTime = (value) => Number.isFinite(value) && value > 0 && value < MAX_DATE_MS;
  function readSessionRecord(record) {
    const bad = (reasonTh = "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E38\u0E48\u0E19\u0E40\u0E01\u0E48\u0E32") => ({ ok: false, reasonTh });
    if (!isPlainObject(record)) return bad();
    if (record.version !== SESSION_VERSION || record.examId !== EXAM_RULES.id) return bad();
    if (!isUint32(record.seed) || !isValidTime(record.startedAt)) return bad();
    if (record.timeLimitSeconds !== EXAM_RULES.timeLimitSeconds) return bad();
    if (record.attemptId !== makeAttemptId(record.seed, record.startedAt)) return bad();
    if (!Array.isArray(record.questionIds) || !isPlainObject(record.answers) || !isPlainObject(record.learner)) return bad();
    const learner = validateLearner({
      fullName: record.learner.fullName,
      classroom: record.learner.classroom,
      studentNumber: record.studentNumber
    });
    if (!learner.ok) return bad();
    let questions;
    try {
      questions = buildExamPaper({ studentNumber: learner.value.studentNumber, seed: record.seed });
    } catch {
      return bad();
    }
    const ids = questions.map((question) => question.id);
    if (ids.length !== record.questionIds.length || ids.some((id, i) => id !== record.questionIds[i])) return bad();
    const answers = {};
    for (const id of ids) {
      const value = record.answers[id];
      if (typeof value === "string") answers[id] = value.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength);
    }
    return {
      ok: true,
      state: { learner: learner.value, seed: record.seed, startedAt: record.startedAt, questions, answers }
    };
  }
  var TimedAssessment = class _TimedAssessment {
    /** @private Use `TimedAssessment.start` or `TimedAssessment.restore`. */
    constructor({ learner, seed, startedAt, questions, answers = {} }) {
      this.learner = Object.freeze({ ...learner });
      this.seed = seed;
      this.startedAt = startedAt;
      this.questions = Object.freeze([...questions]);
      this.attemptId = makeAttemptId(seed, startedAt);
      this.timeLimitSeconds = EXAM_RULES.timeLimitSeconds;
      this.deadline = startedAt + this.timeLimitSeconds * SECONDS;
      this.status = ASSESSMENT_STATUS.IN_PROGRESS;
      this.lockReason = "not-applicable";
      this.recoveryAction = "not-applicable";
      this.recoveredAt = null;
      this.submittedAt = null;
      this.answers = { ...answers };
      this.result = null;
    }
    /**
     * Start a new attempt. Questions are generated BEFORE the clock starts, so a generation failure is
     * a setup error and costs the learner no time.
     * @param {{ learner: { fullName: unknown, classroom: unknown, studentNumber: unknown }, seed: number, now: number }} options
     * @returns {TimedAssessment}
     * @throws {AssessmentInputError} For invalid identity input.
     * @throws {TypeError} For a bad seed or clock value.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    static start({ learner, seed, now }) {
      const checked = validateLearner(learner);
      if (!checked.ok) throw new AssessmentInputError(checked.errors);
      if (!isUint32(seed)) throw new TypeError("seed must be an unsigned 32-bit integer");
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const questions = buildExamPaper({ studentNumber: checked.value.studentNumber, seed });
      return new _TimedAssessment({ learner: checked.value, seed, startedAt: now, questions });
    }
    /**
     * Resume an attempt from its saved session record.
     * @param {unknown} record - Value read from storage (never trusted).
     * @param {number} now
     * @returns {{ ok: true, assessment: TimedAssessment, expired: boolean } | { ok: false, reasonTh: string }}
     *   When the time ran out while the learner was away, `assessment` is already submitted as a timeout.
     */
    static restore(record, now) {
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const read = readSessionRecord(record);
      if (!read.ok) return read;
      const assessment = new _TimedAssessment(read.state);
      assessment.recoveredAt = now;
      assessment.recoveryAction = "resume";
      if (now >= assessment.deadline) {
        assessment.finalize(assessment.deadline, "timeout");
        assessment.recoveryAction = "submit-expired";
      }
      return { ok: true, assessment, expired: assessment.status !== ASSESSMENT_STATUS.IN_PROGRESS };
    }
    get isInProgress() {
      return this.status === ASSESSMENT_STATUS.IN_PROGRESS;
    }
    /** @returns {string} The exam code shown to the learner. */
    get examCode() {
      return formatAttemptCode(this.seed);
    }
    /**
     * Whole seconds left, never negative and never above the limit (a clock that moved backwards cannot
     * give extra time). Zero once the attempt is submitted.
     */
    remainingSeconds(now) {
      if (!this.isInProgress) return 0;
      const left = Math.ceil((this.deadline - now) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, left));
    }
    /** True when the attempt is still open but its time is up. */
    isExpired(now) {
      return this.isInProgress && now >= this.deadline;
    }
    /**
     * Record (or change) an answer. Ignored once the attempt is over; an answer sent after the deadline
     * triggers the timeout submission instead of being accepted.
     * @param {string} questionId
     * @param {string} rawAnswer - Option id or typed text.
     * @param {number} now
     * @returns {boolean} true when the answer was stored.
     * @throws {RangeError} For a question that is not part of this exam.
     */
    setAnswer(questionId, rawAnswer, now) {
      if (!this.questions.some((question) => question.id === questionId)) {
        throw new RangeError(`Unknown question: "${questionId}"`);
      }
      if (!this.isInProgress) return false;
      if (this.isExpired(now)) {
        this.finalize(this.deadline, "timeout");
        return false;
      }
      this.answers[questionId] = typeof rawAnswer === "string" ? rawAnswer.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength) : "";
      return true;
    }
    /**
     * Submit automatically if the time is up.
     * @returns {boolean} true when this call submitted the attempt.
     */
    autoSubmitIfExpired(now) {
      if (!this.isExpired(now)) return false;
      this.finalize(this.deadline, "timeout");
      return true;
    }
    /**
     * Submit the attempt (the learner pressed the button). If the deadline has already passed the
     * attempt is recorded as a timeout instead.
     * @returns {ReturnType<TimedAssessment['getResult']>}
     */
    submit(now) {
      if (this.isInProgress) {
        this.finalize(Math.min(now, this.deadline), now >= this.deadline ? "timeout" : "manual");
      }
      return this.getResult();
    }
    /** @private */
    finalize(at, reason) {
      const submittedAt = Math.max(this.startedAt, at);
      this.submittedAt = submittedAt;
      this.status = reason === "timeout" ? ASSESSMENT_STATUS.AUTO_SUBMITTED : ASSESSMENT_STATUS.SUBMITTED;
      this.lockReason = reason === "timeout" ? "timeout" : "not-applicable";
      this.result = scorePaper(this.questions, this.answers);
    }
    /**
     * The score and a per-question review, or null while the attempt is in progress.
     * @returns {null | { status: string, lockReason: string, recoveryAction: string, startedAt: number, submittedAt: number,
     *   durationSeconds: number, score: number, maxScore: number, percent: number, passed: boolean, correctCount: number,
     *   items: { question: object, answer: string, status: string, isCorrect: boolean, score: number, maxScore: number }[] }}
     */
    getResult() {
      if (this.isInProgress || !this.result) return null;
      const { items, ...totals } = this.result;
      return {
        status: this.status,
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        startedAt: this.startedAt,
        submittedAt: this.submittedAt,
        durationSeconds: this.durationSeconds(),
        ...totals,
        items: items.map((item, index) => ({
          ...item,
          question: this.questions[index],
          answer: this.answers[item.questionId] ?? ""
        }))
      };
    }
    /** @private */
    durationSeconds() {
      const seconds = Math.round((this.submittedAt - this.startedAt) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, seconds));
    }
    /**
     * The record the adapter saves while the attempt is open.
     * @param {number} now - Time of saving.
     */
    toSessionRecord(now) {
      return {
        version: SESSION_VERSION,
        attemptId: this.attemptId,
        examId: EXAM_RULES.id,
        seed: this.seed,
        studentNumber: this.learner.studentNumber,
        learner: { fullName: this.learner.fullName, classroom: this.learner.classroom },
        questionIds: this.questions.map((question) => question.id),
        startedAt: this.startedAt,
        timeLimitSeconds: this.timeLimitSeconds,
        answers: { ...this.answers },
        savedAt: now
      };
    }
    /**
     * The finished attempt as an `assessment-session` record (schema 1.0.0, local-only).
     * @returns {object}
     * @throws {Error} While the attempt is still in progress.
     */
    toResultRecord() {
      const result = this.getResult();
      if (!result) throw new Error("The attempt has not been submitted yet");
      const record = {
        schemaVersion: "1.0.0",
        exam: {
          id: EXAM_RULES.id,
          title: `${EXAM_RULES.titleTh} ${EXAM_RULES.subtitleTh}`,
          grade: EXAM_RULES.gradeTh,
          unit: EXAM_RULES.unitTh,
          topic: EXAM_RULES.topicTh,
          contentScope: [...EXAM_RULES.contentScopeTh],
          questionCount: EXAM_RULES.questionCount,
          pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
          totalScore: EXAM_RULES.totalScore,
          timeLimitSeconds: EXAM_RULES.timeLimitSeconds,
          numericalAnswerRule: { unitRequired: false }
        },
        learner: {
          fullName: this.learner.fullName,
          classroom: this.learner.classroom,
          studentNumber: this.learner.studentNumber
        },
        startedAt: isoFromMs(this.startedAt),
        submittedAt: isoFromMs(this.submittedAt),
        answers: result.items.map((item) => {
          const entry = {
            questionId: item.questionId,
            value: item.answer.trim() === "" ? null : item.answer,
            score: item.score,
            maxScore: item.maxScore,
            isCorrect: item.isCorrect
          };
          if (item.question.type === "numeric") entry.unit = item.question.unitLabel;
          return entry;
        }),
        score: result.score,
        maxScore: result.maxScore,
        status: this.status,
        syncStatus: "local-only",
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        durationSeconds: result.durationSeconds
      };
      if (this.recoveredAt !== null) record.recoveredAt = isoFromMs(this.recoveredAt);
      return record;
    }
  };

  // src/adapters/ui/timed-assessment-ui.js
  var TIMER_TICK_MS = 500;
  var URGENT_SECONDS = 60;
  var ANNOUNCE_AT_SECONDS = Object.freeze([300, 60, 30]);
  var CHIP_BASE2 = "min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var BUTTON_SECONDARY2 = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  function formatClock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  }
  var LOCK_TEXT = Object.freeze({
    timeout: "\u0E2A\u0E48\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32",
    "not-applicable": "\u0E2A\u0E48\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E1A"
  });
  var TimedAssessmentUIAdapter = class {
    /**
     * Wire EXAM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getAssessment: () => TimedAssessment | null } | null} null when `#exam-start-view` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-exam");
      const startView = host?.querySelector("#exam-start-view");
      if (!host || !startView) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`TimedAssessmentUIAdapter: missing ${selector}`);
        return node;
      };
      const runningView = q("#exam-running-view");
      const resultView = q("#exam-result-view");
      const recoveryBox = q("#exam-recovery");
      const recoveryText = q("#exam-recovery-text");
      const resumeButton = q("#exam-resume");
      const lastResultBox = q("#exam-last-result");
      const lastResultText = q("#exam-last-result-text");
      const clearResultButton = q("#exam-clear-result");
      const storageWarning = q("#exam-storage-warning");
      const nameInput = q("#exam-name");
      const classInput = q("#exam-class");
      const numberInput = q("#exam-number");
      const fieldErrors = {
        fullName: q("#exam-name-error"),
        classroom: q("#exam-class-error"),
        studentNumber: q("#exam-number-error")
      };
      const startError = q("#exam-start-error");
      const startButton = q("#exam-start");
      const timerText = q("#exam-timer");
      const timerBox = q("#exam-timer-box");
      const timerUrgent = q("#exam-timer-urgent");
      const progressText = q("#exam-progress");
      const codeText = q("#exam-code");
      const navigator = q("#exam-navigator");
      const panel = q("#exam-question");
      const submitButton = q("#exam-submit");
      const confirmBox = q("#exam-confirm");
      const confirmText = q("#exam-confirm-text");
      const confirmYes = q("#exam-confirm-yes");
      const confirmNo = q("#exam-confirm-no");
      const liveStatus = q("#exam-status");
      const runningStorageWarning = q("#exam-running-storage-warning");
      const resultSummary = q("#exam-result-summary");
      const resultReview = q("#exam-result-review");
      const resultAgain = q("#exam-again");
      const resultNotice = q("#exam-result-notice");
      fillRuleSlots(host);
      let assessment = null;
      let index = 0;
      let form = null;
      let timerId = null;
      let announced = /* @__PURE__ */ new Set();
      const now = () => Date.now();
      function show(view) {
        startView.classList.toggle("hidden", view !== "start");
        runningView.classList.toggle("hidden", view !== "running");
        resultView.classList.toggle("hidden", view !== "result");
      }
      function announce(message) {
        liveStatus.textContent = message;
      }
      function saveSession() {
        if (!assessment || !assessment.isInProgress) return;
        const ok = LocalStorageAdapter.saveExamSession(assessment.toSessionRecord(now()));
        runningStorageWarning.classList.toggle("hidden", ok);
      }
      function refreshStartView() {
        recoveryBox.classList.add("hidden");
        const saved = LocalStorageAdapter.loadExamSession();
        if (saved) {
          const restored = TimedAssessment.restore(saved, now());
          if (restored.ok && restored.expired) {
            finishRecoveredAttempt(restored.assessment);
            return;
          }
          recoveryBox.classList.remove("hidden");
          if (restored.ok) {
            const left = formatClock(restored.assessment.remainingSeconds(now()));
            recoveryText.textContent = `\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49\u0E02\u0E2D\u0E07 ${restored.assessment.learner.fullName} \u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D ${left} \u0E19\u0E32\u0E17\u0E35 (\u0E40\u0E27\u0E25\u0E32\u0E22\u0E31\u0E07\u0E40\u0E14\u0E34\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E21\u0E49\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49)`;
            resumeButton.disabled = false;
            resumeButton.onclick = () => {
              assessment = restored.assessment;
              saveSession();
              enterRunning();
            };
          } else {
            recoveryText.textContent = `${restored.reasonTh} \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E33\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E44\u0E21\u0E48\u0E25\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E04\u0E38\u0E13\u0E08\u0E30\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48`;
            resumeButton.disabled = true;
            resumeButton.onclick = null;
          }
        }
        const last = LocalStorageAdapter.loadExamResult();
        lastResultBox.classList.toggle("hidden", !last);
        if (last) {
          const passed = last.score >= EXAM_RULES.passingScore;
          lastResultText.textContent = `\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49: ${last.score}/${last.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 (${passed ? "\u0E1C\u0E48\u0E32\u0E19" : "\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19"}) \u0E42\u0E14\u0E22 ${last.learner?.fullName ?? "-"} \xB7 ${formatDateTime(last.submittedAt)}`;
        }
      }
      function clearFieldErrors() {
        Object.values(fieldErrors).forEach((node) => node.classList.add("hidden"));
        startError.classList.add("hidden");
      }
      function showFieldErrors(errors) {
        let firstInvalid = null;
        const order = [["fullName", nameInput], ["classroom", classInput], ["studentNumber", numberInput]];
        for (const [field, input] of order) {
          const message = errors[field];
          const node = fieldErrors[field];
          input.setAttribute("aria-invalid", String(Boolean(message)));
          if (message) {
            node.textContent = message;
            node.classList.remove("hidden");
            firstInvalid ??= input;
          }
        }
        firstInvalid?.focus();
      }
      function start() {
        clearFieldErrors();
        [nameInput, classInput, numberInput].forEach((input) => input.setAttribute("aria-invalid", "false"));
        if (LocalStorageAdapter.loadExamSession()) {
          startError.textContent = '\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E01\u0E14 "\u0E17\u0E33\u0E15\u0E48\u0E2D" \u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E01\u0E48\u0E2D\u0E19 (\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2D\u0E08\u0E19\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32) \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48\u0E44\u0E14\u0E49';
          startError.classList.remove("hidden");
          const restorable = TimedAssessment.restore(LocalStorageAdapter.loadExamSession(), now());
          if (restorable.ok) return;
          LocalStorageAdapter.clearExamSession();
          startError.classList.add("hidden");
        }
        try {
          assessment = TimedAssessment.start({
            learner: { fullName: nameInput.value, classroom: classInput.value, studentNumber: numberInput.value },
            seed: createAttemptSeed(),
            now: now()
          });
        } catch (err) {
          if (err instanceof AssessmentInputError) {
            showFieldErrors(err.errors);
          } else {
            console.error("[TimedAssessmentUIAdapter]", err);
            startError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32)";
            startError.classList.remove("hidden");
          }
          assessment = null;
          return;
        }
        saveSession();
        enterRunning();
      }
      function enterRunning() {
        index = 0;
        announced = /* @__PURE__ */ new Set();
        confirmBox.classList.add("hidden");
        show("running");
        codeText.textContent = `\u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${assessment.examCode} \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${assessment.learner.studentNumber}`;
        refreshRunning({ focusHeading: true });
        startTimer();
      }
      function startTimer() {
        stopTimer();
        tick();
        timerId = setInterval(tick, TIMER_TICK_MS);
      }
      function stopTimer() {
        if (timerId !== null) clearInterval(timerId);
        timerId = null;
      }
      function tick() {
        if (!assessment || !assessment.isInProgress) {
          stopTimer();
          return;
        }
        const current = now();
        if (assessment.autoSubmitIfExpired(current)) {
          concludeAttempt();
          return;
        }
        const left = assessment.remainingSeconds(current);
        timerText.textContent = formatClock(left);
        const urgent = left <= URGENT_SECONDS;
        timerBox.classList.toggle("border-rose-600", urgent);
        timerBox.classList.toggle("bg-rose-50", urgent);
        timerBox.classList.toggle("border-slate-300", !urgent);
        timerBox.classList.toggle("bg-slate-50", !urgent);
        timerUrgent.classList.toggle("hidden", !urgent);
        for (const mark of ANNOUNCE_AT_SECONDS) {
          if (left <= mark && !announced.has(mark)) {
            announced.add(mark);
            announce(mark >= 60 ? `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark / 60} \u0E19\u0E32\u0E17\u0E35` : `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark} \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35`);
          }
        }
      }
      function answeredCount() {
        return assessment.questions.filter((question) => (assessment.answers[question.id] ?? "").trim() !== "").length;
      }
      function renderNavigator() {
        const chips = assessment.questions.map((question, position) => {
          const answered = (assessment.answers[question.id] ?? "").trim() !== "";
          const chip = el2(
            "button",
            `${CHIP_BASE2} ${answered ? "bg-blue-100 border-blue-600 text-blue-950" : "bg-white border-slate-300 text-slate-800"} ${position === index ? "ring-2 ring-offset-2 ring-blue-600" : ""}`
          );
          chip.type = "button";
          chip.dataset.questionId = question.id;
          chip.dataset.answered = String(answered);
          chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${answered ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A"}`);
          if (position === index) chip.setAttribute("aria-current", "step");
          chip.append(el2("span", "", String(position + 1)));
          if (answered) chip.append(icon("fa-solid fa-pen text-[10px]"));
          chip.addEventListener("click", () => goTo(position));
          return chip;
        });
        navigator.replaceChildren(...chips);
        progressText.textContent = `\u0E02\u0E49\u0E2D ${index + 1} \u0E08\u0E32\u0E01 ${assessment.questions.length} \xB7 \u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${answeredCount()} \u0E02\u0E49\u0E2D`;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = assessment.questions[index];
        form = createQuestionForm(question, {
          idPrefix: "exam-q",
          number: index + 1,
          value: assessment.answers[question.id] ?? "",
          onChange: (value) => {
            if (!assessment.setAnswer(question.id, value, now())) {
              if (!assessment.isInProgress) concludeAttempt();
              return;
            }
            saveSession();
            renderNavigator();
          }
        });
        const prev = el2("button", BUTTON_SECONDARY2);
        prev.type = "button";
        prev.id = "exam-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY2);
        next.type = "button";
        next.id = "exam-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === assessment.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(prev, next);
        panel.replaceChildren(form.root, actions);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refreshRunning({ focusHeading = false } = {}) {
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        tick();
      }
      function goTo(position) {
        if (!assessment.isInProgress || position < 0 || position >= assessment.questions.length) return;
        index = position;
        refreshRunning({ focusHeading: true });
      }
      function openConfirm() {
        const blank = assessment.questions.length - answeredCount();
        confirmText.textContent = blank > 0 ? `\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A ${blank} \u0E02\u0E49\u0E2D \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19 \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)` : "\u0E15\u0E2D\u0E1A\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E02\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27 \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)";
        confirmBox.classList.remove("hidden");
        confirmYes.focus();
      }
      function closeConfirm() {
        confirmBox.classList.add("hidden");
        submitButton.focus();
      }
      function submitNow() {
        if (!assessment.isInProgress) return;
        assessment.submit(now());
        concludeAttempt();
      }
      function concludeAttempt() {
        stopTimer();
        const record = assessment.toResultRecord();
        const saved = LocalStorageAdapter.saveExamResult(record);
        LocalStorageAdapter.clearExamSession();
        renderResult(saved);
      }
      function finishRecoveredAttempt(recovered) {
        assessment = recovered;
        concludeAttempt();
        resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E04\u0E38\u0E13\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E36\u0E07\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49";
        resultNotice.classList.remove("hidden");
      }
      function renderResult(saved) {
        const result = assessment.getResult();
        show("result");
        resultNotice.classList.toggle("hidden", result.status !== ASSESSMENT_STATUS.AUTO_SUBMITTED);
        if (result.status === ASSESSMENT_STATUS.AUTO_SUBMITTED) {
          resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32 15 \u0E19\u0E32\u0E17\u0E35 \u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19";
        }
        const card = el2(
          "div",
          `rounded-2xl border-2 p-5 space-y-2 ${result.passed ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        card.dataset.passed = String(result.passed);
        const verdict = el2("div", `flex items-center gap-2 text-lg font-extrabold ${result.passed ? "text-emerald-900" : "text-rose-900"}`);
        verdict.append(
          icon(result.passed ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C")
        );
        const score = el2("div", "text-3xl font-extrabold text-slate-900");
        score.id = "exam-score";
        score.textContent = `${result.score} / ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`;
        card.append(
          verdict,
          score,
          el2("p", "text-sm text-slate-800", `\u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${Math.round(result.percent)}% (\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E1C\u0E48\u0E32\u0E19 ${EXAM_RULES.passingScore} \u0E04\u0E30\u0E41\u0E19\u0E19 = ${EXAM_RULES.passingPercent}%) \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${result.correctCount} \u0E08\u0E32\u0E01 ${EXAM_RULES.questionCount} \u0E02\u0E49\u0E2D`),
          el2("p", "text-xs text-slate-700", `${LOCK_TEXT[result.lockReason]} \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32 ${formatClock(result.durationSeconds)} \u0E19\u0E32\u0E17\u0E35 \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${formatAttemptCode(assessment.seed)}`),
          el2(
            "p",
            "text-xs text-slate-700",
            saved ? "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E44\u0E27\u0E49\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 (Local Storage) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E43\u0E14" : "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49 (\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E47\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E15\u0E47\u0E21) \u0E42\u0E1B\u0E23\u0E14\u0E08\u0E14\u0E04\u0E30\u0E41\u0E19\u0E19\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49"
          )
        );
        resultSummary.replaceChildren(card);
        const items = result.items.map((item, position) => {
          const correct = item.isCorrect;
          const entry = el2("li", `rounded-2xl border-2 p-4 space-y-3 ${correct ? "border-emerald-400 bg-white" : "border-rose-300 bg-white"}`);
          entry.dataset.result = correct ? "correct" : "incorrect";
          const head = el2("div", "flex flex-wrap items-center justify-between gap-2");
          const label = el2("div", `flex items-center gap-2 font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
          label.append(
            icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
            el2("span", "", `\u0E02\u0E49\u0E2D ${position + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : item.status === "blank" ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : "\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`)
          );
          head.append(label, el2("span", "text-sm font-bold text-slate-800", `${item.score}/${item.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`));
          const stem = el2("p", "text-sm text-slate-900 leading-relaxed", item.question.stemTh);
          const given = el2("p", "text-sm text-slate-800");
          given.textContent = `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${describeAnswer(item.question, item.answer)}`;
          const right = el2("p", "text-sm text-slate-900 font-semibold", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${describeCorrect(item.question)}`);
          const details = el2("details", "rounded-xl bg-slate-50 border border-slate-200 p-3");
          const body = el2("div", "mt-3");
          body.append(createSolution(item.question));
          details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
          entry.append(head, stem, given, right, details);
          return entry;
        });
        resultReview.replaceChildren(...items);
        renderMath(resultView);
        q("#exam-result-heading").focus();
        announce(`\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E14\u0E49 ${result.score} \u0E08\u0E32\u0E01 ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 ${result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C"}`);
      }
      function describeAnswer(question, answer) {
        if (answer.trim() === "") return "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A";
        if (question.type === "choice") {
          const position = question.options.findIndex((option) => option.id === answer);
          return position < 0 ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
        }
        return `${answer} ${question.unitLabel}`;
      }
      function describeCorrect(question) {
        if (question.type === "numeric") return correctAnswerText(question);
        const position = question.options.findIndex((option) => option.id === question.correctOptionId);
        return `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
      }
      startButton.addEventListener("click", start);
      [nameInput, classInput, numberInput].forEach((input) => {
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            start();
          }
        });
      });
      submitButton.addEventListener("click", openConfirm);
      confirmYes.addEventListener("click", submitNow);
      confirmNo.addEventListener("click", closeConfirm);
      clearResultButton.addEventListener("click", () => {
        LocalStorageAdapter.clearExamResult();
        refreshStartView();
        announce("\u0E25\u0E1A\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27");
      });
      resultAgain.addEventListener("click", () => {
        assessment = null;
        show("start");
        refreshStartView();
        nameInput.focus();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") tick();
      });
      storageWarning.classList.toggle("hidden", storageUsable());
      show("start");
      refreshStartView();
      return { getAssessment: () => assessment };
    }
  };
  function fillRuleSlots(host) {
    const values = {
      questionCount: EXAM_RULES.questionCount,
      pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
      totalScore: EXAM_RULES.totalScore,
      durationMinutes: EXAM_RULES.durationMinutes,
      passingScore: EXAM_RULES.passingScore,
      passingPercent: EXAM_RULES.passingPercent,
      conceptQuestions: EXAM_RULES.conceptQuestions,
      calculationQuestions: EXAM_RULES.calculationQuestions,
      conceptPercent: EXAM_RULES.conceptPercent,
      calculationPercent: EXAM_RULES.calculationPercent,
      tolerancePercent: EXAM_RULES.tolerancePercent,
      atomicMassTolerancePercent: EXAM_RULES.atomicMassTolerancePercent
    };
    host.querySelectorAll("[data-exam-rule]").forEach((node) => {
      const key = node.dataset.examRule;
      if (Object.hasOwn(values, key)) node.textContent = String(values[key]);
    });
  }
  function storageUsable() {
    try {
      const key = `${APP_CONFIG.storageKeys.userPreferences}_probe`;
      localStorage.setItem(key, "1");
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  // src/main.js
  setupErrorBoundary();
  document.addEventListener("DOMContentLoaded", () => {
    console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
    console.log(
      `[Physics Constants] mp = ${PROTON_MASS_U} u, mn = ${NEUTRON_MASS_U} u, me = ${ELECTRON_MASS_U} u, 1 u = ${U_TO_MEV} MeV`
    );
    verifyKaTeXLoaded();
    try {
      WorkedExamplesUIAdapter.renderAll(document);
      TabNavigatorAdapter.init();
      renderAllMathFormulas();
      ScrollRegionsAdapter.init();
      BindingEnergyExplorerUIAdapter.init(document);
      NeutronProtonExplorerUIAdapter.init(document);
      BindingCurveUIAdapter.init(document);
      initIsolated("PRA01 practice", () => PracticeUIAdapter.init(document));
      initIsolated("EXAM01 exam", () => TimedAssessmentUIAdapter.init(document));
      console.log("[Physics Portal] Unit 20.1 Nuclear Stability portal initialized successfully.");
    } catch (err) {
      console.error("[Physics Portal Error] Failed to initialize portal modules:", err);
    }
  });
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
      if (typeof window.katex !== "undefined") {
        KaTeXAdapter.renderAllMath(document.body);
      } else if (attempts < maxAttempts) {
        setTimeout(tryRender, 80);
      }
    };
    tryRender();
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => {
        KaTeXAdapter.renderAllMath(document.body);
      });
    }
  }
  function verifyKaTeXLoaded() {
    if (typeof window.katex !== "undefined") {
      console.log("[KaTeX Adapter] Local offline KaTeX engine loaded successfully.");
    } else {
      console.warn("[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...");
    }
  }
  function setupErrorBoundary() {
    window.addEventListener("error", (evt) => {
      console.error("[Global Error Boundary]", evt.message, evt.filename, evt.lineno);
    });
    window.addEventListener("unhandledrejection", (evt) => {
      console.error("[Unhandled Rejection Boundary]", evt.reason);
    });
  }
})();
