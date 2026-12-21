import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'

for(const width of [390,1440]){
  test('Prism works, switches effects and exports offline at '+width,async ({page,context})=>{
    const ru=width===390
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width,height:844})
    await page.goto('/work/prism/'+(ru?'?lang=ru':''))
    await expect(page.locator('html')).toHaveAttribute('lang',ru?'ru':'en')
    const canvas=page.locator('canvas')
    const before=await canvas.screenshot()
    await page.locator('#effects button').nth(1).click()
    expect((await canvas.screenshot()).equals(before)).toBe(false)
    await page.locator('#palettes button').nth(2).click()
    await expect(page.locator('#colors input').first()).toHaveValue('#001d20')
    await page.locator('#bend').press('Home')
    await expect(page.locator('output').first()).toHaveText('0%')
    await page.locator('#shuffle').click()
    await page.locator('#pause').click()
    await expect(page.locator('#pause')).toContainText(ru?'Пауза':'Pause')
    await page.locator('#expand').click()
    await expect(page.locator('#stage')).toHaveClass('big')
    await page.keyboard.press('Escape')
    await expect(page.locator('#stage')).not.toHaveClass('big')
    const title='A & B <script>hello</script>'
    await page.locator('#title').fill(title)
    await expect(page.locator('#headline')).toHaveText(title)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    const download=async ext=>{
      const pending=page.waitForEvent('download')
      await page.locator('#'+ext).click()
      const file=await pending
      expect(file.suggestedFilename()).toBe('prism.'+ext)
      return readFile(await file.path())
    }
    const html=(await download('html')).toString()
    const offline=await context.newPage()
    offline.on('pageerror',err=>errors.push(err.message))
    await offline.route(/^https?:/,route=>route.abort())
    await offline.setContent(html)
    await expect(offline.locator('#headline')).toHaveText(title)
    await expect(offline.locator('canvas')).not.toHaveAttribute('width','300')
    await offline.close()
    if(!ru) {
      const png=await download('png')
      expect(png.readUInt32BE(16)).toBe(3840)
      expect(png.readUInt32BE(20)).toBe(2160)
    }
    await page.locator('#back').click()
    await expect(page).toHaveURL(/#work$/)
    expect(errors).toEqual([])
  })
}
