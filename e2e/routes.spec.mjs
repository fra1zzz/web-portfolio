import {test, expect} from '@playwright/test'
for(const root of ['/','/ru/']){
  test(root+' monitor, case pages and contact draft',async({page})=>{
    const ru=root==='/ru/'
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width:591,height:627})
    await page.goto(root)
    const power=page.locator('.power')
    await power.click()
    await expect(power).toHaveAttribute('aria-pressed','false')
    await power.click()
    await expect(power).toHaveAttribute('aria-pressed','true')
    const keys=['sova','forma','tempo','prism']
    for(const id of keys){
      await page.locator('[data-channel="1"]').click()
      const screen=page.locator('.broadcast:visible')
      await expect(screen).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+(ru?'?lang=ru':''))
      await expect(page.locator('#tuner')).toContainText(id.toUpperCase(),{ignoreCase:true})
    }
    await page.locator('[data-channel="1"]').click()
    await expect(page.locator('#sculpture')).toBeVisible()
    await page.locator('.info a').first().click()
    for(const id of keys){
      expect(new URL(page.url()).pathname).toBe(root+id+'.html')
      await expect(page.locator('.case-head .cta')).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+(ru?'?lang=ru':''))
      const feature={sova:'cabin',forma:'product',tempo:'calendar',prism:'gallery'}[id]
      await expect(page.locator('.phone')).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+feature+'.html'+(ru?'?lang=ru':''))
      await page.locator('.next').click()
    }
    await page.locator('.story .under').click()
    await expect(page.locator('[data-brief="0"]')).toHaveAttribute('aria-pressed','true')
    const shop=page.locator('[data-brief="1"]')
    await shop.click()
    await page.locator('#goal').fill('Headphones & звук + 3D')
    await page.locator('#timing').fill('March')
    await page.locator('#budget').fill('$1500')
    const draft=await page.locator('#draft').textContent()
    for(const part of [await shop.textContent(),'Headphones & звук + 3D','March','$1500'])expect(draft).toContain(part)
    const link=new URL(await page.locator('#send').getAttribute('href'))
    expect(link.origin+link.pathname).toBe('https://t.me/fra1zsesign')
    expect(link.searchParams.get('text')).toBe(draft)
    expect(new URL(await page.locator('#mail').getAttribute('href')).searchParams.get('body')).toBe(draft)
  })
}
test('Prism preset survives opening the editor and changing languages',async({page})=>{
  await page.goto('/work/prism/?lang=ru')
  await page.locator('#gallery').click()
  await expect(page.locator('#presets a')).toHaveCount(6)
  await page.locator('#presets a').nth(4).click()
  await expect(page.locator('#bend')).toHaveValue('81')
  await page.locator('#language').click()
  await expect(page.locator('html')).toHaveAttribute('lang','en')
  await expect(page.locator('#bend')).toHaveValue('81')
  await expect(page.locator('#effects button').nth(1)).toHaveAttribute('aria-pressed','true')
})
