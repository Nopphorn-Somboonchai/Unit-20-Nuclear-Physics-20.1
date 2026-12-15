import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.1 — SIM01 "binding-energy calculator" E2E.
 * Covers carbon-12 on load, choosing nuclides (mouse and keyboard), the two equations, hydrogen-1,
 * the two uranium-238 masses, the steps, the canvas responding, Reset, accessibility basics, console
 * errors and the phone / tablet / desktop layouts.
 *
 * Displayed numbers use no-break spaces, so text is matched with `\s`.
 * Expected values are the textbook's: C-12 0.098940 u / 92.16 MeV / 1.48e-11 J; Fe-56 8.79; U-238 7.57.
 */

const value = (name: string) => `#sim01 [data-sim01-value="${name}"]`;
const nuclide = (id: string) => `#sim01-nuclides input[value="${id}"]`;
const equation = (id: string) => `#sim01 input[name="sim01-equation"][value="${id}"]`;

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
/* eslint-disable @typescript-eslint/no-explicit-any */
async function openSimulations(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sim01-canvas')).toBeVisible();
}

async function checked(browser: any, selector: string): Promise<boolean> {
  return browser.evaluate((sel: string) => document.querySelector<HTMLInputElement>(sel)!.checked, selector);
}

async function text(browser: any, selector: string): Promise<string> {
  return browser.evaluate((sel: string) => document.querySelector(sel)!.textContent ?? '', selector);
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#sim01-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

describe('Unit 20.1 SIM01 — binding-energy calculator', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens on carbon-12 with the numbers of example 20.1 and four typeset steps', async ({ browser }) => {
    await openSimulations(browser);
    await expect(browser.locator(value('totalMass'))).toHaveText('12.098940');
    await expect(browser.locator(value('atomicMass'))).toHaveText('12.000000');
    await expect(browser.locator(value('massDefect'))).toHaveText('0.098940');
    await expect(browser.locator(value('energy'))).toHaveText('92.16');
    await expect(browser.locator(value('energyJoules'))).toHaveText(/^1\.48\s×\s10⁻¹¹$/);
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('7.68');
    await expect(browser.locator('#sim01-steps li')).toHaveCount(4);
    expect(await checked(browser, nuclide('C-12'))).toBe(true);
    expect(await checked(browser, equation('20.2a'))).toBe(true);
    const math = await browser.evaluate(() => {
      const root = document.querySelector('#sim01-steps')!;
      return { katex: root.querySelectorAll('.katex').length, errors: root.querySelectorAll('.katex-error').length };
    });
    expect(math.katex).toBeGreaterThanOrEqual(4);
    expect(math.errors).toBe(0);
  });

  test('all 23 nuclides can be chosen; choosing one changes the numbers, the steps, the source and the picture', async ({ browser }) => {
    await openSimulations(browser);
    await expect(browser.locator('#sim01-nuclides input[type="radio"]')).toHaveCount(23);
    const carbon = await canvasFingerprint(browser);
    await browser.locator(nuclide('Fe-56')).click();
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('8.79');
    await expect(browser.locator('#sim01-summary')).toContainText('เหล็ก-56');
    await expect(browser.locator('#sim01-source')).toContainText('หน้า 128');
    await expect(browser.locator('#sim01-steps')).toContainText('55.934935');
    expect(await canvasFingerprint(browser)).not.toBe(carbon);
    await browser.locator(nuclide('Cl-35')).click();
    await expect(browser.locator(value('energy'))).toHaveText('298.21');
  });

  test('equations (20.2a) and (20.2b) give the same answer by different sums', async ({ browser }) => {
    await openSimulations(browser);
    await browser.locator(nuclide('Mn-55')).click();
    const energy = await text(browser, value('energy'));
    await expect(browser.locator('#sim01-steps')).toContainText('1.007276');
    await browser.locator(equation('20.2b')).click();
    await expect(browser.locator('#sim01-steps')).toContainText('1.007825');
    await expect(browser.locator('#sim01-steps')).not.toContainText('0.000549');
    expect(await text(browser, value('energy'))).toBe(energy);
  });

  test('hydrogen-1 has no binding energy and the page says why', async ({ browser }) => {
    await openSimulations(browser);
    await browser.locator(nuclide('H-1')).click();
    await expect(browser.locator(value('massDefect'))).toHaveText('0.000000');
    await expect(browser.locator(value('energy'))).toHaveText('0.00');
    await expect(browser.locator('#sim01-summary')).toContainText('มีนิวคลีออนเพียง 1 นิวคลีออน');
  });

  test('the two uranium-238 masses are two labelled choices with their own sources', async ({ browser }) => {
    await openSimulations(browser);
    await browser.locator(nuclide('U-238')).click();
    await expect(browser.locator(value('atomicMass'))).toHaveText('238.050787');
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('7.57');
    await expect(browser.locator('#sim01-source')).toContainText('หน้า 128');
    await browser.locator(nuclide('U-238-EX')).click();
    await expect(browser.locator(value('atomicMass'))).toHaveText('238.050788');
    await expect(browser.locator('#sim01-source')).toContainText('หน้า 130');
  });

  test('keyboard: arrow keys move through the nuclides; Reset returns to carbon-12 and (20.2a)', async ({ browser }) => {
    await openSimulations(browser);
    const initial = await canvasFingerprint(browser);
    await browser.locator(nuclide('C-12')).focus();
    await browser.keyboard.press('ArrowRight');
    await expect(browser.locator('#sim01-summary')).toContainText('คาร์บอน-13');
    expect(await checked(browser, nuclide('C-13'))).toBe(true);
    await browser.locator(equation('20.2b')).click();
    await browser.locator('#sim01-reset').focus();
    await browser.locator('#sim01-reset').press('Enter');
    await expect(browser.locator(value('energy'))).toHaveText('92.16');
    expect(await checked(browser, nuclide('C-12'))).toBe(true);
    expect(await checked(browser, equation('20.2a'))).toBe(true);
    expect(await canvasFingerprint(browser)).toBe(initial);
  });

  test('accessibility basics: named radio groups and choices, live summary, canvas text alternative', async ({ browser }) => {
    await openSimulations(browser);
    await expect(browser.locator('#sim01-canvas')).toHaveAttribute('role', 'img');
    await expect(browser.locator('#sim01-canvas')).toHaveAttribute('aria-label', /คาร์บอน-12/);
    await expect(browser.locator('#sim01-summary')).toHaveAttribute('role', 'status');
    await expect(browser.locator(nuclide('Au-197'))).toHaveAttribute('aria-label', 'ทองคำ-197');
    const small = await browser.evaluate(
      () => [...document.querySelectorAll('#sim01-nuclides label')].filter((el) => el.getBoundingClientRect().height < 43).length
    );
    expect(small).toBe(0);
  });

  test('no console errors through every nuclide and both equations, including resizing', async ({ browser }) => {
    await browser.evaluate(() => {
      const w = window as unknown as { __errors: string[] };
      w.__errors = [];
      window.addEventListener('error', (e) => w.__errors.push(String(e.message)));
      const original = console.error;
      console.error = (...args: unknown[]) => {
        w.__errors.push(args.map(String).join(' '));
        original(...args);
      };
    });
    await openSimulations(browser);
    await browser.evaluate(() => {
      for (const name of ['sim01-nuclide', 'sim01-equation', 'sim01-nuclide']) {
        document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((radio) => radio.click());
      }
      return true;
    });
    await browser.setViewport({ width: 360, height: 780 });
    await browser.setViewport({ width: 1280, height: 800 });
    const state = await browser.evaluate(() => ({
      errors: (window as unknown as { __errors: string[] }).__errors,
      katexErrors: document.querySelectorAll('#sim01 .katex-error').length
    }));
    expect(state).toEqual({ errors: [], katexErrors: 0 });
  });

  for (const [width, height] of [[320, 844], [390, 844], [768, 1024], [1280, 800]]) {
    test(`${width}px wide: no sideways scroll; canvas, choices and readouts fit`, async ({ app, browser }) => {
      await browser.setViewport({ width, height });
      await app.open('/');
      if (width < 768) {
        await browser.locator('#btn-mobile-menu').click();
        await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      } else {
        await browser.locator('[data-nav-card="simulations"]').click();
      }
      await expect(browser.locator('#sim01-canvas')).toBeAttached();
      await browser.locator(nuclide('U-238')).click();
      const layout = await browser.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('#sim01-canvas')!;
        const inside = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.left >= -1 && r.right <= window.innerWidth + 1;
        };
        const items = '#sim01-canvas, #sim01-nuclides label, #sim01-steps li, #sim01 [data-sim01-value], #sim01-reset';
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          sharp: Math.abs(canvas.width / (window.devicePixelRatio || 1) - canvas.getBoundingClientRect().width) <= 1,
          allInside: [...document.querySelectorAll(items)].every(inside)
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.sharp).toBe(true);
      expect(layout.allInside).toBe(true);
    });
  }
});
