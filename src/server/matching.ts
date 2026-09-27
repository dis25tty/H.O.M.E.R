import { Store, localDate, type Row } from "./db.js";
export function cleanText(value: unknown) {
  let text = String(value ?? "");
  const entities: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    ndash: "–",
    mdash: "—",
    rsquo: "’",
    lsquo: "‘",
    ldquo: "“",
    rdquo: "”",
    bull: "•",
    hellip: "…",
    euro: "€",
    pound: "£",
  };
  for (let i = 0; i < 3; i++)
    text = text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, key: string) => {
      if (key.startsWith("#")) {
        const code =
          key[1].toLowerCase() === "x"
            ? parseInt(key.slice(2), 16)
            : parseInt(key.slice(1), 10);
        return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
      }
      return entities[key.toLowerCase()] ?? all;
    });
  return text
    .replace(
      /<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi,
      "",
    )
    .replace(/<(?:br\s*\/?|\/p|\/div|\/li|\/h\d)>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/[\t ]+/g, " ")
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    .trim();
}
const skills: Record<string, RegExp> = {
  TypeScript: /\btypescript\b/i,
  JavaScript: /\bjavascript\b/i,
  "Node.js": /\bnode(?:\.js|js)?\b/i,
  Python: /\bpython\b/i,
  Java: /\bjava\b/i,
  Go: /\bgolang\b|\bgo (?:language|developer|engineer)\b/i,
  PostgreSQL: /\bpostgre(?:sql|s)\b/i,
  SQL: /\bsql\b/i,
  MySQL: /\bmysql\b/i,
  Redis: /\bredis\b/i,
  Kafka: /\bkafka\b/i,
  MongoDB: /\bmongodb\b/i,
  GraphQL: /\bgraphql\b/i,
  "REST APIs": /\brest(?:ful)?\b/i,
  Docker: /\bdocker\b/i,
  Kubernetes: /\bkubernetes\b|\bk8s\b/i,
  AWS: /\baws\b|amazon web services/i,
  GCP: /\bgcp\b|google cloud/i,
  Microservices: /\bmicroservices?\b/i,
  "Distributed systems": /\bdistributed (?:systems?|backend|architecture)\b/i,
  Spring: /\bspring\b/i,
  React: /\breact(?:\.js)?\b/i,
  ".NET": /\.net\b|\bc#\b/i,
  Ruby: /\bruby\b|\brails\b/i,
  PHP: /\bphp\b|\blaravel\b/i,
};
export function extractSkills(text: string) {
  return Object.entries(skills)
    .filter(([, re]) => re.test(text))
    .map(([name]) => name);
}
export function roleFit(job: { title: string; description?: string }) {
  const title = cleanText(job.title);
  const desc = cleanText(job.description || "");
  const excluded =
    /\b(marketing|sales|writer|copywriter|office assistant|administrative|customer success|service desk|support (?:engineer|specialist)|recruiter|content|qa|quality assurance|devops|data engineer|data scientist|designer)\b/i.test(
      title,
    );
  let domain: "backend" | "adjacent" | "unrelated" = "unrelated";
  if (!excluded) {
    if (
      /back[- ]?end|server[- ]?side|\b(?:node(?:\.js|js)?|java|golang|python|api)\s+(?:software\s+)?(?:engineer|developer)\b/i.test(
        title,
      )
    )
      domain = "backend";
    else if (/full[- ]?stack|platform engineer/i.test(title))
      domain = "adjacent";
    else if (
      /software (?:engineer|developer)|software development engineer|\bsde\b/i.test(
        title,
      )
    ) {
      const signals =
        desc.match(
          /\b(?:api|backend|microservices|server-side|distributed systems|database)\b/gi,
        ) || [];
      domain =
        new Set(signals.map((x) => x.toLowerCase())).size >= 2
          ? "backend"
          : "adjacent";
    }
  }
  const rejectedLevel =
    /\b(intern|internship|junior|graduate|principal|staff|director|head|manager|lead)\b|\bsde\s*(?:i|1)\b(?!i)|engineer\s*(?:i|1)\b(?!i)/i.test(
      title,
    );
  const exactLevel =
    /\bsde\s*(?:ii|2)\b|engineer\s*(?:ii|2)\b|mid[- ]?level|intermediate/i.test(
      title,
    );
  const senior = /\bsenior|\bsr\.?\b/i.test(title);
  const level = rejectedLevel
    ? "outside target"
    : exactLevel
      ? "SDE-2"
      : senior
        ? "Senior — review level"
        : "Level needs review";
  return {
    domain,
    level,
    relevant: domain === "backend" && !rejectedLevel,
    reason: excluded
      ? "Different career domain"
      : domain === "unrelated"
        ? "No backend engineering evidence in the role"
        : rejectedLevel
          ? "Seniority outside your SDE-2 target"
          : domain === "adjacent"
            ? "Adjacent software role; backend focus is not established"
            : senior
              ? "Backend role; check whether seniority matches SDE-2"
              : "Backend engineering role",
  };
}
export function careerEvidence(s: Store) {
  const confirmed = s
    .all("memory")
    .filter((m) => m.type === "fact" && m.confirmed && m.scope === "career");
  const resume = s.all("resume")[0];
  const text = confirmed.length
    ? confirmed.map((f) => f.text).join("\n")
    : resume?.text || "";
  return {
    skills: extractSkills(text),
    confirmedSkills: extractSkills(confirmed.map((m) => m.text).join("\n")),
    source: confirmed.length
      ? "Confirmed career facts"
      : resume
        ? "Uploaded resume"
        : "No career evidence yet",
    needsConfirmation: !confirmed.length,
    hasResume: !!resume,
  };
}
export function evaluateMatch(s: Store, job: any) {
  const role = roleFit(job),
    profile = careerEvidence(s);
  const required = extractSkills(
    (job.requirements || "") + " " + (job.description || ""),
  );
  const matched = required.filter((w) => profile.skills.includes(w));
  const gaps = required.filter((w) => !profile.skills.includes(w));
  const geoConfirmed = !["Needs clarification", "Ineligible"].includes(
    job.eligibility,
  );
  const expired = !!job.deadline && job.deadline.slice(0, 10) < localDate();
  const prohibited =
    /\b(?:US|USA|United States|EU|European Union|UK) (?:citizens? only|residents? only)|must (?:be based|reside|live) in (?:the )?(?:US|USA|United States|UK)|remote[ ,:-]+(?:US|USA|United States|Europe)[ -]only/i.test(
      job.description || "",
    );
  const seniorityClear = role.level === "SDE-2" || !!job.levelEvidence?.trim();
  const eligible =
    role.relevant && geoConfirmed && !expired && !prohibited && seniorityClear;
  const priority =
    job.eligibility === "India / worldwide confirmed"
      ? job.employment === "Full-time"
        ? 1
        : 2
      : job.eligibility === "Sponsorship confirmed"
        ? 3
        : 4;
  const reasons = [
    role.reason,
    ...(!geoConfirmed ? ["Location or sponsorship needs confirmation"] : []),
    ...(prohibited
      ? ["Explicit location restriction conflicts with India eligibility"]
      : []),
    ...(expired ? ["Application deadline has passed"] : []),
    ...(!seniorityClear ? ["Confirm experience/seniority requirements"] : []),
  ];
  const rank =
    (role.relevant ? 100 : role.domain === "adjacent" ? 20 : 0) +
    (geoConfirmed ? 20 : 0) +
    (role.level === "SDE-2" ? 15 : 0) +
    matched.length * 3 -
    priority;
  return {
    eligible,
    locationEligible: geoConfirmed && !prohibited,
    roleRelevant: role.relevant,
    domain: role.domain,
    level: role.level,
    priority: eligible ? priority : role.relevant ? 5 : 9,
    rank,
    score:
      required.length && profile.skills.length
        ? Math.round((matched.length / required.length) * 100)
        : null,
    matched,
    gaps,
    profileSource: profile.source,
    needsFactConfirmation: profile.needsConfirmation,
    evidence:
      job.eligibilityEvidence ||
      "India eligibility or explicit sponsorship is not confirmed.",
    reasons,
    label: !role.relevant
      ? "Outside target"
      : eligible
        ? "Backend match"
        : "Backend · review eligibility",
    note: "Resume skill overlap is not a hiring probability. Geography, domain, seniority and required experience are separate checks.",
  };
}
export function matchingJobs(
  s: Store,
): (Row & { fit: ReturnType<typeof evaluateMatch> })[] {
  return s
    .all("job")
    .map((j) => ({ ...j, fit: evaluateMatch(s, j) }))
    .sort((a, b) => b.fit.rank - a.fit.rank);
}
