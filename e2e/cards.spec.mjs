import {test,expect} from '@playwright/test'
for(const [width,path] of [[591,'/ru/'],[390,'/ru/'],[1440,'/']]) {
  test('Tempo card opens the board at '+width,async ({page})=>{
    await page.setViewportSize({width,height:627})
    for(const target of ['.preview img','.launch-link','h3']) {
      await page.goto(path+'#work')
      const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Tempo',exact:true})})
      await card.locator(target).click()
      await expect(page).toHaveURL(/\/work\/tempo\//)
      await expect(page.locator('#board .card')).toHaveCount(13)
    }
  })
}
