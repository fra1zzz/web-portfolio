import {test,expect} from '@playwright/test'
for(const [width,path] of [[591,'/ru/'],[390,'/ru/'],[1440,'/']]) {
  test('Every thumbnail and case opens its own demo at '+width, async ({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width,height:627})
    for(const key of ['vetta','forno','atlas','glyph']){
      await page.goto(path+'#index')
      const card=page.locator('.entry').filter({has:page.getByRole('heading',{name:key.toUpperCase(),exact:true})})
      for(const target of ['.project','.play','h3 a']){
        const href=await card.locator(target).getAttribute('href')
        expect(href).toBe((path==='/'?'./':'../')+'work/'+key+'/'+(path==='/'?'':'?lang=ru'))
      }
      await card.locator('.project img').click()
      expect(new URL(page.url()).pathname).toBe('/work/'+key+'/')
      await expect(page.locator('html')).toHaveAttribute('lang',path==='/'?'en':'ru')
      await page.goto(path+key+'.html')
      const links=await page.locator('.route-links a').evaluateAll(nodes=>nodes.map(el=>el.href))
      expect(links.length).toBe({vetta:4,forno:5,atlas:3,glyph:3}[key])
      for(const url of links){
        expect(new URL(url).pathname).toContain('/work/'+key+'/')
        expect((await page.request.get(url)).status()).toBe(200)
      }
    }
  })
}
