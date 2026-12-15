import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.1 — INFO01 "binding energy per nucleon" E2E.
 * Covers iron-56 on load, the slider (keyboard), clicking a point, the comparison of example 20.3,
 * the given value of helium-4, the caption and the nickel-62 note, Reset, the way in from the
 * Simulations page, accessibility basics and the layouts.
 */

const SLIDER = '#info01-nuclide';
const value = (name: string) => `#info01 [data-info01-value="${name}"]`;

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
/* eslint-disable @typescript-eslint/no-explicit-any */
async function openInfographic(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sec-simulations')).toBeVisible();
  await expect(browser.locator('#info01-canvas')).toBeAttached();
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

/** Click the graph where the plotter draws one nucleus. */
async function clickPoint(browser: any, id: string) {
  await browser.evaluate(
    async ({ id, plotter, explorer }: { id: string; plotter: string; explorer: string }) => {
      const plot = await import(plotter);
      const { CURVE_POINTS } = await import(explorer);
      const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
      const box = canvas.getBoundingClientRect();
      const at = plot.pointToCanvas(CURVE_POINTS.find((p: any) => p.id === id), plot.plotArea(box.width, box.height));
      canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: box.left + at.x, clientY: box.top + at.y }));
    },
    { id, plotter: '/src/adapters/canvas/binding-curve-plotter.js', explorer: '/src/application/binding-curve-explorer.js' }
  );
}

describe('Unit 20.1 INFO01 — binding energy per nucleon', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens on iron-56 (8.79) compared with uranium-238 (7.57), as in example 20.3', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator(value('name'))).toHaveText('เหล็ก-56');
    await expect(browser.locator(value('massNumber'))).toHaveText('56');
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('8.79');
    await expect(browser.locator(SLIDER)).toHaveValue('12');
    await expect(browser.locator('#info01-comparison')).toBeVisible();
    await expect(browser.locator('#info01-comparison')).toContainText('7.57');
  });

  test('the caption names the data source and nickel-62 is explained as missing from the graph', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator('#info01-caption')).toHaveText('กราฟนี้สร้างจากข้อมูลในหนังสือเรียน ไม่ใช่รูป 20.4');
    await expect(browser.locator('#info01')).toContainText('นิกเกิล-62 มีค่ามากที่สุดตามหนังสือเรียน แต่ไม่มีจุดบนกราฟนี้');
    await expect(browser.locator('#info01 table[data-table="info01"]')).not.toContainText('นิกเกิล');
  });

  test('keyboard: the slider goes from the deuteron (smallest) to uranium-238 and describes each nucleus', async ({ browser }) => {
    await openInfographic(browser);
    const iron = await canvasFingerprint(browser);
    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('Home');
    await expect(browser.locator(value('name'))).toHaveText('ไฮโดรเจน-2');
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('1.11');
    expect(await canvasFingerprint(browser)).not.toBe(iron);
    await browser.locator(SLIDER).press('ArrowRight');
    await expect(browser.locator(value('name'))).toHaveText('ฮีเลียม-4');
    await expect(browser.locator('#info01-description')).toContainText('ค่าที่โจทย์กำหนด');
    await expect(browser.locator(SLIDER)).toHaveAttribute('aria-valuetext', 'ฮีเลียม-4 เลขมวล 4');
    await browser.locator(SLIDER).press('End');
    await expect(browser.locator(value('name'))).toHaveText('ยูเรเนียม-238');
    await expect(browser.locator(value('energyPerNucleon'))).toHaveText('7.57');
    await expect(browser.locator('#info01-description')).toContainText('มากกว่าช่วง 55–70');
  });

  test('clicking a point selects it and moves the slider', async ({ browser }) => {
    await openInfographic(browser);
    await clickPoint(browser, 'Kr-84');
    await expect(browser.locator(value('name'))).toHaveText('คริปทอน-84');
    await expect(browser.locator(SLIDER)).toHaveValue('13');
  });

  test('the comparison can be hidden; Reset restores iron-56, the comparison and the first picture', async ({ browser }) => {
    await openInfographic(browser);
    const initial = await canvasFingerprint(browser);
    await browser.locator('#info01-compare').click();
    await expect(browser.locator('#info01-compare')).toHaveAttribute('aria-pressed', 'false');
    await expect(browser.locator('#info01-comparison')).toBeHidden();
    expect(await canvasFingerprint(browser)).not.toBe(initial);
    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('End');
    await browser.locator('#info01-reset').click();
    await expect(browser.locator(value('name'))).toHaveText('เหล็ก-56');
    await expect(browser.locator('#info01-comparison')).toBeVisible();
    expect(await canvasFingerprint(browser)).toBe(initial);
  });

  test('the way in: the Home card names INFO01 and the Simulations page links to it', async ({ browser }) => {
    await expect(browser.locator('[data-nav-card="simulations"]')).toContainText('INFO01');
    await openInfographic(browser);
    await browser.locator('#sec-simulations a[href="#info01"]').click();
    await expect(browser.locator('#info01-canvas')).toBeVisible();
    const inView = await browser.evaluate(() => {
      const rect = document.querySelector('#info01')!.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });
    expect(inView).toBe(true);
  });

  test('accessibility basics: labelled slider, live description, canvas text alternative and the data table', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator('label[for="info01-nuclide"]')).toContainText('นิวไคลด์ที่เลือก');
    await expect(browser.locator('#info01-description')).toHaveAttribute('role', 'status');
    await expect(browser.locator('#info01-canvas')).toHaveAttribute('aria-label', /เหล็ก-56.*8\.79/);
    await browser.locator('#info01 details summary').first().click();
    await expect(browser.locator('#info01 table[data-table="info01"]')).toBeVisible();
    await expect(browser.locator('#info01 table[data-table="info01"] tbody tr')).toHaveCount(22);
  });

  for (const [width, height] of [[320, 844], [390, 844], [768, 1024], [1280, 800]]) {
    test(`${width}px wide: no sideways scroll; canvas, slider and buttons fit`, async ({ app, browser }) => {
      await browser.setViewport({ width, height });
      await app.open('/');
      if (width < 768) {
        await browser.locator('#btn-mobile-menu').click();
        await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      } else {
        await browser.locator('[data-nav-card="simulations"]').click();
      }
      await expect(browser.locator('#info01-canvas')).toBeAttached();
      await browser.locator(SLIDER).focus();
      await browser.locator(SLIDER).press('End');
      const layout = await browser.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
        const inside = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.left >= -1 && r.right <= window.innerWidth + 1;
        };
        const items = '#info01-canvas, #info01-nuclide, #info01-compare, #info01-reset, #info01 [data-info01-value]';
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          sharp: Math.abs(canvas.width / (window.devicePixelRatio || 1) - canvas.getBoundingClientRect().width) <= 1,
          inside: [...document.querySelectorAll(items)].every(inside),
          resetHeight: document.querySelector('#info01-reset')!.getBoundingClientRect().height
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.sharp).toBe(true);
      expect(layout.inside).toBe(true);
      expect(layout.resetHeight).toBeGreaterThanOrEqual(43);
    });
  }
});
