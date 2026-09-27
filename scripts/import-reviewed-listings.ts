// One-time human-reviewed web findings from 2026-09-11; not an automated portal connector.
import { Store } from "../src/server/db.js";
import { addJob } from "../src/server/career.js";
const s = new Store();
try {
  const listings = [
    {
      company: "Upwork client (name not disclosed)",
      title: "Node.js Backend Developer for Quick API & Backend Fixes",
      url: "https://www.upwork.com/freelance-jobs/apply/Node-Backend-Developer-for-Quick-API-Backend-Fixes_~022097776231905147493/",
      description:
        "Manually reviewed public listing, 11 September 2026. Existing Node.js/Express service needs API response fixes, payment webhook repairs and PostgreSQL query improvements. Stack includes TypeScript/JavaScript and Redis. Expert-level freelance project. Check the full original specification and proposal costs before applying.",
      salary: "USD 300 fixed project budget",
      currency: "USD",
      payPeriod: "Fixed project",
      requirements:
        "Node.js, Express, PostgreSQL, Redis, TypeScript; expert level requires review",
      source: "Upwork · manually reviewed",
      postingDate: "2026-09-09",
      location: "Worldwide",
      employment: "Freelance",
      eligibility: "India / worldwide confirmed",
      eligibilityEvidence: "Worldwide",
    },
    {
      company: "FIDgate (Upwork listing)",
      title: "Backend Development for FIDgate Website",
      url: "https://www.upwork.com/freelance-jobs/apply/Backend-Development-for-FIDgate-Website_~022097768475092919901/",
      description:
        "Manually reviewed public listing, 11 September 2026. Build a Next.js backend/CMS with secure administration, multilingual content, scheduled publishing and lead-management APIs. Includes documentation and handover. Estimated 2–4 weeks; substantial scope needs clarification against the budget.",
      salary: "USD 1,000 fixed project budget",
      currency: "USD",
      payPeriod: "Fixed project",
      requirements:
        "Next.js, backend APIs, authentication, CMS, scheduled publishing",
      source: "Upwork · manually reviewed",
      postingDate: "2026-09-09",
      location: "Worldwide",
      employment: "Freelance",
      eligibility: "India / worldwide confirmed",
      eligibilityEvidence: "Worldwide",
    },
    {
      company: "Akamai Technologies",
      title:
        "Software Engineer II - Backend Engineering (AI & Agentic Platforms)",
      url: "https://builtinmumbai.in/job/software-engineer-ii-backend-engineering-ai-agentic-platforms/11039644",
      description:
        "Manually reviewed Built In listing, 11 September 2026. Backend services for AI enablement, Python services, MCP integration and API authorization/governance. Requires 3–5 years of backend experience and a relevant degree; compare against verified resume dates before treating as eligible. Board advertises remote hiring in India. Reconfirm opening and date with employer.",
      requirements:
        "3–5 years backend experience; Python; REST/GraphQL; OAuth2/OIDC/JWT; microservices; Kafka/Redis; Docker/Kubernetes exposure",
      postingDate: "2026-09-10",
      source: "Built In · manually reviewed",
      location: "Remote in India (board statement)",
      eligibility: "Needs clarification",
      eligibilityEvidence:
        "Board lists Hiring Remotely in India; required 3–5 years and employer availability remain to verify.",
    },
  ];
  for (const j of listings) {
    const r = addJob(s, j);
    console.log(JSON.stringify({ title: r.job.title, duplicate: r.duplicate }));
  }
} finally {
  s.close();
}
