import { Store, localDate, now } from "./db.js";
export const modules = [
  [
    "DSA",
    "Arrays, strings, hashing, binary search, two pointers",
    "Solve two sum with a hash map, then explain a sorted two-pointer approach.",
    "https://leetcode.com/problemset/",
    "Explain invariant, edge cases, O(n) time and O(n) space.",
  ],
  [
    "Coding fluency",
    "Linked lists, stacks, queues, trees, heaps",
    "Implement an LRU cache and test updates, eviction, and capacity one.",
    "https://docs.python.org/3/library/collections.html",
    "Explain operations and test boundaries.",
  ],
  [
    "DSA",
    "Graphs, recursion, backtracking, greedy, dynamic programming",
    "Solve shortest path in an unweighted graph; compare BFS with DFS.",
    "https://cp-algorithms.com/graph/breadth-first-search.html",
    "Explain visited state, correctness, and O(V+E).",
  ],
  [
    "Databases",
    "SQL, indexes, transactions, query analysis",
    "Write a top-three-per-team query and explain its EXPLAIN plan; discuss isolation anomalies.",
    "https://www.postgresql.org/docs/current/tutorial.html",
    "Use a window function and justify an index.",
  ],
  [
    "Networking and OS",
    "HTTP, networking, concurrency, operating systems",
    "Trace an HTTPS request from DNS to response and explain race conditions.",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
    "Cover DNS, TCP, TLS, HTTP, locks and deadlock.",
  ],
  [
    "Backend fundamentals",
    "API design, authentication, caching, queues, distributed systems",
    "Design an idempotent order API, retry policy and queue consumer.",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods",
    "Define idempotency, authorization, retries and failure recovery.",
  ],
  [
    "System design",
    "Reliability, observability, scaling, consistency",
    "Design a URL shortener with SLOs, metrics, capacity estimates and failure modes.",
    "https://sre.google/sre-book/table-of-contents/",
    "Discuss tradeoffs, data model, bottlenecks and consistency.",
  ],
  [
    "Communication",
    "System-design interviews and behavioral answers",
    "Draft a STAR answer using a confirmed project; explain one technical tradeoff aloud.",
    "https://www.google.com/about/careers/applications/how-we-hire",
    "Identify your actual contribution and avoid invented results.",
  ],
];
// Concrete follow-on exercises retain the core fundamentals after the baseline.
modules.push(
  [
    "DSA",
    "Binary search and monotonic predicates",
    "Find the first and last occurrence of a target, then solve minimum feasible capacity using binary search.",
    "https://leetcode.com/problemset/",
    "State loop boundaries and invariant; handle empty, absent and duplicate targets; derive O(log n).",
  ],
  [
    "Coding fluency",
    "Linked lists and pointer invariants",
    "Reverse a linked list iteratively and detect a cycle without extra storage.",
    "https://leetcode.com/problemset/",
    "Test zero, one and two nodes; explain pointer updates and O(n) time/O(1) space.",
  ],
  [
    "DSA",
    "Stacks, queues and monotonic stacks",
    "Implement a queue with two stacks and solve next greater element.",
    "https://docs.python.org/3/library/collections.html",
    "Explain amortized complexity and duplicate-element behavior.",
  ],
  [
    "DSA",
    "Trees and binary search trees",
    "Implement tree traversals, validate a BST and find lowest common ancestor.",
    "https://leetcode.com/problemset/",
    "Handle skewed trees and duplicate policies; compare recursion stack with iterative traversal.",
  ],
  [
    "DSA",
    "Heaps and top-k processing",
    "Merge k sorted streams and maintain the k largest elements from a stream.",
    "https://docs.python.org/3/library/heapq.html",
    "Explain heap size, O(n log k) time, stability and memory costs.",
  ],
  [
    "DSA",
    "Recursion and backtracking",
    "Generate unique subsets with duplicate inputs; solve a small constraint search with pruning.",
    "https://leetcode.com/problemset/",
    "Define state, choices, undo operation, base case and exponential output complexity.",
  ],
  [
    "DSA",
    "Greedy algorithms and correctness",
    "Select a maximum set of non-overlapping intervals, then construct a counterexample for an incorrect greedy rule.",
    "https://leetcode.com/problemset/",
    "Explain an exchange argument and sort/scan complexity.",
  ],
  [
    "DSA",
    "Dynamic programming foundations",
    "Solve coin change and longest increasing subsequence; derive states before coding.",
    "https://leetcode.com/problemset/",
    "Explain recurrence, initialization, unreachable states, time/space and reconstruction.",
  ],
  [
    "Databases",
    "Indexes and query analysis",
    "Create a small local schema, compare composite-index column order with EXPLAIN, and investigate a slow pagination query.",
    "https://www.postgresql.org/docs/current/using-explain.html",
    "Distinguish estimated from actual rows, selectivity, index scans and offset vs keyset pagination.",
  ],
  [
    "Databases",
    "Transactions and isolation",
    "Describe two concurrent transactions causing lost update; propose optimistic locking and a retry-safe transaction.",
    "https://www.postgresql.org/docs/current/transaction-iso.html",
    "Distinguish isolation levels, deadlocks, uniqueness constraints and retry boundaries.",
  ],
  [
    "Networking and OS",
    "Concurrency, processes and memory",
    "Explain processes vs threads; design a bounded producer-consumer queue and demonstrate a deadlock ordering.",
    "https://docs.python.org/3/library/threading.html",
    "Discuss mutual exclusion, condition variables, lock ordering and backpressure.",
  ],
  [
    "Backend fundamentals",
    "Authentication and API authorization",
    "Design login, token rotation and object-level authorization for a multi-tenant API.",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication",
    "Separate authentication from authorization; discuss expiry, revocation, CSRF and tenant isolation.",
  ],
  [
    "Backend fundamentals",
    "Caching, queues and distributed delivery",
    "Design cache invalidation for profiles and an idempotent consumer for at-least-once messages.",
    "https://sre.google/sre-book/table-of-contents/",
    "Handle stale data, poison messages, duplicate delivery, retries and durable idempotency.",
  ],
  [
    "System design",
    "Reliability, observability and consistency",
    "Design an order service with an SLO, error budget, tracing, alert thresholds and degraded-mode behavior.",
    "https://sre.google/sre-book/table-of-contents/",
    "Tie metrics to user impact; explain consistency tradeoffs, failure isolation and rollback.",
  ],
);
export const diagnostic = [
  {
    area: "DSA",
    question: "Which structure supports an O(n) two-sum scan?",
    choices: ["Hash map", "Sorted linked list", "Recursion only"],
    answer: 0,
  },
  {
    area: "Coding fluency",
    question: "What should a cache capacity-one test verify?",
    choices: ["Only startup", "Eviction and replacement", "Network latency"],
    answer: 1,
  },
  {
    area: "Backend fundamentals",
    question:
      "What prevents a retried payment request from creating a second operation?",
    choices: [
      "Longer timeout",
      "Idempotency key with durable result",
      "HTTP GET for all writes",
    ],
    answer: 1,
  },
  {
    area: "Databases",
    question: "Which can show whether PostgreSQL uses an index?",
    choices: ["EXPLAIN", "COMMIT", "VACUUM only"],
    answer: 0,
  },
  {
    area: "Networking and OS",
    question: "What protects a critical section between threads?",
    choices: ["DNS", "A mutex", "A larger HTTP payload"],
    answer: 1,
  },
  {
    area: "System design",
    question: "What should precede choosing databases for a new service?",
    choices: [
      "Pick the trendiest store",
      "Clarify requirements and scale",
      "Create ten services",
    ],
    answer: 1,
  },
  {
    area: "Communication",
    question: "What belongs in a truthful behavioral answer?",
    choices: [
      "A team result claimed as yours",
      "Only technologies",
      "Your contribution, evidence and reflection",
    ],
    answer: 2,
  },
];
export function curriculum(s: Store) {
  if (s.all("curriculum").length) return s.all("curriculum");
  return modules.map((m, i) =>
    s.put("curriculum", {
      order: i,
      area: m[0],
      topic: m[1],
      exercise: m[2],
      material: m[3],
      criteria: m[4],
      minutes: 45,
      active: true,
    }),
  );
}
export function planToday(
  s: Store,
  date = localDate(
    new Date(),
    s.setting("profile", { timezone: "Asia/Kolkata" }).timezone,
  ),
) {
  const existing = s.all("study").filter((t) => t.date === date);
  if (existing.length) return existing;
  const p = s.setting("profile", { schedule: [150, 75, 75, 75, 75, 60, 180] });
  const weekday = new Date(date + "T12:00:00Z").getUTCDay();
  const modules = curriculum(s)
    .filter((m) => m.active)
    .sort((a, b) => a.order - b.order);
  if (!modules.length) return [];
  const attempts = s.all("attempt");
  const diagnostic = s.all("diagnostic")[0];
  const module = modules
    .map((m) => ({
      m,
      score:
        attempts.filter((a) => a.moduleId === m.id).length * 10 +
        (diagnostic?.scores?.[m.area] || 0),
    }))
    .sort((a, b) => a.score - b.score)[0].m;
  const overdue = s
    .all("study")
    .filter((t) => t.state === "planned" && t.date < date);
  overdue.forEach((t) => s.put("study", { ...t, state: "deferred" }, t.id));
  const revision = attempts
    .filter(
      (a) =>
        a.revisionDate <= date &&
        !s.all("study").some((t) => t.revisionOf === a.id),
    )
    .sort((a, b) => a.revisionDate.localeCompare(b.revisionDate))[0];
  const chosen = revision ? s.get(revision.moduleId, "curriculum") : module;
  return [
    s.put("study", {
      date,
      moduleId: chosen.id,
      topic: chosen.topic,
      objective:
        weekday === 5
          ? "Timed test and review"
          : revision
            ? "Spaced revision"
            : chosen.exercise,
      material: chosen.material,
      criteria: chosen.criteria,
      minutes: p.schedule[weekday],
      state: "planned",
      revisionOf: revision?.id || null,
      assessment:
        weekday === 5
          ? "Timed self-assessment with mistake review"
          : "Explain solution and record rubric",
      revisionDate: date,
      hints: 0,
      created: now(),
    }),
  ];
}
export function finishStudy(
  s: Store,
  id: string,
  data: {
    correctness: number;
    minutes: number;
    hints: number;
    complexity: number;
    explanation: number;
    notes: string;
    answer: string;
  },
) {
  const task = s.get(id, "study");
  if (task.state === "completed")
    throw new Error("This attempt is already recorded.");
  const old = s.all("attempt").filter((a) => a.moduleId === task.moduleId);
  const days =
    data.correctness >= 80 && data.explanation >= 3
      ? Math.min(30, [1, 3, 7, 14, 30][Math.min(old.length + 1, 4)])
      : 1;
  const revisionDate = localDate(
    new Date(Date.now() + days * 86400000),
    s.setting("profile", { timezone: "Asia/Kolkata" }).timezone,
  );
  return s.transaction(() => {
    const attempt = s.put("attempt", {
      ...data,
      moduleId: task.moduleId,
      taskId: id,
      revisionDate,
      assessmentSource: "User self-assessment",
      retention: old.length > 0,
    });
    s.put("study", { ...task, state: "completed", revisionDate }, id);
    if (data.correctness < 80)
      s.put("mistake", {
        moduleId: task.moduleId,
        notes: data.notes || "Review this attempt",
        attemptId: attempt.id,
        revisionDate,
      });
    return attempt;
  });
}
export function jobElectives(s: Store) {
  const jobs = s
    .all("job")
    .filter(
      (j) =>
        j.eligibility !== "Needs clarification" &&
        j.eligibility !== "Ineligible",
    );
  return {
    generatedAt: now(),
    sources: jobs.slice(0, 15).map((j) => ({
      title: j.title,
      url: j.url,
      checked: j.lastChecked,
      requirements: j.requirements || j.description.slice(0, 500),
    })),
    note: "Recent saved eligible listings only. Add elective modules after reviewing these requirements; core modules are retained.",
  };
}
