import { chromium } from '@playwright/test';
const browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
const page = await browser.newPage({viewport:{width:1440,height:1150}});
const errors=[]; page.on('pageerror',e=>errors.push(e.message));
await page.route('**/api/**',r=>r.fulfill({json:{}}));
await page.goto('http://127.0.0.1:4319/#Concepts');
for(const mobile of [false,true]) {
 await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:1150});
 for(const name of ['Aurora','Sunday','Forma','Tide']) {
  await page.getByRole('group',{name:'Design direction'}).getByRole('button').filter({hasText:name}).click();
  for(const section of ['Wellness','Money','Jobs','Journal']) {
   await page.getByRole('navigation',{name:'Concept page'}).getByRole('button',{name:section,exact:true}).click();
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) throw new Error('Overflow '+mobile+' '+name+' '+section);
   if(await page.locator('.nc-preview').evaluate(e=>e.scrollWidth>e.clientWidth+1)) throw new Error('Preview overflow '+name+' '+section);
  }
  await page.getByRole('navigation',{name:'Concept page'}).getByRole('button',{name:'Wellness',exact:true}).click();
  await page.screenshot({path:`output/concepts/${name.toLowerCase()}${mobile?'-mobile':''}.png`,fullPage:true});
  await page.getByRole('button',{name:'Explore your day',exact:true}).click();
  await page.getByRole('region',{name:'Concept detail'}).waitFor();
  await page.getByRole('button',{name:'Back to overview'}).click();
 }
}
await page.getByRole('button',{name:'Save as my favourite'}).click();
await page.reload();
if(await page.evaluate(()=>localStorage.getItem('homer-concept-favourite'))!=='Tide') throw new Error('Favourite did not persist');
if(errors.length) throw new Error(errors.join('\n'));
console.log('Passed: 32 desktop/mobile design-page combinations, detail interactions, persistence, no overflow or runtime errors.');
} finally { await browser.close(); }
