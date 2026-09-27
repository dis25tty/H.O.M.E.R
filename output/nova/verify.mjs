import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/**', route => route.fulfill({ json: {} }));
  await page.goto('http://127.0.0.1:4322/#Templates');
  await page.locator('.nv-space').waitFor();
  await page.locator('.nova-app').screenshot({ path: 'output/nova/wellness-desktop.png' });

  const sections = ['Wellness','Progress','Meals','Recipes','Groceries','Pantry','Timetable','Food preferences','Chat','Money','Jobs','Applications','Learning','Journal','Memory','Settings'];
  for (const viewport of [{ width: 1600, height: 1100 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    for (const section of sections) {
      if (viewport.width < 500) await page.getByRole('button', { name: 'Open navigation' }).click();
      await page.getByRole('navigation', { name: 'NOVA pages' }).getByRole('button', { name: section, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(() => ({
        body: document.documentElement.scrollWidth > innerWidth + 1,
        content: [...document.querySelectorAll('.nv-page-content > *')].some(el => el.scrollWidth > el.clientWidth + 3),
      }));
      if (overflow.body || overflow.content) throw new Error(`Overflow ${viewport.width} ${section}: ${JSON.stringify(overflow)}`);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'NOVA pages' }).getByRole('button', { name: 'Wellness', exact: true }).click();
  await page.locator('.nv-sidebar').evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(300);
  await page.locator('.nova-app').screenshot({ path: 'output/nova/wellness-mobile.png' });
  await page.locator('.nv-orbit-label').filter({ hasText: 'Movement' }).click();
  await expect(page.getByText('Keep the momentum')).toBeVisible();
  await page.getByRole('button', { name: 'Add 250 ml water to preview' }).click();
  await expect(page.getByText('2.0')).toBeVisible();

  await page.locator('.nv-search-trigger').click();
  await page.getByRole('textbox', { name: 'Find a page' }).fill('journal');
  await page.getByRole('dialog').getByRole('button', { name: 'Journal', exact: true }).click();
  await page.getByLabel('Journal title').fill('A quiet evening');
  await page.getByLabel('Journal thoughts').fill('The stars felt especially close tonight.');
  await page.getByRole('button', { name: 'Keep this moment' }).click();
  await expect(page.getByRole('status')).toContainText('preview session');

  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'NOVA pages' }).getByRole('button', { name: 'Recipes', exact: true }).click();
  await page.getByRole('button', { name: /Masala dosa/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Save this recipe' }).click();

  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'NOVA pages' }).getByRole('button', { name: 'Learning', exact: true }).click();
  await page.getByRole('button', { name: 'Begin focus' }).click();
  await expect(page.getByRole('button', { name: 'Pause session' })).toBeVisible();

  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.getByRole('navigation', { name: 'NOVA pages' }).getByRole('button', { name: 'Money', exact: true }).click();
  await page.screenshot({ path: 'output/nova/money-desktop.png', fullPage: true });
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Passed: all 16 NOVA pages at desktop and mobile, no overflow; search, journal, recipes, wellness controls, and focus timer are interactive.');
} finally {
  await browser.close();
}
