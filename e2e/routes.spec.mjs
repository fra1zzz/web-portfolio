import {test, expect} from '@playwright/test'
for(const root of ['/','/ru/']){
  test(root+' project reel, case pages and contact draft',async({page})=>{
    const ru=root==='/ru/'
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width:591,height:627})
    await page.goto(root)
    const keys=['vetta','forno','atlas','glyph']
    for(const [i,id] of keys.entries()){
      await page.locator('[data-slide="'+i+'"]').click()
      await expect(page.locator('.scene:visible .play')).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+(ru?'?lang=ru':''))
      await expect(page.locator('.scene:visible h2')).toHaveText(id,{ignoreCase:true})
    }
    await page.locator('[data-step="1"]').click()
    await page.locator('.scene:visible .choices a:last-child').click()
    for(const id of keys){
      expect(new URL(page.url()).pathname).toBe(root+id+'.html')
      await expect(page.locator('.case-head .cta')).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+(ru?'?lang=ru':''))
      const feature={vetta:'configure',forno:'menu',atlas:'explore',glyph:'mockups'}[id]
      await expect(page.locator('.phone')).toHaveAttribute('href',(ru?'../':'./')+'work/'+id+'/'+feature+'.html'+(ru?'?lang=ru':''))
      await page.locator('.next').click()
    }
    await page.locator('.story .under').click()
    await expect(page.locator('[data-brief="0"]')).toHaveAttribute('aria-pressed','true')
    const shop=page.locator('[data-brief="1"]')
    await shop.click()
    await page.locator('#goal').fill('Auto & ателье + 3D')
    await page.locator('#timing').fill('March')
    await page.locator('#budget').fill('$1500')
    const draft=await page.locator('#draft').textContent()
    for(const part of [await shop.textContent(),'Auto & ателье + 3D','March','$1500'])expect(draft).toContain(part)
    const link=new URL(await page.locator('#send').getAttribute('href'))
    expect(link.origin+link.pathname).toBe('https://t.me/fra1zsesign')
    expect(link.searchParams.get('text')).toBe(draft)
    expect(new URL(await page.locator('#mail').getAttribute('href')).searchParams.get('body')).toBe(draft)
  })
}
