import { z } from "zod";
import { Store, hash } from "./db.js";
import { invalidateCareerApprovals } from "./career.js";
export function resumeCandidates(s: Store, id: string) {
  const resume = s.get(id, "resume");
  const lines = resume.text
    .replace(/--\s*\d+ of \d+\s*--/g, "")
    .split("\n")
    .map((text: string) => text.trim())
    .filter(Boolean);
  return lines.map((text: string, index: number) => ({
    id: hash([id, index, text]).slice(0, 20),
    text,
    source: "Master resume: " + resume.name,
  }));
}
export function confirmResume(s: Store, id: string, input: unknown) {
  const v = z.object({ ids: z.array(z.string()).min(1).max(150) }).parse(input);
  const candidates = resumeCandidates(s, id);
  const selected = candidates.filter((c: any) => v.ids.includes(c.id));
  if (selected.length !== new Set(v.ids).size)
    throw new Error("Resume facts changed. Reopen the review.");
  return s.transaction(() => {
    for (const c of selected) {
      if (
        !s
          .all("memory")
          .some(
            (m) =>
              m.type === "fact" && m.scope === "career" && m.text === c.text,
          )
      )
        s.put("memory", {
          text: c.text,
          type: "fact",
          scope: "career",
          confirmed: true,
          source: c.source,
          confidence: 1,
          sourceResumeId: id,
          expiresAt: "",
        });
    }
    invalidateCareerApprovals(s);
    const profile = s.setting("profile", { name: "Disha" });
    for (const p of s
      .all("packet")
      .filter((p) => p.sourceResumeId === id && p.needsFactReview)) {
      const facts = s
        .all("memory")
        .filter((m) => m.sourceResumeId === id && m.confirmed);
      s.put(
        "packet",
        {
          ...p,
          resume: [profile.name, ...selected.map((c: any) => c.text)].join(
            "\n\n",
          ),
          claims: facts.map((m) => ({ factId: m.id, text: m.text })),
          needsFactReview: false,
          version: p.version + 1,
          state: "Draft ready",
          changeSummary:
            "Included the statements you explicitly confirmed from your uploaded resume. No new factual claims added.",
          history: [
            ...p.history,
            { state: "Draft ready", at: new Date().toISOString() },
          ],
          approvalHash: null,
        },
        p.id,
      );
    }
    s.audit("resume.facts-confirmed", id);
    return { confirmed: selected.length };
  });
}
