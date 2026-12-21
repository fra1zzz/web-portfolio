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
    await page.locator('.hero .see-work').click()
    await expect(page).toHaveURL(/#work$/)
    await page.locator('[data-layout=list]').click()
    await expect(page.locator('.projects.list .project')).toHaveCount(4)
    for (const [i, id] of ['sova','forma','tempo','prism'].entries()) {
      await expect(page.locator('.project').nth(i)).toHaveAttribute('href',(path==='/'?'./':'../')+'work/'+id+'/'+(path==='/'?'':'?lang=ru'))
    }
    await page.locator('[data-layout=grid]').click()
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
    await page.locator('.talk').click()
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

test('3D mesh, drag rotation, materials, reset and shape selection', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:900,height:800})
  await page.goto('/')
  const canvas=page.locator('#sculpture')
  await expect(canvas).toHaveAttribute('data-renderer',/webgl|software/)
  // Compare rendered pixels independently of the browser's keyboard focus ring.
  const pixels=()=>canvas.evaluate(el=>el.toDataURL())
  const before=await pixels()
  const b=await canvas.boundingBox()
  await page.mouse.move(b.x+b.width*.4,b.y+b.height*.5)
  await page.mouse.move(b.x+b.width*.6,b.y+b.height*.4,{steps:6})
  await page.waitForTimeout(200)
  expect((await pixels())===before).toBe(true)
  await page.mouse.down()
  await page.mouse.move(b.x+b.width*.7,b.y+b.height*.3,{steps:5})
  await page.mouse.up()
  await expect.poll(async()=> (await pixels())===before).toBe(false)
  await page.waitForTimeout(250)
  const still=await pixels()
  await page.mouse.move(b.x+b.width*.3,b.y+b.height*.7,{steps:7})
  expect((await pixels())===still).toBe(true)
  await canvas.press('Home')
  await expect.poll(async()=> (await pixels())===before).toBe(true)
  await page.locator('[data-tone=rose]').click()
  await expect.poll(async()=> (await pixels())===before).toBe(false)
  await page.locator('[data-model="1"]').click()
  await expect(page.locator('.hud output')).toHaveText('Wave')
  await canvas.press('ArrowDown')
  await page.locator('[data-model="1"]').click()
  await expect(page.locator('.hud output')).toHaveText('Thorn')
})

test('3D works without a worker or WebGL', async ({page})=>{
  await page.addInitScript(()=>{
    window.Worker=undefined
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args) {
      return type==='webgl' ? null : original.call(this,type,...args)
    }
  })
  await page.goto('/ru/')
  const canvas=page.locator('#sculpture')
  await expect(canvas).toHaveAttribute('data-renderer','software')
  const before=await canvas.screenshot()
  await canvas.press('ArrowDown')
  expect((await canvas.screenshot()).equals(before)).toBe(false)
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
    await page.locator('[data-layout=list]').click()
    for (const arrow of await page.locator('.launch-link svg').all()) {
      await expect(arrow).toBeVisible()
    }
  }
})
