import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.1 Nuclear Stability — smoke E2E.
 * Covers navigation, PART A–D content, rendered worked examples, the four home cards, the way into
 * Practice and Exam (their behaviour is covered by practice-assessment.e2e.ts; Simulations by the
 * SIM01 / SIM02 / INFO01 suites), and the mobile menu. Locators use unique ids.
 */
describe('Unit 20.1 Nuclear Stability Portal — smoke', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('home shows the 20.1 identity and four available cards (learn, simulations, practice, exam)', async ({ browser }) => {
    await expect(browser.locator('#sec-home')).toBeVisible();
    await expect(browser.locator('#sec-home')).toContainText('20.1 เสถียรภาพของนิวเคลียส');
    await expect(browser.locator('#sec-home')).toContainText('แรงนิวเคลียร์');
    await expect(browser.locator('#sec-home')).toContainText('เพราะเหตุใดนิวเคลียสบางชนิดจึงเสถียรแต่บางชนิดไม่เสถียร');

    await expect(browser.locator('[data-nav-card]')).toHaveCount(4);
    await expect(browser.locator('[data-nav-card][data-availability="available"]')).toHaveCount(4);
    await expect(browser.locator('[data-nav-card][data-availability="unavailable"]')).toHaveCount(0);
    await expect(browser.locator('[data-nav-card="practice"]')).toContainText('20 ข้อ');
    await expect(browser.locator('[data-nav-card="exam"]')).toContainText('15 นาที');
    await expect(browser.locator('#sec-home')).not.toContainText('เร็ว ๆ นี้');

    // Only the home section is shown until another one is chosen.
    await expect(browser.locator('#sec-learn')).toBeHidden();
    await expect(browser.locator('#sec-exam')).toBeHidden();
  });

  test('learn section: PART A–D tabs switch, keep ARIA state in sync, and show their content', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toContainText('นิวเคลียสและสัญลักษณ์นิวเคลียร์');
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'true');

    await browser.locator('#btn-tab-part-b').click();
    await expect(browser.locator('#learn-tab-part-b')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toBeHidden();
    await expect(browser.locator('#btn-tab-part-b')).toHaveAttribute('aria-selected', 'true');
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'false');
    await expect(browser.locator('#learn-tab-part-b')).toContainText('20.1.1 แรงนิวเคลียร์');

    await browser.locator('#btn-tab-part-c').click();
    await expect(browser.locator('#learn-tab-part-c')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-c')).toContainText('20.1.2 พลังงานยึดเหนี่ยว');

    await browser.locator('#btn-tab-part-d').click();
    await expect(browser.locator('#learn-tab-part-d')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-d')).toContainText('พลังงานยึดเหนี่ยวต่อนิวคลีออนมาก ไม่ได้แปลว่าเสถียรเสมอ');
    await expect(browser.locator('#learn-tab-part-d')).toContainText('คำถามตรวจสอบความเข้าใจ 20.1');
  });

  test('PART C and D worked examples are rendered from the physics domain with the textbook answers', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await browser.locator('#btn-tab-part-c').click();
    const answers: Record<string, string[]> = {
      deuteron: ['0.002388', '2.22'],
      'carbon-12': ['ตัวอย่าง 20.1', '92.16'],
      'chlorine-35': ['ตัวอย่าง 20.2 ก', '298.2'],
      'manganese-55': ['ตัวอย่าง 20.2 ข', '482.1'],
      'iron-56': ['ตัวอย่าง 20.3 ก', '8.79'],
      'uranium-238': ['ตัวอย่าง 20.3 ข', '7.57']
    };
    for (const [id, texts] of Object.entries(answers)) {
      if (id === 'iron-56') await browser.locator('#btn-tab-part-d').click();
      await expect(browser.locator(`[data-worked-example="${id}"]`)).toBeVisible();
      for (const text of texts) await expect(browser.locator(`[data-worked-example="${id}"]`)).toContainText(text);
    }
  });

  test('every formula of PART A–D is typeset by the offline KaTeX without errors', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    for (const part of ['a', 'b', 'c', 'd']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      const math = await browser.evaluate((id: string) => {
        const root = document.getElementById(id)!;
        return {
          katex: root.querySelectorAll('.katex').length,
          errors: root.querySelectorAll('.katex-error').length,
          rawDelimiters: /\\\(|\\\[/.test(root.textContent ?? '')
        };
      }, `learn-tab-part-${part}`);
      expect(math.katex).toBeGreaterThan(5);
      expect(math.errors).toBe(0);
      expect(math.rawDelimiters).toBe(false);
    }
  });

  test('the check questions of PART D open to show the suggested answers', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await browser.locator('#btn-tab-part-d').click();
    const isOpen = () => browser.evaluate(() => document.querySelector<HTMLDetailsElement>('#learn-tab-part-d ol li details')!.open);
    expect(await isOpen()).toBe(false);
    await browser.locator('#learn-tab-part-d ol li details summary').first().click();
    expect(await isOpen()).toBe(true);
    await expect(browser.locator('#learn-tab-part-d ol li details').first()).toContainText('แรงนิวเคลียร์ที่มีขนาดมากกว่าแรงไฟฟ้า');
  });

  test('the lesson opens the simulations: SIM02 from PART B, SIM01 from PART C, INFO01 from PART D', async ({ browser }) => {
    for (const [part, link] of [['b', 'sim02'], ['c', 'sim01'], ['d', 'info01']]) {
      await browser.locator('#btn-header-home').click();
      await browser.locator('[data-nav-card="learn"]').click();
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part} [data-link="${link}"]`)).toContainText(link.toUpperCase());
      await browser.locator(`#learn-tab-part-${part} [data-link="${link}"] button`).click();
      await expect(browser.locator('#sec-simulations')).toBeVisible();
      await expect(browser.locator(`#${link}-canvas`)).toBeAttached();
    }
  });

  test('Practice and Exam open their pages (no "coming soon") and offer a way back home', async ({ browser }) => {
    for (const id of ['practice', 'exam']) {
      await browser.locator('#btn-header-home').click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await browser.locator(`[data-nav-card="${id}"]`).click();
      await expect(browser.locator(`#sec-${id}`)).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toHaveAttribute('data-availability', 'available');
      await expect(browser.locator(`#sec-${id}`)).not.toContainText('เร็ว ๆ นี้');
      await expect(browser.locator(`#sec-${id} canvas`)).toHaveCount(0);
      await browser.locator(`#sec-${id} button[onclick="showSection('home')"]`).first().click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toBeHidden();
    }
  });

  test('mobile: the menu toggles, navigates, and the page does not scroll sideways', async ({ app, browser }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await app.open('/');

    await expect(browser.locator('#btn-mobile-menu')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();
    await browser.locator('#btn-mobile-menu').click();
    await expect(browser.locator('#mobile-menu')).toBeVisible();
    await expect(browser.locator('#btn-mobile-menu')).toHaveAttribute('aria-expanded', 'true');

    await browser.locator('#mobile-menu [data-nav-target="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();

    for (const part of ['a', 'b', 'c', 'd']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
      const overflow = await browser.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });
});
