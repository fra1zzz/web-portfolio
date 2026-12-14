import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const [path, lang, width] of [['/#lab', 'en', 1280], ['/ru/#lab', 'ru', 360]]) {
  test(`Poster Lab · ${lang} · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(path);
    const lab = page.locator('#poster-lab');
    const canvas = lab.getByRole('img');
    const input = lab.getByRole('textbox', { name: lang === 'ru' ? 'Название бренда' : 'Brand name' });
    const download = lab.getByRole('button', { name: /PNG/ });
    await expect(download).toBeEnabled();
    await expect(input).toHaveValue('FRA1Z');
    await expect(canvas).toHaveAccessibleName(/FRA1Z/);

    // Sample a scaled copy to verify the artwork changes, not just its label.
    const preview = () => canvas.evaluate(source => {
      const sample = document.createElement('canvas');
      sample.width = 40;
      sample.height = 50;
      sample.getContext('2d').drawImage(source, 0, 0, 40, 50);
      return sample.toDataURL();
    });
    const renders = new Set([await preview()]);
    await input.fill('МОЯ СТУДИЯ');
    await expect(canvas).toHaveAccessibleName(/МОЯ СТУДИЯ/);
    renders.add(await preview());
    const styles = lab.getByRole('group', { name: lang === 'ru' ? 'Стиль' : 'Style' });
    const colors = lab.getByRole('group', { name: lang === 'ru' ? 'Палитра' : 'Palette' });
    await styles.getByRole('radio').first().focus();
    for (const style of [1, 2]) {
      await page.keyboard.press('ArrowRight');
      await expect(styles.getByRole('radio').nth(style)).toBeChecked();
      renders.add(await preview());
    }
    await colors.getByRole('radio').nth(2).check();
    renders.add(await preview());
    expect(renders.size).toBe(5);
    expect(await lab.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);

    const saved = page.waitForEvent('download');
    await download.click();
    const file = await saved;
    expect(file.suggestedFilename()).toMatch(/\.png$/);
    const bytes = await readFile(await file.path());
    expect(bytes.toString('hex', 0, 8)).toBe('89504e470d0a1a0a');
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1080, 1350]);
  });
}

test('Poster Lab remains usable if the sculpture cannot load', async ({ page }) => {
  await page.route('**/assets/chrome.webp', route => route.abort());
  await page.goto('/#lab');
  const lab = page.locator('#poster-lab');
  await expect(lab.getByRole('radio', { name: 'Chrome' })).toBeDisabled();
  await expect(lab.getByRole('radio', { name: 'Orbit' })).toBeChecked();
  await expect(lab.getByRole('status')).toContainText('Chrome failed to load');
  await expect(lab.getByRole('button')).toBeEnabled();
  await lab.getByRole('textbox').fill('');
  await expect(lab.getByRole('img')).toHaveAccessibleName(/FRA1Z/);
});
