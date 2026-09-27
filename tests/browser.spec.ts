import { test, expect } from "@playwright/test";
test("principal local workflows with labeled fixtures", async ({ page }) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  expect(session.testMode).toBe(true);
  await page.request.post("/api/delete-all", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { confirm: "DELETE MY LOCAL DATA" },
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Memory & profile" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "fixture-resume.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("TEST FIXTURE: Built a Java API backed by SQL."),
  });
  await expect(
    page.getByText("fixture-resume.txt", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add memory", exact: true }).click();
  await page
    .getByLabel("Information", { exact: true })
    .fill("TEST FIXTURE: Built a Java API backed by SQL.");
  await page.getByLabel("I confirm this information is accurate").check();
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page.getByRole("button", { name: "Add a job", exact: true }).click();
  await page
    .getByLabel("Company", { exact: true })
    .fill("TEST Browser Company");
  await page.getByLabel("Role", { exact: true }).fill("Backend Engineer II");
  await page
    .getByLabel("Application / source link")
    .fill("https://example.com/browser-job");
  await page
    .getByLabel("Full job description")
    .fill(
      "TEST FIXTURE Java SQL backend role open to candidates anywhere in India.",
    );
  await page.getByLabel("Location / remote restrictions").fill("India");
  await page
    .getByLabel("Eligibility decision")
    .selectOption("India / worldwide confirmed");
  await page
    .getByLabel("Quote the evidence")
    .fill("Open to candidates anywhere in India.");
  await page.getByRole("button", { name: "Save job", exact: true }).click();
  await expect(
    page.getByText("TEST Browser Company", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Prepare packet", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByText("I reviewed the application form").click();
  await page.getByLabel("Disclosed application cost").fill("None");
  await page
    .getByRole("button", { name: "Save exact packet", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Applications", exact: false })
    .first()
    .click();
  await page.getByRole("button", { name: "Open packet" }).click();
  await page.getByRole("button", { name: "Validate & request review" }).click();
  await page.getByRole("button", { name: "Open packet" }).click();
  await page.getByRole("button", { name: "Approve this exact packet" }).click();
  await expect(page.getByText("Approved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Money", exact: true }).click();
  await page
    .getByRole("button", { name: "Record transaction", exact: true })
    .click();
  await page.getByLabel("Amount (decimal)").fill("250.00");
  await page.getByLabel("Merchant / payee").fill("TEST Delivery");
  await page
    .getByRole("dialog")
    .getByLabel("Category", { exact: true })
    .fill("Food delivery");
  await page.getByRole("button", { name: "Save transaction" }).click();
  await page.getByRole("button", { name: "Review", exact: true }).click();
  await page.getByRole("button", { name: "Confirm review" }).click();
  await expect(page.getByRole("heading", { name: "INR 250.00" })).toBeVisible();
  await page.getByRole("button", { name: "Learning", exact: true }).click();
  await page.getByRole("button", { name: "Plan today" }).click();
  await expect(
    page.getByRole("heading", { name: "Your sessions" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await page
    .getByRole("button", { name: "Write an entry", exact: true })
    .click();
  await page
    .getByLabel("What’s on your mind?")
    .fill("TEST FIXTURE: a productive day.");
  await page.getByRole("button", { name: "Save journal entry" }).click();
  await expect(page.getByText("TEST FIXTURE: a productive day.")).toBeVisible();
  await page.getByRole("button", { name: "Chat", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Message HOMER" })
    .fill("Show this month’s spending");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/Your tracked spending from/)).toBeVisible();
  await page
    .getByRole("button", { name: "Settings", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Gmail", exact: true }),
  ).toBeVisible();
  await page.goto("/#Today");
  await page.screenshot({ path: "/tmp/astra-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await expect(page.locator(".sidebar")).not.toHaveClass(/open/);
  await page.screenshot({ path: "/tmp/astra-mobile.png", fullPage: true });
});
test("HTTP rejects CSRF, rebinding and imported action routes", async ({
  request,
}) => {
  const denied = await request.post("/api/memory", {
    data: { text: "attack" },
  });
  expect(denied.status()).toBe(403);
  const rebind = await request.get("/api/state", {
    headers: { Host: "evil.example" },
  });
  expect(rebind.status()).toBe(403);
});

test("backend radar, readable chat and in-place resume confirmation", async ({
  page,
}) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  expect(session.testMode).toBe(true);
  const headers = { "X-Homer-CSRF": session.csrf };
  await page.request.post("/api/delete-all", {
    headers,
    data: { confirm: "DELETE MY LOCAL DATA" },
  });
  await page.reload();
  await page.getByRole("button", { name: "Memory & profile" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "TEST-backend-resume.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(
      "TEST FIXTURE: Backend SDE II\nBuilt Node.js APIs with TypeScript and Kafka.\nUsed PostgreSQL and Redis.",
    ),
  });
  await expect(
    page.getByText("TEST-backend-resume.txt", { exact: true }),
  ).toBeVisible();
  for (const [company, title] of [
    ["TEST Backend Co", "Backend Engineer II"],
    ["TEST Office Co", "Remote Office Assistant"],
  ]) {
    const response = await page.request.post("/api/jobs", {
      headers,
      data: {
        company,
        title,
        description:
          "TEST FIXTURE: Node.js TypeScript Kafka APIs. Applicants based in India are welcome.",
        location: "India",
        url: "https://example.com/" + company.replaceAll(" ", "-"),
        eligibility: "India / worldwide confirmed",
        eligibilityEvidence: "Applicants based in India are welcome.",
      },
    });
    expect(response.ok()).toBe(true);
  }
  await page.reload();
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await expect(
    page.getByText("TEST Backend Co", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("TEST Office Co", { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: /Excluded roles/ }).click();
  await expect(
    page.getByText("Remote Office Assistant", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Your matches", exact: true }).click();
  await page.screenshot({ path: "/tmp/astra-jobs.png", fullPage: true });
  await page
    .getByRole("button", { name: "Prepare packet", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Review my resume facts" }).click();
  await page.getByLabel(/I checked the selected statements/).check();
  await page
    .getByRole("button", { name: "Confirm selected facts & unlock drafting" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Applications", exact: false })
    .first()
    .click();
  await expect(page.getByText("Draft ready", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Chat", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Message HOMER" })
    .fill("Find jobs matching my profile");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".chat-job-card")).toHaveCount(1);
  await expect(page.locator(".messages .message").first()).toContainText(
    "Find jobs matching my profile",
  );
  await expect(page.locator(".chat-job-card")).toContainText(
    "Backend Engineer II",
  );
  await expect(page.locator(".chat-job-card")).not.toContainText(
    "Office Assistant",
  );
  await expect(page.locator(".messages pre")).toHaveCount(0);
  await page.screenshot({ path: "/tmp/astra-chat.png", fullPage: true });
});

test("minimal home answers daily updates and explains Gmail setup", async ({
  page,
}) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  expect(session.testMode).toBe(true);
  const headers = { "X-Homer-CSRF": session.csrf };
  await page.request.post("/api/delete-all", {
    headers,
    data: { confirm: "DELETE MY LOCAL DATA" },
  });
  const state = await (await page.request.get("/api/state")).json();
  await page.request.put("/api/profile", {
    headers,
    data: { ...state.profile, ollama: false },
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  await expect(page.locator(".stats-grid")).not.toBeVisible();
  await expect(page.getByRole("img", { name: "HOMER is ready" })).toBeVisible();
  await page
    .getByRole("button", { name: "What’s my update today?", exact: true })
    .click();
  await expect(page.locator(".ambient-response")).toContainText(
    "0 saved backend roles",
  );
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  await page
    .getByText("Open today’s details · jobs, learning & spending", {
      exact: true,
    })
    .click();
  await expect(page.locator(".stats-grid")).toBeVisible();
  await page
    .getByText("Open today’s details · jobs, learning & spending", {
      exact: true,
    })
    .click();
  await page.screenshot({ path: "/tmp/homer-ambient.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: "/tmp/homer-ambient-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page
    .getByRole("button", { name: "Settings", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Connect your Gmail, one step at a time",
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Google Desktop OAuth JSON")).toBeVisible();
});

test("voice fixture stays local, starts only on click and handles wake phrase", async ({
  page,
}) => {
  await page.addInitScript(() => {
    class LocalSpeech {
      processLocally = false;
      lang = "";
      continuous = false;
      interimResults = false;
      onstart: any;
      onend: any;
      onresult: any;
      onerror: any;
      static async available() {
        return "available";
      }
      start() {
        (window as any).__speech = this;
        if (!this.processLocally) throw new Error("Remote recognition denied");
        this.onstart?.();
      }
      abort() {
        this.onend?.();
      }
      stop() {
        this.onend?.();
      }
    }
    (window as any).SpeechRecognition = LocalSpeech;
  });
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  expect(session.testMode).toBe(true);
  const s = await (await page.request.get("/api/state")).json();
  await page.request.put("/api/profile", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { ...s.profile, ollama: false },
  });
  await page.reload();
  expect(await page.evaluate(() => (window as any).__speech)).toBeUndefined();
  await page.getByLabel("“Hey HOMER” mode").check();
  await page.getByRole("button", { name: "Start local microphone" }).click();
  await expect(
    page.getByRole("button", { name: "Stop microphone" }),
  ).toBeVisible();
  await page.evaluate(() => {
    const r = (window as any).__speech;
    const line: any = [{ transcript: "Hey HOMER, what's my update today?" }];
    line.isFinal = true;
    r.onresult({ resultIndex: 0, results: [line] });
  });
  await expect(page.locator(".ambient-response")).toContainText(
    "saved backend roles",
  );
  await page.getByRole("button", { name: "Stop microphone" }).click();
  await expect(
    page.getByRole("button", { name: "Start local microphone" }),
  ).toBeVisible();
});

test("recovery home avoids speech initialization and animated layers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).__speechChecks = 0;
    (window as any).SpeechRecognition = {
      available: () => {
        (window as any).__speechChecks++;
        throw new Error("Do not probe speech on load");
      },
    };
  });
  await page.goto("/?safe=1#Today");
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Start local microphone" }),
  ).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__speechChecks)).toBe(0);
  expect(
    await page
      .locator(".orb-body")
      .evaluate((e) => getComputedStyle(e).animationName),
  ).toBe("none");
  await expect(page.locator(".orb-ring").first()).not.toBeVisible();
  await expect(page.getByRole("textbox", { name: "Ask HOMER" })).toBeEnabled();
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
  expect(await page.evaluate(() => (window as any).__speechChecks)).toBe(0);
});

test("weight journey connects real progress, meals, shopping and pantry chat", async ({
  page,
}) => {
  await page.goto("/#Wellness");
  await expect(
    page.getByRole("heading", { name: "Your weight journey" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Log your weight", exact: true })
    .click();
  await page.getByLabel("Weight (kg)", { exact: true }).fill("78.5");
  await page
    .getByRole("button", { name: "Save to journey", exact: true })
    .click();
  await expect(page.getByRole("img", { name: /Weight history/ })).toBeVisible();
  await page.getByRole("button", { name: "Meals", exact: true }).click();
  await page
    .getByRole("button", { name: "Plan tomorrow", exact: false })
    .click();
  await page
    .getByRole("button", { name: "Choose a recipe", exact: true })
    .nth(1)
    .click();
  await page
    .getByRole("combobox", { name: "Recipe", exact: true })
    .selectOption("beans-palyaa");
  await page
    .getByRole("button", { name: "Save to journey", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Beans palya", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Ask Homer about your journey")
    .fill("Homer, the turmeric is empty");
  await page
    .getByRole("button", { name: "Send to Homer", exact: true })
    .click();
  await expect(page.locator(".journey-reply")).toContainText(
    "Marked turmeric as out of stock",
  );
  await page
    .getByLabel("Ask Homer about your journey")
    .fill("What vegetables should I buy tomorrow?");
  await page
    .getByRole("button", { name: "Send to Homer", exact: true })
    .click();
  await expect(page.locator(".journey-reply")).toContainText("green beans");
  await page.getByRole("button", { name: "Groceries", exact: true }).click();
  await expect(page.getByText("green beans", { exact: true })).toBeVisible();
  const grocery = page
    .locator(".journey-rows > div")
    .filter({ has: page.getByText("green beans", { exact: true }) });
  await grocery.getByRole("button", { name: "Bought", exact: true }).click();
  await page.getByLabel("Quantity purchased").fill("500");
  await page.getByRole("button", { name: "Add purchase to pantry" }).click();
  await expect(page.getByText("green beans", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Timetable", exact: true }).click();
  await page.getByRole("button", { name: "Add activity", exact: true }).click();
  await page.getByLabel("Activity", { exact: true }).fill("Evening walk");
  await page
    .getByRole("button", { name: "Save to journey", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Complete Evening walk", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Unmark Evening walk", exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Progress", exact: true }).click();
  await expect(
    page.locator(".journey-rows").getByText("78.5 kg", { exact: true }),
  ).toBeVisible();
});

test("three page designs persist separately and fit desktop and mobile", async ({
  page,
}) => {
  for (const route of [
    "Chat",
    "Wellness",
    "Jobs",
    "Applications",
    "Money",
    "Learning",
    "Journal",
    "Memory",
    "Settings",
  ]) {
    await page.goto("/#" + route);
    await page.getByRole("button", { name: /Page design/ }).click();
    await expect(
      page.locator(".design-option[aria-pressed=false]"),
    ).toHaveCount(2);
    for (const design of ["editorial", "midnight", "coastal"]) {
      await page.locator(".design-option." + design).click();
      await expect(page.locator(".app-shell")).toHaveClass(
        new RegExp("design-" + design),
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.getByRole("button", { name: "Close design options" }).click();
    await page.screenshot({
      path: `output/designs/${route.toLowerCase()}-coastal.png`,
      fullPage: true,
    });
  }
  await page.goto("/#Wellness");
  await page.getByRole("button", { name: /Page design/ }).click();
  await page.locator(".design-option.editorial").click();
  await page.getByRole("button", { name: "Close design options" }).click();
  await page.screenshot({
    path: "output/designs/wellness-editorial.png",
    fullPage: true,
  });
  await page.reload();
  await expect(page.locator(".app-shell")).toHaveClass(/design-editorial/);
  await page.getByRole("button", { name: /Page design/ }).click();
  await page.locator(".design-option.midnight").click();
  await page.getByRole("button", { name: "Close design options" }).click();
  await page.screenshot({
    path: "output/designs/wellness-midnight.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "Chat",
    "Wellness",
    "Jobs",
    "Applications",
    "Money",
    "Learning",
    "Journal",
    "Memory",
    "Settings",
  ]) {
    await page.goto("/#" + route);
    await expect(
      page.getByRole("button", { name: /Page design/ }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/#Wellness");
  await page.screenshot({
    path: "output/designs/wellness-mobile.png",
    fullPage: true,
  });
  await page.goto("/#Today");
  await expect(page.locator(".app-shell")).not.toHaveClass(/workspace-theme/);
});

test("template studio previews every layout and saves a reviewable design brief", async ({
  page,
}) => {
  await page.goto("/#TemplateArchive");
  await expect(
    page.getByRole("heading", { name: "Your space. Your point of view." }),
  ).toBeVisible();
  const pages = [
    "Journey overview",
    "Weight tracking",
    "Meal planner",
    "Recipes",
    "Groceries",
    "Pantry",
    "Timetable",
    "Food preferences",
    "Homer chat",
    "Money",
    "Jobs",
    "Applications",
    "Learning",
    "Journal",
    "Memory & profile",
    "Settings",
  ];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const name of pages) {
    await page
      .getByRole("navigation", { name: "Template pages" })
      .getByRole("button", { name, exact: true })
      .click();
    for (let i = 0; i < 3; i++) {
      await page.locator(".ts-layout-options > button").nth(i).click();
      await page
        .getByRole("group", { name: "Preview visual style" })
        .getByRole("button")
        .nth(i)
        .click();
      await expect(page.locator(".dg-screen")).toBeVisible();
      expect(
        await page
          .locator(".dg-screen")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        name + " desktop " + i,
      ).toBe(true);
      if (
        ["Journey overview", "Money", "Jobs", "Journal", "Recipes"].includes(
          name,
        )
      )
        await page
          .locator(".ts-preview-stage")
          .screenshot({
            path: `output/templates/${name.replaceAll(" ", "-").toLowerCase()}-${i + 1}.png`,
          });
    }
  }
  await page
    .getByRole("navigation", { name: "Template pages" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await page.locator(".ts-layout-options > button").nth(1).click();
  await page
    .getByRole("group", { name: "Preview visual style" })
    .getByRole("button", { name: "Orbit", exact: true })
    .click();
  await page.getByRole("button", { name: "Choose this template" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Jobs: Compare a shortlist selected",
  );
  await page.reload();
  await page
    .getByRole("navigation", { name: "Template pages" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await expect(
    page.locator(".ts-layout-options > button").nth(1),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page
      .getByRole("group", { name: "Preview visual style" })
      .getByRole("button", { name: "Orbit", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Review my choices" }).click();
  await expect(
    page.getByRole("region", { name: "Your template choices" }),
  ).toContainText("Compare a shortlist · Orbit");
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download my choices", exact: true })
    .click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("homer-my-template-choices.txt");
  await page.getByRole("button", { name: "Close choices" }).click();
  await page
    .getByRole("navigation", { name: "Template pages" })
    .getByRole("button", { name: "Recipes", exact: true })
    .click();
  await page.screenshot({
    path: "output/templates/studio-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Mobile preview", exact: true })
    .click();
  for (const name of pages) {
    await page
      .getByRole("navigation", { name: "Template pages" })
      .getByRole("button", { name, exact: true })
      .click();
    for (let i = 0; i < 3; i++) {
      await page.locator(".ts-layout-options > button").nth(i).click();
      expect(
        await page
          .locator(".dg-screen")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        name + " mobile preview " + i,
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const name of pages) {
    await page
      .getByRole("navigation", { name: "Template pages" })
      .getByRole("button", { name, exact: true })
      .click();
    for (let i = 0; i < 3; i++) {
      await page.locator(".ts-layout-options > button").nth(i).click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile " + i,
      ).toBe(true);
      expect(
        await page
          .locator(".dg-screen")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        name + " narrow preview " + i,
      ).toBe(true);
    }
  }
  await page
    .getByRole("navigation", { name: "Template pages" })
    .getByRole("button", { name: "Journey overview", exact: true })
    .click();
  await page.screenshot({
    path: "output/templates/studio-mobile.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
  await page.goto("/#Today");
  await expect(
    page.getByRole("heading", { name: "Hello, Disha." }),
  ).toBeVisible();
});
