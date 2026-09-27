import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
const page = await browser.newPage({viewport:{width:1600,height:1100}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/api/**',r=>r.fulfill({json:{}}));
await page.goto('http://127.0.0.1:4319/#Templates');
const names=['Observatory','Scrapbook','Monograph','Electric','Sanctuary'];
const pages=['Wellness','Progress','Meals','Recipes','Groceries','Pantry','Timetable','Food preferences','Chat','Money','Jobs','Applications','Learning','Journal','Memory & profile','Settings'];
const selectPage=async name=>page.getByRole('navigation',{name:'Explore pages'}).getByRole('button',{name:new RegExp(name.replace('&','&')+'$')}).click();
for(const mobile of [false,true]){
 await page.setViewportSize(mobile?{width:390,height:844}:{width:1600,height:1100});
 for(const [index,name] of names.entries()){
  await page.getByRole('group',{name:'Design worlds'}).getByRole('button').filter({hasText:name}).click();
  for(const p of pages){
   await selectPage(p);
   await expect(page.getByRole('region',{name:`${name} ${p} preview`})).toBeVisible();
   await page.locator('.ex-world img').evaluateAll(async images => { await Promise.all(images.map(async img => { img.loading='eager'; await img.decode(); if(!img.naturalWidth)throw new Error('Image failed '+img.src); })); });
   const overflow=await page.evaluate(()=>({body:document.documentElement.scrollWidth>innerWidth+1,preview:[...document.querySelectorAll('.ex-world, .ex-primary')].some(e=>e.scrollWidth>e.clientWidth+2)}));
   if(overflow.body||overflow.preview) throw new Error(`Overflow ${mobile?'mobile':'desktop'} ${name} ${p} ${JSON.stringify(overflow)}`);
  }
  await selectPage(['Wellness','Meals','Journal','Money','Learning'][index]);
  await page.locator('.ex-world').screenshot({path:`output/explorations/${name.toLowerCase()}${mobile?'-mobile':''}.png`});
  await page.locator('.ex-page-heading button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
 }
}
await selectPage('Groceries');
await page.locator('.ex-shopping input').first().check();
await expect(page.getByText('1 of 5 sample items picked up')).toBeVisible();
await selectPage('Recipes');
await page.getByPlaceholder('Find a recipe or ingredient').fill('rice');
await expect(page.locator('.ex-recipes article')).toHaveCount(1);
await selectPage('Chat');
await page.getByRole('button',{name:'Plan a focus session'}).click();
await page.getByRole('button',{name:'Preview send message'}).click();
await expect(page.getByText('Preview message · no AI request sent')).toBeVisible();
await selectPage('Food preferences');
await page.getByRole('button',{name:'Vegetarian',exact:true}).click();
await expect(page.getByRole('button',{name:'Vegetarian',exact:true})).toHaveAttribute('aria-pressed','true');
await page.getByRole('button',{name:'Choose for this page'}).click();
await page.reload();
await selectPage('Food preferences');
await page.getByRole('group',{name:'Design worlds'}).getByRole('button').filter({hasText:'Sanctuary'}).click();
await expect(page.getByRole('button',{name:'Selected for this page'})).toBeVisible();
await page.setViewportSize({width:1600,height:1100});
await page.getByRole('button',{name:'Compare two'}).click();
await expect(page.locator('.ex-world')).toHaveCount(2);
for(const p of pages){await selectPage(p);if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw new Error('Compare overflow '+p);}
await selectPage('Recipes');
await page.screenshot({path:'output/explorations/compare.png',fullPage:true});
await page.getByRole('button',{name:'Single view'}).click();
await page.getByRole('group',{name:'Design worlds'}).getByRole('button').filter({hasText:'Scrapbook'}).click();
await selectPage('Wellness');
await page.screenshot({path:'output/explorations/collection.png',fullPage:true});
if(errors.length) throw new Error(errors.join('\n'));
console.log('Passed: 160 desktop/mobile photo designs with decoded images, 16 comparison pages, sample interactions, modal keyboard close, and per-page choice persistence. No overflow or runtime errors.');
} finally {await browser.close();}
