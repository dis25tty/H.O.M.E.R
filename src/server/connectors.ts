import { z } from "zod";
import { Store, now } from "./db.js";
import { addJob } from "./career.js";
import { cleanText, roleFit, matchingJobs } from "./matching.js";
import { annotationLeads } from "../shared/companion.js";
export const boardSchema = z.object({
  provider: z.enum(["Greenhouse", "Lever", "Ashby"]),
  slug: z.string().regex(/^[a-zA-Z0-9_-]{1,70}$/),
  company: z.string().min(1).max(100),
});
export const defaultBoards = [
  {
    provider: "Greenhouse",
    slug: "razorpaysoftwareprivatelimited",
    company: "Razorpay",
  },
  { provider: "Ashby", slug: "atlan", company: "Atlan" },
  { provider: "Lever", slug: "levelai", company: "Level AI" },
  { provider: "Ashby", slug: "linear", company: "Linear" },
];
export const portalSearches = [
  ...annotationLeads.map(lead => ({name: lead.name, url: lead.url, mode: "Annotation opportunity · verify eligibility and availability"})),
  {
    name: "DataAnnotation",
    url: "https://www.dataannotation.tech/coding",
    mode: "Open application information · verify country eligibility",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/jobs/search/?keywords=Backend%20Engineer%20II&location=India",
    mode: "Open search + Gmail alerts",
  },
  {
    name: "Naukri",
    url: "https://www.naukri.com/backend-developer-jobs",
    mode: "Open search + Gmail alerts",
  },
  {
    name: "foundit",
    url: "https://www.foundit.in/srp/results?query=backend%20developer&locations=India",
    mode: "Open search + Gmail alerts",
  },
  {
    name: "Upwork",
    url: "https://www.upwork.com/nx/search/jobs/?q=backend%20node.js",
    mode: "Open search + manual proposal",
  },
  {
    name: "Indeed",
    url: "https://in.indeed.com/jobs?q=backend+engineer&l=India",
    mode: "Open search + alerts",
  },
  {
    name: "Wellfound",
    url: "https://wellfound.com/role/r/backend-developer",
    mode: "Open search + alerts",
  },
  {
    name: "Google Careers",
    url: "https://www.google.com/about/careers/applications/jobs/results/?q=Software%20Engineer&location=India",
    mode: "Open company search",
  },
];
export function sourceStatus(s: Store) {
  const boards = s.setting("jobBoards", defaultBoards);
  return {
    boards,
    portals: portalSearches,
    providers: [
      "Remotive",
      "Jobicy",
      "Arbeitnow",
      ...boards.map((b: any) => b.provider + " / " + b.company),
    ].map((name) => ({
      name,
      ...s.setting<any>("source:" + name, {
        state:
          name === "Remotive" &&
          s.all("job").some((j) => j.source === "Remotive")
            ? "checked"
            : "not checked",
        lastChecked:
          name === "Remotive"
            ? s.all("job").find((j) => j.source === "Remotive")?.lastChecked ||
              null
            : null,
        added: 0,
        filtered: 0,
      }),
    })),
    lastScan: s.setting("discoveryLastScan", null),
  };
}
async function json(url: string, fetcher: typeof fetch) {
  const response = await fetcher(url, {
    redirect: "error",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok)
    throw new Error(`HTTP ${response.status}; source could not be read.`);
  const raw = await response.text();
  if (raw.length > 8_000_000)
    throw new Error("Source response exceeds the local size limit.");
  return JSON.parse(raw);
}
function geo(location: string, description: string) {
  const locationClean = cleanText(location);
  const text = cleanText(description);
  if (/no (?:visa )?sponsor|unable to sponsor|cannot sponsor/i.test(text))
    return {
      eligibility: "Needs clarification",
      eligibilityEvidence:
        "Sponsorship is unavailable; confirm local work authorization.",
    };
  if (
    /\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|gurugram|gurgaon|chennai|noida)\b/i.test(
      locationClean,
    )
  )
    return {
      eligibility: /remote|worldwide/i.test(locationClean)
        ? "India / worldwide confirmed"
        : "India onsite confirmed",
      eligibilityEvidence: "Listing location: " + locationClean,
    };
  if (/^(worldwide|anywhere|global|remote - worldwide)$/i.test(locationClean))
    return {
      eligibility: "India / worldwide confirmed",
      eligibilityEvidence: "Listing explicitly lists: " + locationClean,
    };
  const sponsor = text.match(
    /[^.\n]{0,80}(?:visa sponsorship (?:is )?(?:available|provided)|(?:provide|offer|support) visa sponsorship)[^.\n]{0,100}/i,
  );
  if (sponsor)
    return {
      eligibility: "Sponsorship confirmed",
      eligibilityEvidence: sponsor[0],
    };
  return { eligibility: "Needs clarification", eligibilityEvidence: "" };
}
function employment(value: unknown) {
  const text = String(value ?? "");
  return /freelance/i.test(text)
    ? "Freelance"
    : /contract/i.test(text)
      ? "Contract"
      : /part.?time/i.test(text)
        ? "Part-time"
        : "Full-time";
}
function ingest(s: Store, rows: any[], source: string) {
  let added = 0,
    filtered = 0,
    duplicates = 0;
  for (const row of rows) {
    const description = cleanText(row.description);
    const title = cleanText(row.title);
    const role = roleFit({ title, description });
    if (!role.relevant) {
      filtered++;
      continue;
    }
    try {
      const result = addJob(s, {
        ...row,
        title,
        company: cleanText(row.company),
        description: description.slice(0, 50000),
        source,
        ...geo(row.location || "Unknown", description),
      });
      if (result.duplicate) duplicates++;
      else added++;
    } catch {
      filtered++;
    }
  }
  return { added, filtered, duplicates, received: rows.length };
}
async function provider(
  s: Store,
  name: string,
  interval: number,
  run: () => Promise<any[]>,
  configuration = name,
) {
  const status = s.setting<any>("source:" + name, {});
  const legacy =
    name === "Remotive" ? s.setting("remotiveLastAttempt", "") : "";
  const last = status.lastAttempt || legacy;
  if (
    last &&
    Date.now() - Date.parse(last) < interval &&
    status.state !== "failed"
  )
    return {
      name,
      ...status,
      cached: true,
      added: 0,
      note: "Using saved results until the next permitted refresh.",
    };
  s.set("source:" + name, {
    ...status,
    configuration,
    state: "checking",
    lastAttempt: now(),
  });
  try {
    const rows = await run();
    const result = {
      name,
      state: "checked",
      configuration,
      lastAttempt: now(),
      lastChecked: now(),
      ...ingest(s, rows, name),
      error: null,
    };
    s.set("source:" + name, result);
    return result;
  } catch (e) {
    const result = {
      name,
      state: "failed",
      configuration,
      lastAttempt: now(),
      lastChecked: status.lastChecked || null,
      added: 0,
      error: (e as Error).message,
    };
    s.set("source:" + name, result);
    return result;
  }
}
export async function remotive(s: Store, fetcher: typeof fetch = fetch) {
  const result = await provider(s, "Remotive", 6 * 3600000, async () => {
    const data = await json(
      "https://remotive.com/api/remote-jobs?category=software-dev&limit=200",
      fetcher,
    );
    return (data.jobs || []).map((j: any) => ({
      company: j.company_name,
      title: j.title,
      description: j.description,
      url: j.url,
      location: j.candidate_required_location || "Unknown",
      employment: employment(j.job_type),
      salary: j.salary || "Not disclosed",
      postingDate: j.publication_date || "",
      requirements: (j.tags || []).join(", "),
    }));
  });
  s.set("remotiveStatus", result);
  if (result.state === "failed") throw new Error(result.error);
  return result;
}
export async function discoverJobs(s: Store, fetcher: typeof fetch = fetch) {
  const boards = s.setting("jobBoards", defaultBoards);
  const jobs = [
    () => remotive(s, fetcher),
    () =>
      provider(s, "Jobicy", 3600000, async () => {
        const d = await json(
          "https://jobicy.com/api/v2/remote-jobs?count=100&industry=dev",
          fetcher,
        );
        return (d.jobs || []).map((j: any) => ({
          company: j.companyName,
          title: j.jobTitle,
          description: j.jobDescription,
          url: j.url,
          location: j.jobGeo || "Unknown",
          employment: employment(j.jobType),
          salary: j.salaryMin
            ? `${j.salaryMin}–${j.salaryMax || j.salaryMin} ${j.salaryCurrency || ""} / ${j.salaryPeriod || "period unknown"}`
            : "Not disclosed",
          postingDate: j.pubDate || "",
          requirements: (j.jobIndustry || []).join(", "),
        }));
      }),
    () =>
      provider(s, "Arbeitnow", 6 * 3600000, async () => {
        const d = await json(
          "https://www.arbeitnow.com/api/job-board-api",
          fetcher,
        );
        return (d.data || []).map((j: any) => ({
          company: j.company_name,
          title: j.title,
          description: j.description,
          url: j.url,
          location: (j.remote ? "Remote · " : "") + (j.location || "Unknown"),
          employment: employment(j.job_types),
          postingDate: j.created_at
            ? new Date(Number(j.created_at) * 1000).toISOString().slice(0, 10)
            : "",
          requirements: (j.tags || []).join(", "),
        }));
      }),
    ...boards.map(
      (board: any) => () =>
        provider(
          s,
          board.provider + " / " + board.company,
          6 * 3600000,
          async () => {
            boardSchema.parse(board);
            const slug = encodeURIComponent(board.slug);
            if (board.provider === "Greenhouse") {
              const d = await json(
                `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`,
                fetcher,
              );
              return (d.jobs || []).map((j: any) => ({
                company: board.company,
                title: j.title,
                description: j.content || "",
                url: j.absolute_url,
                location: j.location?.name || "Unknown",
                postingDate: "",
                requirements: (j.departments || [])
                  .map((x: any) => x.name)
                  .join(", "),
              }));
            }
            if (board.provider === "Lever") {
              const all: any[] = [];
              for (let page = 0; page < 3; page++) {
                const d = await json(
                  `https://api.lever.co/v0/postings/${slug}?mode=json&limit=100&skip=${page * 100}`,
                  fetcher,
                );
                if (!Array.isArray(d))
                  throw new Error("Unexpected Lever response.");
                all.push(...d);
                if (d.length < 100) break;
              }
              return all.map((j: any) => ({
                company: board.company,
                title: j.text,
                description: [
                  j.descriptionPlain,
                  ...(j.lists || []).map((x: any) => x.text + " " + x.content),
                ].join("\n"),
                url: j.hostedUrl,
                location: (
                  j.categories?.allLocations || [
                    j.categories?.location || "Unknown",
                  ]
                ).join(", "),
                employment: employment(j.categories?.commitment),
              }));
            }
            const d = await json(
              `https://api.ashbyhq.com/posting-api/job-board/${slug}?includeCompensation=true`,
              fetcher,
            );
            return (d.jobs || [])
              .filter((j: any) => j.isListed !== false)
              .map((j: any) => ({
                company: board.company,
                title: j.title,
                description: j.descriptionPlain || j.descriptionHtml || "",
                url: j.jobUrl,
                location:
                  (j.isRemote ? "Remote · " : "") + (j.location || "Unknown"),
                employment: employment(j.employmentType),
                postingDate: j.publishedAt || "",
                salary:
                  j.compensation?.compensationTierSummary || "Not disclosed",
              }));
          },
          board.provider + "/" + board.slug,
        ),
    ),
  ];
  const results = await Promise.all(jobs.map(async (run) => {
    if (s.setting("profile", { paused: false }).paused)
      throw new Error("Discovery paused in Settings.");
    try {
      return await run();
    } catch (e) {
      return { state: "failed", error: (e as Error).message };
    }
  }));
  const summary = {
    at: now(),
    sources: results,
    added: results.reduce((n, r) => n + (r.added || 0), 0),
    backendRoles: matchingJobs(s).filter((j) => j.fit.roleRelevant).length,
  };
  s.set("discoveryLastScan", summary);
  return summary;
}
