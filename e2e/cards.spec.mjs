import {test,expect} from '@playwright/test'
for(const [width,path] of [[591,'/ru/'],[390,'/ru/'],[1440,'/']]) {
  test('Tempo card opens the board at '+width,async ({page})=>{
    await page.setViewportSize({width,height:627})
    for(const target of ['.project img','.play','h3 a']) {
      await page.goto(path+'#index')
      const card=page.locator('.entry').filter({has:page.getByRole('heading',{name:'Tempo',exact:true})})
      await card.locator(target).click()
      await expect(page).toHaveURL(/\/work\/tempo\//)
      await expect(page.locator('#board .card')).toHaveCount(13)
    }
  })
}
