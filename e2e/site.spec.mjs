import { test, expect } from '@playwright/test'

for (const path of ['/', '/ru/']) {
  test(path + ' navigation, live links, services and archive', async ({page}) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const blocked = []
    page.on('requestfailed', req => {if (!['media','image'].includes(req.resourceType())) blocked.push(req.url())})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto(path)
    await page.locator('[data-tone=blue]').click()
    await expect(page.locator('.showpiece')).toHaveAttribute('data-finish','blue')
    await page.locator('.hero .blue').click()
    await expect(page).toHaveURL(/#work$/)
    await page.locator('[data-layout=list]').click()
    await expect(page.locator('.projects.list .project')).toHaveCount(4)
    for (const [i, id] of ['store','dashboard','bistro','launch'].entries()) {
      await expect(page.locator('.project').nth(i)).toHaveAttribute('href','https://fra1zzz.github.io/work/'+id+'/')
    }
    await page.locator('[data-layout=grid]').click()
    await page.locator('summary').first().click()
    await expect(page.locator('details[open] p')).toBeVisible()
    for (const link of await page.locator('.pack').all()) {
      await link.click()
      await expect(page.locator('dialog')).toBeVisible()
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('#counter')).toHaveText(/^2 \//)
      await expect.poll(()=>page.locator('.sheet img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(500)
      await page.locator('#zoom').click()
      await expect(page.locator('.sheet')).toHaveClass(/zoomed/)
      await page.keyboard.press('Escape')
      await expect(link).toBeFocused()
    }
    await page.locator('video').evaluate(video=>video.play())
    await expect.poll(()=>page.locator('video').evaluate(video=>video.currentTime)).toBeGreaterThan(0)
    await page.locator('video').evaluate(video=>video.pause())
    await page.locator('.top-tools .dark').click()
    await expect(page.locator('footer .email')).toBeInViewport()
    await page.locator('.langs a:not([aria-current])').click()
    await expect(page.locator('html')).toHaveAttribute('lang',path==='/'?'ru':'en')
    await expect(page).toHaveURL(/#contact$/)
    expect(errors).toEqual([])
    expect(blocked).toEqual([])
  })
}

test('reader keeps keyboard navigation on the first and last sheet', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#archive')
  await page.locator('.pack').last().click()
  await page.locator('#next').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#counter')).toHaveText('2 / 2')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#counter')).toHaveText('1 / 2')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#counter')).toHaveText('2 / 2')
})

test('mobile loads only the light sculpture until the editor is near', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  const chrome = []
  page.on('request',req=>{ if (req.url().includes('assets/chrome')) chrome.push(req.url().split('/').pop()) })
  await page.goto('/',{waitUntil:'networkidle'})
  expect(chrome).toEqual(['chrome-660.webp'])
  await page.locator('#poster-lab').scrollIntoViewIfNeeded()
  await expect(page.locator('#poster-lab button')).toBeEnabled()
  expect(chrome).toContain('chrome.webp')
})

test('phone menu, locale and horizontal overflow', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const path of ['/', '/ru/']) {
    await page.goto(path)
    await page.evaluate(()=>document.fonts.ready)
    for (const width of [320,375,390,701,768,910,911,1024,1440]) {
      await page.setViewportSize({width,height:800})
      expect(await page.evaluate(()=>document.documentElement.scrollWidth),path+' @'+width).toBe(width)
    }
    await page.setViewportSize({width:360,height:800})
    await page.locator('.menu').click()
    const menuBox = await page.locator('#nav').boundingBox()
    expect(menuBox.x).toBe(0)
    expect(menuBox.width).toBe(360)
    await page.locator('#nav a[href="#archive"]').click()
    await expect(page.locator('#nav')).toBeHidden()
    await expect(page.locator('#archive-title')).toBeInViewport()
    await page.locator('[data-layout=list]').click()
    for (const arrow of await page.locator('.launch-link svg').all()) {
      await expect(arrow).toBeVisible()
    }
  }
})
