import { test, expect } from "@playwright/test";
test("Gita journey reads in order, saves reflection and reminds without crowding home", async ({ page, context }) => {
  await context.grantPermissions(["notifications"]);
  await page.clock.install({time:new Date("2026-09-29T00:45:00Z")});
  const fixture:any={journey:{index:0,assignedDate:"2026-09-29",readOn:null,finished:false},total:701,completed:0,reading:{index:0,chapter:1,verse:1,title:"Arjuna's sorrow",context:"TEST story context",sanskrit:"धृतराष्ट्र उवाच",transliteration:"dhṛtarāṣṭra uvāca",translation:"TEST Dhritarashtra asks Sanjaya about the battlefield.",translator:"TEST translator",sourceUrl:"https://vedicscriptures.github.io/slok/1/1/",fetchedAt:"2026-09-29T00:00:00Z",checkedDate:"2026-09-29",explanation:{meaning:"TEST Reflection: begin with an honest question.",practice:"TEST Listen once more before responding.",question:"TEST What stayed with you?"},explanationKind:"authored"},sourceStatus:"TEST saved source",error:"",explaining:false,note:"",history:[]};
  await page.route("**/api/gita",route=>route.fulfill({json:fixture}));
  await page.route("**/api/gita/read",route=>{fixture.journey.readOn="2026-09-29";fixture.completed=1;return route.fulfill({json:fixture});});
  await page.route("**/api/gita/note",route=>{fixture.note=route.request().postDataJSON().note;return route.fulfill({json:{saved:true}});});
  await page.goto("/");
  await expect(page.getByRole("region",{name:"Your Bhagavad Gita journey"})).not.toBeVisible();
  const orb=await page.locator(".living-orb").boundingBox();expect(orb!.width).toBeGreaterThan(200);
  const navigate=()=>page.getByRole("group",{name:"Explore your day"}).getByRole("button",{name:"Spirituality",exact:true}).click();
  await navigate();
  const reader=page.getByRole("region",{name:"Your Bhagavad Gita journey"});
  await expect(reader).toContainText("CHAPTER 1, VERSE 1");
  await expect(page.getByRole("button",{name:"Swami Koragajja",exact:true})).toHaveCount(0);
  await reader.getByText("A thought to keep",{exact:true}).click();
  await page.getByLabel("TEST What stayed with you?").fill("My own private reflection.");
  await reader.getByRole("button",{name:"Save my reflection"}).click();
  await expect(reader).toContainText("Your reflection is saved privately");
  await reader.getByRole("button",{name:"I’ve read today’s verse"}).click();
  await expect(reader).toContainText("1 of 701 verses read");
  await expect(reader).toContainText("Next: 1.2");
  const corner=page.getByRole("region",{name:"Spiritual connection"});
  await corner.getByText("Make room for a daily reading",{exact:true}).click();
  await page.getByLabel("Morning prayer time").fill("06:16");
  await corner.getByRole("button",{name:"Enable spiritual reminders"}).click();
  await page.clock.runFor(60000);
  await expect(page.locator(".spiritual-notice")).toContainText("Bhagavad Gita reading: 1.1");
  await page.reload();await navigate();
  await expect(reader).toContainText("1 of 701 verses read");
  await reader.getByText("A thought to keep",{exact:true}).click();
  await expect(page.getByLabel("TEST What stayed with you?")).toHaveValue("My own private reflection.");
  await expect(page.locator(".spiritual-notice")).toHaveCount(0);
});
test("daily companion shows consecutive voice-off replies, food, timer and reminders on home", async ({ page }) => {
  await page.goto("/");
  const navigation=page.getByRole("group",{name:"Explore your day"});
  await expect(page.getByRole("heading",{name:"What to cook"})).not.toBeVisible();
  await expect(page.getByRole("region",{name:"Spiritual connection"})).not.toBeVisible();
  const toggle = page.getByRole("button", { name: /Female voice on/ });
  if (await toggle.count()) await toggle.click();
  const input = page.getByRole("textbox", { name: "Ask HOMER", exact: true });
  await input.fill("What should I cook tomorrow?");
  await page.getByRole("button", {name:"Send command",exact:true}).click();
  await expect(page.locator(".ambient-response")).toContainText("Breakfast:");
  await input.fill("Find data annotation opportunities");
  await page.getByRole("button", {name:"Send command",exact:true}).click();
  await expect(page.locator(".ambient-response")).toContainText("CrowdGen");
  await navigation.getByRole("button",{name:"Food",exact:true}).click();
  await expect(page.getByRole("heading",{name:"What to cook"})).toBeVisible();
  await navigation.getByRole("button",{name:"Movement",exact:true}).click();
  await page.getByRole("button",{name:"5 min",exact:true}).click();
  await expect(page.getByRole("timer")).toHaveText(/0[45]:[0-5][0-9]/);
  await page.getByRole("button",{name:"Pause",exact:true}).click();
  await expect(page.getByRole("button",{name:"Resume",exact:true})).toBeVisible();
  await navigation.getByRole("button",{name:"Overview",exact:true}).click();
  await navigation.getByRole("button",{name:"Movement",exact:true}).click();
  await expect(page.getByRole("button",{name:"Resume",exact:true})).toBeVisible();
  await navigation.getByRole("button",{name:"Routine",exact:true}).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button",{name:"Download calendar reminders"}).click();
  expect((await download).suggestedFilename()).toBe("homer-daily-routine.ics");
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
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

test("journal microphone appends dictation and waits for explicit save", async ({ page }) => {
  await page.addInitScript(() => {
    class LocalSpeech {
      onstart?: () => void;
      onresult?: (event: any) => void;
      onend?: () => void;
      start() {
        (window as any).__journalSpeech = this;
        this.onstart?.();
      }
      stop() { this.onend?.(); }
      abort() { this.onend?.(); }
    }
    (window as any).SpeechRecognition = LocalSpeech;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Journal", exact: true }).click();
  await page.getByRole("button", { name: "Write an entry", exact: true }).click();
  await page.getByLabel("What’s on your mind?").fill("A quiet morning.");
  await page.getByRole("button", { name: "Dictate journal entry" }).click();
  await page.evaluate(() => {
    const result: any = [{ transcript: "I went for a walk." }];
    result.isFinal = true;
    (window as any).__journalSpeech.onresult({ results: [result] });
  });
  await expect(page.getByLabel("What’s on your mind?")).toHaveValue("A quiet morning. I went for a walk.");
  await page.getByRole("button", { name: "Stop journal dictation" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Save journal entry" }).click();
  await expect(page.getByText("A quiet morning. I went for a walk.")).toBeVisible();
});

test("offline fit analysis and accept/reject review work", async ({ page }) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  expect(session.testMode).toBe(true);
  await page.request.post("/api/delete-all", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { confirm: "DELETE MY LOCAL DATA" },
  });
  const state = await (await page.request.get("/api/state")).json();
  await page.request.put("/api/profile", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { ...state.profile, ollama: false },
  });
  const saved = await page.request.post("/api/jobs", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: {
      company: "TEST Daily Radar",
      title: "Backend Engineer II",
      description: "TEST FIXTURE: remote backend APIs with Java and SQL, open to candidates in India.",
      url: "https://example.com/test-daily-radar",
      location: "Remote India",
      eligibility: "India / worldwide confirmed",
      eligibilityEvidence: "Open to candidates in India.",
    },
  });
  expect(saved.ok()).toBe(true);
  await page.reload();
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
  await page.getByRole("button", { name: "Analyze fit" }).click();
  await page.getByText("HOMER’s role brief", { exact: true }).click();
  await expect(page.getByText(/Evidence-based fit check/)).toBeVisible();
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(page.getByText("TEST Daily Radar", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Rejected", exact: true }).click();
  await expect(page.getByText("TEST Daily Radar", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await page.getByRole("button", { name: "Accepted", exact: true }).click();
  await expect(page.getByText("TEST Daily Radar", { exact: true })).toBeVisible();
});

test("confirmed facts produce offline resume and letter drafts", async ({ page }) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  const state = await (await page.request.get("/api/state")).json();
  await page.request.put("/api/profile", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { ...state.profile, ollama: false },
  });
  await page.request.post("/api/memory", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: {
      text: "TEST FACT: Built Java REST APIs backed by SQL.",
      type: "fact", scope: "career", confirmed: true, source: "TEST fixture",
    },
  });
  const jobResponse = await page.request.post("/api/jobs", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: {
      company: "TEST Draft Company", title: "Backend Engineer II",
      description: "TEST FIXTURE: build Java REST APIs backed by SQL, open to candidates in India.",
      url: "https://example.com/test-offline-draft", location: "Remote India",
      eligibility: "India / worldwide confirmed", eligibilityEvidence: "Open to candidates in India.",
    },
  });
  const job = (await jobResponse.json()).job;
  const packet = await (await page.request.post(`/api/jobs/${job.id}/prepare`, {
    headers: { "X-Homer-CSRF": session.csrf }, data: {},
  })).json();
  const tailored = await (await page.request.post(`/api/packets/${packet.id}/tailor`, {
    headers: { "X-Homer-CSRF": session.csrf }, data: {},
  })).json();
  expect(tailored.resume).toContain("TEST FACT: Built Java REST APIs backed by SQL.");
  expect(tailored.changeSummary).toContain("No AI model was available");
  const letter = await (await page.request.post(`/api/packets/${packet.id}/draft-letter`, {
    headers: { "X-Homer-CSRF": session.csrf }, data: {},
  })).json();
  expect(letter.coverLetter).toContain("TEST FACT: Built Java REST APIs backed by SQL.");
  expect(letter.coverLetterSource).toContain("no AI model used");
});

test("wellness opens with the LifeOS plan already working", async ({
  page,
}) => {
  await page.goto("/");
  const session = await (await page.request.get("/api/session")).json();
  await page.request.post("/api/delete-all", {
    headers: { "X-Homer-CSRF": session.csrf },
    data: { confirm: "DELETE MY LOCAL DATA" },
  });
  await page.reload();
  await page.getByRole("button", { name: "Wellness & meals" }).click();
  await expect(
    page.getByRole("heading", { name: "Your wellness journey" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Templates" })).toHaveCount(0);
  await expect(page.getByText("Small things that compound.")).toBeVisible();
  await page.getByRole("button", { name: "Meals", exact: true }).click();
  await expect(page.getByText("Already planned")).toHaveCount(4);
  await expect(page.getByText(/Oats, milk and roasted chana|Besan vegetable chilla/)).toBeVisible();
  await page.getByRole("checkbox", { name: "Meal complete" }).first().click();
  await expect(
    page.getByRole("checkbox", { name: "Meal complete" }).first(),
  ).toBeChecked();
  await page.reload();
  await page.getByRole("button", { name: "Wellness & meals" }).click();
  await page.getByRole("button", { name: "Meals", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: "Meal complete" }).first(),
  ).toBeChecked();
  await page.getByRole("button", { name: "Groceries", exact: true }).click();
  await expect(page.getByRole("button", { name: "Weekly dry staples" })).toHaveClass(
    /selected/,
  );
  await expect(page.getByText("oats", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Timetable", exact: true }).click();
  await expect(page.getByText("Wake up & drink water")).toBeVisible();
  await expect(page.getByText("Two-minute journal")).toBeVisible();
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
  await page.getByRole("button", { name: /^New \(/ }).click();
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

test("voice fixture starts only on click and handles wake phrase", async ({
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
  await page.getByRole("button", { name: "Start microphone" }).click();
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
  await expect(
    page.getByRole("button", { name: "Start microphone" }),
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
    page.getByRole("button", { name: "Start microphone" }),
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
    page.getByRole("heading", { name: "Your wellness journey" }),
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
    .getByRole("button", { name: "See tomorrow", exact: false })
    .click();
  await page
    .getByRole("button", { name: "Choose something else", exact: true })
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
  await page.getByRole("button", { name: "Selected day", exact: true }).click();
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

test("orbit pages fit desktop, tablet and mobile while preserving home", async ({ page }) => {
  for (const width of [1440, 900, 390]) {
    await page.setViewportSize({ width, height: 1050 });
    for (const route of ["Chat", "Wellness", "Jobs", "Applications", "Money", "Learning", "Journal", "Memory", "Settings"]) {
      await page.goto("/#" + route);
      await expect(page.locator(".app-shell")).toHaveClass(/orbit-shell/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (route === "Wellness") await expect(page.locator(".journey-toolbar")).toBeVisible();
      await expect(page.locator(".orbit-deck img")).toHaveCount(3);
      await expect.poll(() => page.locator(".orbit-backdrop img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width < 981) {
        await expect.poll(async () => (await page.locator(".sidebar").boundingBox())!.x).toBeLessThan(-200);
        await page.getByRole("button", { name: "Toggle navigation" }).click();
        await expect(page.locator(".sidebar")).toHaveClass(/open/);
        await page.getByRole("button", { name: "Close navigation" }).click();
      }
    }
  }
  await page.goto("/#Today");
  await expect(page.locator(".app-shell")).toHaveClass(/home-violet/);
  await expect(page.locator(".app-shell")).not.toHaveClass(/studio-shell|orbit-shell|workspace-theme/);
  await expect(page.getByRole("button", { name: "Find your space" })).toHaveCount(0);
});

test("studio search, section shortcuts and collapsed settings remain usable", async ({ page }) => {
  await page.goto("/#Journal");
  const finder = page.getByRole("button", { name: "Find your space", exact: true });
  await finder.click();
  const search = page.getByRole("dialog", { name: "Find your space" });
  await expect(search).toBeVisible();
  await page.getByRole("textbox", { name: "Search spaces" }).fill("quiet place");
  await expect(search.getByRole("button", { name: /Journal/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).not.toBeVisible();
  await expect(finder).toBeFocused();
  await page.keyboard.press("Control+k");
  await page.getByRole("textbox", { name: "Search spaces" }).fill("preferences");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#Settings$/);
  await expect(page.getByLabel("Monday", { exact: true })).not.toBeVisible();
  const schedule = page.getByText("Learning schedule", { exact: false }).first();
  await schedule.click();
  const monday = page.getByLabel("Monday", { exact: true });
  await monday.fill("17");
  await schedule.click();
  const values = await page.locator("form").first().evaluate(form => Object.fromEntries(new FormData(form as HTMLFormElement)));
  expect(values.day1).toBe("17");
  await page.getByRole("navigation", { name: "On this page" }).getByRole("button", { name: "Background work" }).click();
  await expect(page.getByRole("heading", { name: "Background work" })).toBeFocused();
  await page.goto("/#Journal");
  await page.getByRole("button", { name: "Write an entry", exact: true }).click();
  await page.getByLabel("What’s on your mind?").fill("TEST STUDIO: a small happy moment");
  await page.getByRole("button", { name: "Save journal entry" }).click();
  await page.getByRole("textbox", { name: "Search your reflections" }).fill("small happy");
  await expect(page.getByText("TEST STUDIO: a small happy moment", { exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Search your reflections" }).fill("TEST-NO-MATCH-123");
  await expect(page.getByText("No matching reflections. Try another word or date.")).toBeVisible();
  await expect(page.getByText("TEST STUDIO: a small happy moment", { exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.getByText("TEST STUDIO: a small happy moment", { exact: true })).toBeVisible();
});

test.skip("legacy template studio is archived after its design was integrated", async ({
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
        await page.locator(".ts-preview-stage").screenshot({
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


test("photo shortcuts open wellness tabs, journal writing and page sections", async ({ page }) => {
  await page.goto("/#Wellness");
  await expect(page.locator(".journey-toolbar")).toBeVisible();
  await page.getByRole("navigation", { name: "Wellness visual shortcuts" }).getByRole("button", { name: /On the menu/ }).click();
  await expect(page.locator(".journey-tabs button.selected")).toHaveText("Meals");
  await page.getByRole("navigation", { name: "Wellness visual shortcuts" }).getByRole("button", { name: /Fresh essentials/ }).click();
  await expect(page.locator(".journey-tabs button.selected")).toHaveText("Groceries");
  await page.goto("/#Journal");
  await page.getByRole("navigation", { name: "Journal visual shortcuts" }).getByRole("button", { name: /A moment for yourself/ }).click();
  await expect(page.getByRole("dialog", { name: "A moment for yourself" })).toBeVisible();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await page.goto("/#Settings");
  await page.getByRole("navigation", { name: "Settings visual shortcuts" }).getByRole("button", { name: /Behind the scenes/ }).click();
  await expect(page.getByRole("heading", { name: "Background work" })).toBeFocused();
  await page.goto("/#Jobs");
  await page.getByRole("navigation", { name: "Jobs visual shortcuts" }).getByRole("button", { name: /Build your edge/ }).click();
  await expect(page).toHaveURL(/#Learning$/);
});


test("microphone waits for explicit send and preserves speech across browser restarts", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("homer-local-voice", "off");
    class MockRecognition {
      onstart: any; onresult: any; onend: any; onerror: any;
      start() { (window as any).testMic = this; this.onstart?.(); }
      abort() { this.onend?.(); }
    }
    (window as any).SpeechRecognition = MockRecognition;
  });
  let messages = 0;
  await page.route("**/api/chat", route => { messages++; return route.fulfill({json:{}}); });
  await page.goto("/");
  await page.getByRole("button", {name:"Start microphone", exact:true}).click();
  await page.evaluate(() => (window as any).testMic.onresult({results:[Object.assign([{transcript:"I am trying to tell you"}],{isFinal:true})]}));
  await page.waitForTimeout(2000);
  expect(messages).toBe(0);
  await expect(page.getByRole("button", {name:"Stop and send voice message", exact:true})).toBeVisible();
  await page.evaluate(() => (window as any).testMic.onend());
  await page.waitForTimeout(500);
  await page.evaluate(() => (window as any).testMic.onresult({results:[Object.assign([{transcript:"something important"}],{isFinal:false})]}));
  await expect(page.getByRole("textbox", {name:"Ask HOMER", exact:true})).toHaveValue("I am trying to tell you something important");
  await page.getByRole("button", {name:"Stop and send voice message", exact:true}).click();
  await expect.poll(() => messages).toBe(1);
  await expect(page.getByRole("button", {name:"Start microphone", exact:true})).toBeVisible();
});

test("75 Hard daily checks persist, stay separate by date, and only count successful saves", async ({ page }) => {
  await page.goto("/#Wellness");
  const checklist = page.getByRole("region", { name: "75 Hard daily checklist" });
  const date = checklist.getByLabel("75 Hard tracking date");
  const today = await date.inputValue();
  const previous = new Date(`${today}T12:00:00Z`);
  previous.setUTCDate(previous.getUTCDate() - 1);
  const yesterday = previous.toISOString().slice(0, 10);
  const nutrition = checklist.getByRole("checkbox", { name: "Follow my nutrition plan", exact: true });
  await expect(nutrition).toBeEnabled();
  await nutrition.click();
  await expect(checklist.getByRole("progressbar", { name: "Daily commitments completed" })).toHaveAttribute("value", "1");
  await page.reload();
  await expect(nutrition).toBeChecked();
  await date.fill(yesterday);
  await expect(nutrition).toBeEnabled();
  await expect(nutrition).not.toBeChecked();
  await date.fill(today);
  await expect(nutrition).toBeChecked();
  for (const name of ["Outdoor workout", "Second workout", "Daily water requirement", "Read 10 pages", "Take my progress photo"]) {
    const checkbox = checklist.getByRole("checkbox", { name, exact: true });
    await expect(checkbox).toBeEnabled();
    await checkbox.click();
    await expect(checkbox).toBeChecked();
  }
  await expect(checklist.getByText("Day complete", { exact: true })).toBeVisible();
  await page.reload();
  await expect(checklist.getByRole("progressbar", { name: "Daily commitments completed" })).toHaveAttribute("value", "6");
  const photo = checklist.getByRole("checkbox", { name: "Take my progress photo", exact: true });
  await photo.click();
  await expect(photo).not.toBeChecked();
  await expect(photo).toBeEnabled();
  await page.route("**/api/wellness/checks", route => route.fulfill({ status: 500, json: { error: "Test save unavailable" } }));
  await photo.click();
  await expect(checklist.getByRole("alert")).toContainText("Test save unavailable");
  await expect(photo).not.toBeChecked();
  await expect(checklist.getByRole("progressbar", { name: "Daily commitments completed" })).toHaveAttribute("value", "5");
});
