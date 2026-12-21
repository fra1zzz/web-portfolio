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
    for (const [i, id] of ['sova','forma','tempo','atelier'].entries()) {
      await expect(page.locator('.project').nth(i)).toHaveAttribute('href',(path==='/'?'./':'../')+'work/'+id+'/'+(path==='/'?'':'?lang=ru'))
    }
    await page.locator('[data-layout=grid]').click()
    await page.locator('.offers summary').first().click()
    await expect(page.locator('.offers details[open] p')).toBeVisible()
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
    await page.locator('#film-toggle').click()
    await expect.poll(()=>page.locator('video').evaluate(video=>video.currentTime)).toBeGreaterThan(0)
    await page.locator('#film-toggle').click()
    await expect(page.locator('video')).toHaveJSProperty('paused',true)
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

test('3D mesh, drag rotation, materials, reset and shape selection', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:900,height:800})
  await page.goto('/')
  const canvas=page.locator('#sculpture')
  await expect(canvas).toHaveAttribute('data-renderer',/webgl|software/)
  const before=await canvas.screenshot()
  const b=await canvas.boundingBox()
  await page.mouse.move(b.x+b.width*.4,b.y+b.height*.5)
  await page.mouse.down()
  await page.mouse.move(b.x+b.width*.7,b.y+b.height*.3,{steps:5})
  await page.mouse.up()
  await expect.poll(async()=> (await canvas.screenshot()).equals(before)).toBe(false)
  await page.locator('[data-reset]').click()
  await expect.poll(async()=> (await canvas.screenshot()).equals(before)).toBe(true)
  await page.locator('[data-tone=rose]').click()
  await expect.poll(async()=> (await canvas.screenshot()).equals(before)).toBe(false)
  await page.locator('[data-model="1"]').click()
  await expect(page.locator('.model-select output')).toHaveText('Orbit')
  await canvas.press('ArrowDown')
  await page.locator('[data-model="1"]').click()
  await expect(page.locator('.model-select output')).toHaveText('Wave')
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

test('background film pauses out of view, respects manual pause', async ({page})=>{
  await page.goto('/ru/#archive')
  const film=page.locator('.film video')
  await expect(film).toHaveJSProperty('paused',false)
  await expect(film).toHaveJSProperty('muted',true)
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await expect(film).toHaveJSProperty('paused',true)
  await film.scrollIntoViewIfNeeded()
  await expect(film).toHaveJSProperty('paused',false)
  await page.locator('#film-toggle').click()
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
