import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.1 — SIM02 "N–Z explorer" E2E (the activity of textbook page 117).
 * Covers the 16 isotopes of table 20.1, choosing a point with the chips and on the graph, the N = Z
 * line, the enlarged view, Reset, the data table, accessibility basics and the layouts.
 */

const value = (name: string) => `#sim02 [data-sim02-value="${name}"]`;
const point = (id: string) => `#sim02-points input[value="${id}"]`;

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
/* eslint-disable @typescript-eslint/no-explicit-any */
async function openSimulations(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sec-simulations')).toBeVisible();
  await expect(browser.locator('#sim02-canvas')).toBeAttached();
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#sim02-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

/** Click the graph where the plotter draws the position (Z, N) in the whole-graph view. */
async function clickGraph(browser: any, Z: number, N: number) {
  await browser.evaluate(
    async ({ Z, N, plotter, explorer }: { Z: number; N: number; plotter: string; explorer: string }) => {
      const plot = await import(plotter);
      const { VIEWS } = await import(explorer);
      const canvas = document.querySelector<HTMLCanvasElement>('#sim02-canvas')!;
      const box = canvas.getBoundingClientRect();
      const at = plot.pointToCanvas({ Z, N }, VIEWS.all, plot.plotArea(box.width, box.height));
      canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: box.left + at.x, clientY: box.top + at.y }));
    },
    { Z, N, plotter: '/src/adapters/canvas/neutron-proton-plotter.js', explorer: '/src/application/neutron-proton-explorer.js' }
  );
}

describe('Unit 20.1 SIM02 — N–Z explorer', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens on carbon-12 with N = Z, 16 isotopes and the N = Z line shown', async ({ browser }) => {
    await openSimulations(browser);
    await expect(browser.locator('#sim02-points input[type="radio"]')).toHaveCount(16);
    await expect(browser.locator(value('name'))).toHaveText('คาร์บอน-12');
    await expect(browser.locator(value('protons'))).toHaveText('6');
    await expect(browser.locator(value('neutrons'))).toHaveText('6');
    await expect(browser.locator(value('ratio'))).toHaveText('1.00');
    await expect(browser.locator('#sim02-line')).toHaveAttribute('aria-pressed', 'true');
    await expect(browser.locator('#sim02-description')).toContainText('N เท่ากับ Z พอดี');
  });

  test('choosing isotopes shows N > Z for Z > 20 and redraws the graph', async ({ browser }) => {
    await openSimulations(browser);
    const before = await canvasFingerprint(browser);
    await browser.locator(point('Bi-209')).click();
    await expect(browser.locator(value('neutrons'))).toHaveText('126');
    await expect(browser.locator(value('ratio'))).toHaveText('1.52');
    await expect(browser.locator(value('region'))).toHaveText(/^Z\s>\s20$/);
    await expect(browser.locator('#sim02-description')).toContainText('N มากกว่า Z อยู่ 43');
    expect(await canvasFingerprint(browser)).not.toBe(before);
    await browser.locator(point('O-16')).click();
    await expect(browser.locator(value('region'))).toHaveText(/^Z\s<\s20$/);
  });

  test('clicking a point on the graph selects it; clicking empty space changes nothing', async ({ browser }) => {
    await openSimulations(browser);
    await clickGraph(browser, 56, 82);
    await expect(browser.locator(value('name'))).toHaveText('แบเรียม-138');
    const selected = await browser.evaluate((s: string) => document.querySelector<HTMLInputElement>(s)!.checked, point('Ba-138'));
    expect(selected).toBe(true);
    await clickGraph(browser, 70, 20);
    await expect(browser.locator(value('name'))).toHaveText('แบเรียม-138');
  });

  test('the N = Z line and the enlarged view are toggles; Reset restores the first picture', async ({ browser }) => {
    await openSimulations(browser);
    const initial = await canvasFingerprint(browser);
    await browser.locator('#sim02-line').click();
    await expect(browser.locator('#sim02-line')).toHaveAttribute('aria-pressed', 'false');
    const withoutLine = await canvasFingerprint(browser);
    expect(withoutLine).not.toBe(initial);
    await browser.locator('[data-sim02-view="light"]').click();
    await expect(browser.locator('[data-sim02-view="light"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(browser.locator('[data-sim02-view="all"]')).toHaveAttribute('aria-pressed', 'false');
    expect(await canvasFingerprint(browser)).not.toBe(withoutLine);
    // A heavy nucleus is outside the enlarged view, so the whole graph comes back.
    await browser.locator(point('Pb-208')).click();
    await expect(browser.locator('[data-sim02-view="all"]')).toHaveAttribute('aria-pressed', 'true');
    await browser.locator('#sim02-reset').click();
    await expect(browser.locator('#sim02-line')).toHaveAttribute('aria-pressed', 'true');
    await expect(browser.locator(value('name'))).toHaveText('คาร์บอน-12');
    expect(await canvasFingerprint(browser)).toBe(initial);
  });

  test('the same data are available as a table and the limits of the picture are stated', async ({ browser }) => {
    await openSimulations(browser);
    await browser.locator('#sim02 details summary').first().click();
    await expect(browser.locator('#sim02 table[data-table="sim02"]')).toBeVisible();
    await expect(browser.locator('#sim02 table[data-table="sim02"] tbody tr')).toHaveCount(16);
    await expect(browser.locator('#sim02')).toContainText('อ่านภาพนี้อย่างไร');
    await expect(browser.locator('#sim02')).toContainText('มีข้อจำกัดอะไร');
  });

  test('accessibility basics: keyboard choice, live description and canvas text alternative', async ({ browser }) => {
    await openSimulations(browser);
    await browser.locator(point('C-12')).focus();
    await browser.keyboard.press('ArrowRight');
    await expect(browser.locator(value('name'))).toHaveText('คาร์บอน-13');
    await expect(browser.locator('#sim02-description')).toHaveAttribute('role', 'status');
    await expect(browser.locator('#sim02-canvas')).toHaveAttribute('aria-label', /คาร์บอน-13/);
  });

  for (const [width, height] of [[320, 844], [390, 844], [768, 1024], [1280, 800]]) {
    test(`${width}px wide: no sideways scroll; canvas, choices and buttons fit; the graph can be tapped`, async ({ app, browser }) => {
      await browser.setViewport({ width, height });
      await app.open('/');
      if (width < 768) {
        await browser.locator('#btn-mobile-menu').click();
        await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      } else {
        await browser.locator('[data-nav-card="simulations"]').click();
      }
      await expect(browser.locator('#sim02-canvas')).toBeAttached();
      await clickGraph(browser, 48, 62);
      await expect(browser.locator(value('name'))).toHaveText('แคดเมียม-110');
      const layout = await browser.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('#sim02-canvas')!;
        const controls = [...document.querySelectorAll('#sim02-points label, #sim02-line, #sim02-reset, [data-sim02-view]')];
        const inside = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.left >= -1 && r.right <= window.innerWidth + 1;
        };
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          sharp: Math.abs(canvas.width / (window.devicePixelRatio || 1) - canvas.getBoundingClientRect().width) <= 1,
          inside: [canvas, ...controls].every(inside),
          touch: controls.every((el) => el.getBoundingClientRect().height >= 43)
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.sharp).toBe(true);
      expect(layout.inside).toBe(true);
      expect(layout.touch).toBe(true);
    });
  }
});
