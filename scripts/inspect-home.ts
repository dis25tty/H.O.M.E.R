import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:4317");
  await page.waitForSelector(".living-orb");
  await page
    .getByRole("button", { name: "What’s my update today?", exact: true })
    .click();
  await page.waitForSelector(".ambient-response", { timeout: 120000 });
  console.log(
    await page.evaluate(() => ({
      viewport: innerWidth,
      scroll: document.documentElement.scrollWidth,
      elements: [
        ".main-shell",
        "main",
        ".ambient-home",
        ".ambient-input",
        ".ambient-suggestions",
        ".ambient-voice",
        ".daily-detail",
      ].map((s) => {
        const e = document.querySelector(s)!;
        return {
          selector: s,
          width: e.getBoundingClientRect().width,
          scroll: e.scrollWidth,
          min: getComputedStyle(e).minWidth,
        };
      }),
    })),
  );
  await page.screenshot({
    path: "/tmp/homer-real-home-mobile.png",
    fullPage: true,
  });
} finally {
  await browser.close();
}
