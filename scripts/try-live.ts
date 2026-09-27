// Explicit user-requested smoke check against the running personal app.
// Runs a real saved-job query and prepares one draft; never confirms facts or approves/submits.
import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
  });
  await page.goto("http://127.0.0.1:4317");
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Opportunity radar" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Prepare packet", exact: true })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("button", { name: "Save exact packet", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "/tmp/astra-live-packet.png", fullPage: true });
  // Reload closes the draft editor without changing or approving its content.
  await page.goto("http://127.0.0.1:4317/#Chat");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Message HOMER" }),
  ).toBeVisible();
  if (!(await page.locator(".chat-job-card").count())) {
    await page
      .getByRole("textbox", { name: "Message HOMER" })
      .fill("Find jobs matching my profile");
    await page.getByRole("button", { name: "Send message" }).click();
  }
  await expect(page.locator(".chat-job-card").last()).toBeVisible();
  const state = await (
    await page.request.get("http://127.0.0.1:4317/api/state")
  ).json();
  await page.screenshot({ path: "/tmp/astra-live-chat.png", fullPage: true });
  console.log(
    JSON.stringify({
      liveBrowser: "passed",
      backendRoles: state.job.filter((j: any) => j.fit.roleRelevant).length,
      jobCardsRendered: await page.locator(".chat-job-card").count(),
      packetState: state.packet[0]?.state,
      resumeFactsNeedReview: state.careerEvidence.needsConfirmation,
      localAiBriefs: state.job.filter((j: any) => j.aiBrief).length,
    }),
  );
} finally {
  await browser.close();
}
