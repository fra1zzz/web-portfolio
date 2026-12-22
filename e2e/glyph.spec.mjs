import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const width of [320, 591, 1440]) {
  test('GLYPH · studio, print and library · ' + width, async ({ page }) => {
    await page.setViewportSize({width, height: 840});
    await page.goto('/work/glyph/?lang=ru');
    const checkWidth = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    };
    await checkWidth();
    await page.getByLabel('Название').fill('Лён & ёлка');
    await page.getByRole('button', {name:'Лист'}).click();
    await page.locator('#count').press('Home');
    await expect(page.locator('#art path')).toHaveCount(4);
    await page.locator('[data-color="2"]').click();
    await page.locator('#save').click();
    await expect(page.getByRole('status').last()).toContainText('Сохранено');
    await page.locator('.proof>a').click();
    await page.getByRole('link', {name:'Плакаты'}).click();
    await expect(page.locator('.sheet.two')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('Лён & ёлка');
    await checkWidth();
    await page.getByRole('link', {name:'Библиотека'}).click();
    await expect(page.locator('sup')).toHaveText('1');
    await checkWidth();
    await page.locator('article .open').first().click();
    await page.getByRole('link',{name:'EN',exact:true}).click();
    await expect(page.getByLabel('Brand name')).toHaveValue('Лён & ёлка');
    await expect(page.locator('#art path')).toHaveCount(4);
    await expect(page.locator('[data-color="2"]')).toHaveAttribute('aria-pressed','true');
  });
}

test('GLYPH · download transparent logo and standalone mark', async ({page}) => {
  await page.goto('/work/glyph/');
  await page.locator('#transparent').check();
  for (const format of ['svg','png']) {
    if(format==='png') await page.locator('#symbol').click();
    const [download] = await Promise.all([page.waitForEvent('download'),page.locator('#'+format).click()]);
    const bytes = await readFile(await download.path());
    if (format==='svg') {
      expect(bytes.toString()).toContain('Orra');
      expect(bytes.toString()).not.toContain('<rect');
    } else {
      expect(bytes.readUInt32BE(16)).toBe(600);
      expect(bytes.readUInt32BE(20)).toBe(600);
    }
  }
});
