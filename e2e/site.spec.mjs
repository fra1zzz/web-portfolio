import { test, expect } from '@playwright/test'

for (const path of ['/', '/ru/']) {
  test(path + ' navigation, live links, services and archive', async ({page}) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const blocked = []
    page.on('requestfailed', req => {if (!['media','image'].includes(req.resourceType())) blocked.push(req.url())})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto(path)
    await page.locator('.reel-top a').click()
    await expect(page).toHaveURL(/#index$/)
    for (const [i, id] of ['vetta','forno','atlas','glyph'].entries()) {
      await expect(page.locator('.project').nth(i)).toHaveAttribute('href',(path==='/'?'./':'../')+'work/'+id+'/'+(path==='/'?'':'?lang=ru'))
    }
    await expect(page.locator('.offers p')).toHaveCount(3)
    for (const item of await page.locator('.offers p').all()) await expect(item).toBeVisible()
    await expect(page.locator('#film-toggle,[data-reset]')).toHaveCount(0)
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
    await page.locator('#archive').scrollIntoViewIfNeeded()
    await expect(page.locator('video')).toHaveJSProperty('controls',false)
    await expect(page.locator('video')).toHaveJSProperty('paused',true)
    await page.locator('#nav a[href="#contact"]').click()
    await expect(page.locator('footer .email')).toBeInViewport()
    const chat=page.locator('.contact-actions .chat')
    await expect(chat).toHaveAttribute('href','https://t.me/fra1zsesign')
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

test('Showcase only changes projects on request',async({page})=>{
  await page.goto('/ru/')
  const title=page.locator('.scene:visible h2')
  await page.mouse.move(930,320,{steps:10})
  await expect(title).toHaveText('VETTA')
  await page.keyboard.press('ArrowLeft')
  await expect(title).toHaveText('GLYPH')
  await page.keyboard.press('ArrowRight')
  await expect(title).toHaveText('VETTA')
  await page.locator('[data-step="1"]').click()
  await expect(title).toHaveText('FORNO')
})

test('background film pauses out of view, respects reduced motion', async ({page})=>{
  await page.goto('/ru/#archive')
  const film=page.locator('.film video')
  await expect(film).toHaveJSProperty('paused',false)
  await expect(film).toHaveJSProperty('muted',true)
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await expect(film).toHaveJSProperty('paused',true)
  await film.scrollIntoViewIfNeeded()
  await expect(film).toHaveJSProperty('paused',false)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(film).toHaveJSProperty('paused',true)
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await film.scrollIntoViewIfNeeded()
  await expect(film).toHaveJSProperty('paused',true)
})

test('phone menu, locale and horizontal overflow', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const path of ['/', '/ru/']) {
    await page.goto(path)
    await page.evaluate(()=>document.fonts.ready)
    for (const width of [320,375,390,591,701,768,910,911,1024,1440]) {
      await page.setViewportSize({width,height:800})
      expect(await page.evaluate(()=>document.documentElement.scrollWidth),path+' @'+width).toBe(width)
    }
    await page.setViewportSize({width:360,height:800})
    await page.locator('.menu').click()
    const menuBox = await page.locator('#nav').boundingBox()
    expect(menuBox.width).toBeGreaterThanOrEqual(320)
    expect(menuBox.x * 2 + menuBox.width).toBeCloseTo(360,0)
    await page.locator('#nav a[href="#archive"]').click()
    await expect(page.locator('#nav')).toBeHidden()
    await expect(page.locator('#archive-title')).toBeInViewport()
  }
})
