import {test, expect} from '@playwright/test';

for (const width of [320,591,1440]) {
  test('Atlas — planet navigation and scale at '+width, async ({page})=>{
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.setViewportSize({width,height:840});
    async function fits(){
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.goto('/work/atlas/');
    await expect(page.locator('h1')).toHaveText('Saturn');
    await expect(page.locator('.scene .rings')).toBeVisible();
    await fits();
    await page.getByRole('button',{name:'Next planet'}).click();
    await expect(page.locator('h1')).toHaveText('Uranus');
    await page.keyboard.press('ArrowLeft');
    await page.getByText('RU',{exact:true}).click();
    await expect(page.locator('h1')).toHaveText('Сатурн');
    await page.getByText('О планете').click();
    await expect(page.locator('h2')).toHaveText('Сатурн');
    await fits();
    await page.getByRole('button',{name:/Юпитер/}).click();
    await expect(page.locator('h2')).toHaveText('Юпитер');
    await page.getByText('Сравнить размеры').click();
    const selects=page.getByRole('combobox');
    await expect(selects.first()).toHaveValue('4');
    await expect(page.locator('output')).toContainText('10,97');
    await selects.last().selectOption('0');
    await expect(page.locator('output')).toContainText('Меркурий');
    await page.getByText('EN',{exact:true}).click();
    await expect(page.locator('output')).toContainText('Jupiter / Mercury');
    const bodies=await page.locator('.stage canvas').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width));
    expect(bodies[1]/bodies[0]).toBeCloseTo(4879/139820,3);
    await fits();
    await expect(page.getByRole('link',{name:/Portfolio/})).toHaveAttribute('href','../../#index');
    expect(errors).toEqual([]);
  });
}
