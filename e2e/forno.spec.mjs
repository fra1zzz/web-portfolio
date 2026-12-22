import { test, expect } from '@playwright/test'

const base = '/work/forno/'
async function checkPage(page) {
  await expect(page.locator('h1')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await expect.poll(() => page.evaluate(() => Array.from(document.images).every(i => i.complete && i.naturalWidth))).toBe(true)
}

for (const width of [320, 591, 1440]) {
  test('FORNO / pickup / ' + width, async ({ page }) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setViewportSize({ width, height: 900 })
    await page.clock.install()
    await page.goto(base)
    await checkPage(page)
    await page.getByRole('button', { name: 'Next pizza' }).click()
    await expect(page.locator('.switcher a')).toContainText('Margherita')
    await page.locator('.intro .btn').click()
    await checkPage(page)
    await page.locator('[data-add="0"]').click()
    await expect(page.locator('#count')).toHaveText('1')
    await page.locator('article .edit').nth(1).click()
    await checkPage(page)
    await page.getByText('36 cm +€4').click()
    await page.getByText('Black olives +€1').click()
    await page.locator('#lang').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
    await expect(page.locator('#submit')).toContainText('€16')
    await expect(page.locator('.preview .extra')).toHaveCount(9)
    await page.locator('#submit').click()
    await checkPage(page)
    await expect(page.locator('.total strong')).toHaveText('€30')
    await page.getByRole('button', { name: 'Добавить одну Маргарита' }).click()
    await page.getByRole('button', { name: 'Убрать одну Пепперони' }).click()
    await expect(page.locator('.total strong')).toHaveText('€32')
    await page.getByText('40 мин').click()
    await page.reload()
    await expect(page.locator('#count')).toHaveText('2')
    await expect(page.locator('[name=wait]:checked')).toHaveValue('40')
    await page.locator('#submit').click()
    await checkPage(page)
    await expect(page.locator('#eta')).toHaveText('40 мин')
    await expect(page.locator('#count')).toHaveText('0')
    await expect(page.locator('footer a').first()).toHaveAttribute('href','../../ru/#index')
    await page.locator('#lang').click()
    await expect(page.locator('.total strong')).toHaveText('€32')
    await expect(page.locator('li[aria-current=step]')).toHaveText('Accepted')
    await page.clock.fastForward(41 * 60000)
    await expect(page.locator('#eta')).toHaveText('Ready!')
    expect(errors).toEqual([])
  })
}

test('FORNO / empty states and language fallback', async ({page}) => {
  await page.goto(base + 'cart.html?lang=ru')
  await expect(page.locator('h1')).toHaveText('Корзина пуста')
  await page.goto(base + 'status.html')
  await expect(page.locator('h1')).toHaveText('No order yet')
  await page.goto(base + 'build.html?base=bad&cm=70&extra=999')
  await expect(page.locator('#submit')).toContainText('€14')
})
