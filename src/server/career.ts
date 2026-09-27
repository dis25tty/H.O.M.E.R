import { z } from "zod";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { readFileSync, existsSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { evaluateMatch, cleanText } from "./matching.js";
import { publicHttps } from "./security.js";
import { Store, hash, now, type Row } from "./db.js";
export const safeUrl = z
  .string()
  .max(2000)
  .refine((v) => {
    try {
      publicHttps(v);
      return true;
    } catch {
      return false;
    }
  }, "Use a public HTTPS application URL");
export const jobSchema = z.object({
  company: z.string().min(1).max(200),
  title: z.string().min(1).max(200),
  description: z.string().min(20).max(50000),
  url: safeUrl,
  location: z.string().max(300).default("Unknown"),
  employment: z
    .enum(["Full-time", "Contract", "Freelance", "Part-time"])
    .default("Full-time"),
  salary: z.string().max(200).default("Not disclosed"),
  currency: z.string().max(3).default(""),
  payPeriod: z.string().max(50).default("Unknown"),
  postingDate: z.string().max(30).default(""),
  deadline: z.string().max(30).default(""),
  requirements: z.string().max(4000).default(""),
  levelEvidence: z.string().max(2000).default(""),
  eligibility: z
    .enum([
      "India / worldwide confirmed",
      "Sponsorship confirmed",
      "India onsite confirmed",
      "Needs clarification",
      "Ineligible",
    ])
    .default("Needs clarification"),
  eligibilityEvidence: z.string().max(3000).default(""),
  applicationMethod: z.string().max(300).default("Manual handoff"),
  source: z.string().max(200).default("Manual"),
});
export const memorySchema = z.object({
  text: z.string().min(1).max(5000),
  type: z.enum(["fact", "preference", "context", "inference"]),
  scope: z.enum(["career", "companion", "learning", "money"]),
  confirmed: z.boolean().default(false),
  source: z.string().min(1).max(500),
  confidence: z.number().min(0).max(1).default(1),
  expiresAt: z.string().default(""),
});
export function addJob(s: Store, input: unknown) {
  const data = jobSchema.parse(input);
  data.company = cleanText(data.company);
  data.title = cleanText(data.title);
  data.description = cleanText(data.description);
  if (
    data.eligibility !== "Needs clarification" &&
    !data.eligibilityEvidence.trim()
  )
    throw new Error(
      "An eligibility decision needs quoted evidence from the listing.",
    );
  const u = new URL(data.url);
  ["utm_source", "utm_medium", "utm_campaign", "trk", "trackingId"].forEach(
    (k) => u.searchParams.delete(k),
  );
  u.hash = "";
  data.url = u.toString();
  const keys = [
    data.url,
    `${data.company.toLowerCase().trim()}|${data.title.toLowerCase().trim()}|${data.location.toLowerCase().trim()}`,
  ];
  for (const k of keys) {
    const id = s.key("job", k);
    if (id) return { job: s.get(id), duplicate: true };
  }
  return s.transaction(() => {
    const job = s.put("job", {
      ...data,
      state: "Discovered",
      lastChecked: now(),
    });
    keys.forEach((k) => s.unique("job", k, job.id));
    s.audit("job.created", job.id);
    return { job, duplicate: false };
  });
}
export const evaluate = evaluateMatch;
export function preparePacket(s: Store, id: string) {
  const j = s.get(id, "job");
  const existing = s.all("packet").find((p) => p.jobId === id);
  if (existing) return existing;
  const facts = s
    .all("memory")
    .filter((m) => m.type === "fact" && m.confirmed && m.scope === "career");
  const master = s.all("resume")[0];
  if (!facts.length && !master)
    throw new Error(
      "Upload your master resume first, or add confirmed career facts in Memory & profile.",
    );
  const roleCheck = evaluate(s, j);
  if (!roleCheck.roleRelevant)
    throw new Error(
      "This role is outside your backend/SDE-2 target. Choose a backend role or correct its details first.",
    );
  const ranked = facts.sort(
    (a, b) => overlap(b.text, j.description) - overlap(a.text, j.description),
  );
  const selected = ranked.slice(0, 18);
  const profile = s.setting("profile", { name: "Disha" });
  const resume = selected.length
    ? [profile.name, ...selected.map((f) => f.text)].join("\n\n")
    : master.text;
  const fit = evaluate(s, j);
  s.put("job", { ...j, state: "Evaluated", fit }, id);
  const packet = s.put("packet", {
    jobId: id,
    jobSnapshot: j,
    version: 1,
    sourceResumeId: master?.id || null,
    needsFactReview: !facts.length,
    resume,
    claims: selected.map((f) => ({ factId: f.id, text: f.text })),
    answers: [],
    coverLetter: "",
    missing: [
      "Confirm screening questions from the application form; add each answer below.",
    ],
    screeningReviewed: false,
    cost: "Unknown — check destination",
    state: facts.length ? "Draft ready" : "Needs input",
    approvalHash: null,
    fit,
    changeSummary: facts.length
      ? "Selected and reordered confirmed career facts by relevance. No factual claims added. Edit wording and explicitly confirm each changed claim before approval."
      : "Copied the uploaded master resume into an editable draft. Review the extracted facts before tailoring and approval.",
    history: [
      { state: facts.length ? "Draft ready" : "Needs input", at: now() },
    ],
  });
  return packet;
}
function overlap(a: string, b: string) {
  return (a.toLowerCase().match(/\w+/g) || []).filter(
    (w) => w.length > 3 && b.toLowerCase().includes(w),
  ).length;
}
export function validatePacket(s: Store, p: Row) {
  const facts = s
    .all("memory")
    .filter((m) => m.type === "fact" && m.confirmed && m.scope === "career");
  const name = s.setting("profile", { name: "Disha" }).name;
  const allowed = new Set([name, ...facts.map((f) => f.text.trim())]);
  const unsupported = p.resume
    .split("\n")
    .map((x: string) => x.trim())
    .filter((x: string) => x && !allowed.has(x));
  const missing = [
    ...(p.needsFactReview
      ? []
      : unsupported.map((x: string) => `Unconfirmed resume claim: ${x}`)),
    ...p.answers
      .filter((a: any) => !a.confirmed || !a.answer.trim())
      .map((a: any) => `Confirm answer: ${a.question}`),
  ];
  if (!p.screeningReviewed)
    missing.push(
      "Review the actual application form and confirm screening questions are complete.",
    );
  if (p.cost === "Unknown — check destination" || !p.cost.trim())
    missing.push(
      "Confirm the disclosed application cost (enter None if verified).",
    );
  if (!evaluate(s, p.jobSnapshot).eligible)
    missing.push(
      "Resolve backend role, location and seniority eligibility before approval.",
    );
  if (p.needsFactReview)
    missing.unshift("Review the extracted resume facts to unlock approval.");
  if (!p.resume.trim()) missing.push("Resume cannot be empty.");
  if (p.coverLetter.trim() && !p.coverConfirmed)
    missing.push("Review and confirm all cover-letter/proposal claims.");
  return { valid: missing.length === 0, issues: missing };
}
export function packetHash(p: Row) {
  return hash({
    job: p.jobSnapshot,
    resume: p.resume,
    answers: p.answers,
    coverLetter: p.coverLetter,
    cost: p.cost,
    version: p.version,
    screeningReviewed: p.screeningReviewed,
    coverConfirmed: p.coverConfirmed,
  });
}
export function editPacket(s: Store, id: string, input: unknown) {
  const p = s.get(id, "packet");
  if (["Submitted", "Submitting", "Submission uncertain"].includes(p.state))
    throw new Error("This packet is locked to preserve submission evidence.");
  const v = z
    .object({
      resume: z.string().min(1).max(30000),
      answers: z
        .array(
          z.object({
            question: z.string().min(1).max(2000),
            answer: z.string().max(5000),
            confirmed: z.boolean(),
          }),
        )
        .max(30),
      coverLetter: z.string().max(15000),
      coverConfirmed: z.boolean().default(false),
      screeningReviewed: z.boolean(),
      cost: z.string().max(300),
    })
    .parse(input);
  return s.put(
    "packet",
    {
      ...p,
      ...v,
      version: p.version + 1,
      state: "Draft ready",
      approvalHash: null,
    },
    id,
  );
}
export function transitionPacket(
  s: Store,
  id: string,
  action: string,
  evidence = "",
) {
  return s.transaction(() => {
    const p = s.get(id, "packet");
    let state = "";
    if (action === "review" && ["Draft ready", "Needs input"].includes(p.state))
      state = validatePacket(s, p).valid ? "Awaiting approval" : "Needs input";
    else if (action === "approve" && p.state === "Awaiting approval") {
      const v = validatePacket(s, p);
      if (!v.valid) throw new Error(v.issues.join("\n"));
      state = "Approved";
      p.approvalHash = packetHash(p);
      p.approvedAt = now();
    } else if (action === "handoff" && p.state === "Approved") {
      if (p.approvalHash !== packetHash(p) || !validatePacket(s, p).valid)
        throw new Error("Approval invalidated; review again.");
      state = "Manual handoff";
    } else if (
      action === "submitted" &&
      ["Manual handoff", "Submission uncertain"].includes(p.state)
    ) {
      if (!evidence.trim())
        throw new Error(
          "Enter a confirmation reference or receipt description.",
        );
      state = "Submitted";
      p.submissionEvidence = {
        source: "User reported",
        text: evidence,
        at: now(),
      };
    } else if (action === "uncertain" && p.state === "Manual handoff")
      state = "Submission uncertain";
    else if (
      action === "reject" &&
      !["Submitted", "Submitting"].includes(p.state)
    )
      state = "Rejected";
    else throw new Error(`Invalid transition from ${p.state}`);
    const out = s.put(
      "packet",
      { ...p, state, history: [...p.history, { state, at: now() }] },
      id,
    );
    s.audit(`packet.${action}`, id);
    if (state === "Rejected") {
      const n = s
        .all("packet")
        .filter(
          (x) =>
            x.state === "Rejected" &&
            x.jobSnapshot.employment === p.jobSnapshot.employment,
        ).length;
      if (
        n >= 3 &&
        !s
          .all("memory")
          .some(
            (m) => m.source === "rejection-pattern:" + p.jobSnapshot.employment,
          )
      )
        s.put("memory", {
          text: `You rejected ${n} ${p.jobSnapshot.employment} packets. Would you like to reduce their priority?`,
          type: "inference",
          scope: "career",
          confirmed: false,
          source: "rejection-pattern:" + p.jobSnapshot.employment,
          confidence: 0.6,
        });
    }
    return out;
  });
}
export async function resumePdf(text: string) {
  const doc = await PDFDocument.create();
  const fontPath =
    process.env.HOMER_PDF_FONT ||
    process.env.ASTRA_PDF_FONT ||
    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf";
  doc.registerFontkit(fontkit);
  const font = existsSync(fontPath)
    ? await doc.embedFont(readFileSync(fontPath), { subset: true })
    : await doc.embedFont(StandardFonts.Helvetica);
  const supported = new Set(font.getCharacterSet());
  for (const char of text)
    if (
      char !== "\n" &&
      char !== "\r" &&
      char !== "\t" &&
      !supported.has(char.codePointAt(0)!)
    )
      throw new Error(
        "Resume contains characters unavailable in the PDF font. Configure HOMER_PDF_FONT to a local Unicode TTF; text is never silently replaced.",
      );
  let page = doc.addPage([595, 842]),
    y = 790;
  const draw = (line: string) => {
    if (y < 55) {
      page = doc.addPage([595, 842]);
      y = 790;
    }
    page.drawText(line, {
      x: 55,
      y,
      size: 11,
      font,
      color: rgb(0.1, 0.16, 0.15),
    });
    y -= 17;
  };
  for (const raw of text.split("\n")) {
    let line = "";
    for (const word of raw
      .replaceAll("\t", "    ")
      .replaceAll("\r", "")
      .split(" ")) {
      if (
        font.widthOfTextAtSize(line + (line ? " " : "") + word, 11) > 485 &&
        line
      ) {
        draw(line);
        line = "";
      }
      for (const char of (line ? " " : "") + word) {
        if (font.widthOfTextAtSize(line + char, 11) > 485) {
          draw(line);
          line = "";
        }
        line += char;
      }
    }
    draw(line);
    y -= 3;
  }
  return doc.save();
}
export function invalidateCareerApprovals(s: Store) {
  for (const p of s.all("packet"))
    if (["Approved", "Awaiting approval", "Manual handoff"].includes(p.state))
      s.put("packet", { ...p, state: "Draft ready", approvalHash: null }, p.id);
}
