// Development-only contract. No production route registers a submission adapter.
import { Store, now } from "./db.js";
import { packetHash, validatePacket } from "./career.js";
export interface SubmissionAdapter {
  mode: "fixture";
  permitted: boolean;
  submit: (
    packet: unknown,
    idempotencyKey: string,
  ) => Promise<{ receipt: string }>;
  verify: (idempotencyKey: string) => Promise<{
    status: "submitted" | "not-found" | "unknown";
    receipt?: string;
  }>;
}
export async function submitWithFixture(
  s: Store,
  id: string,
  adapter: SubmissionAdapter,
) {
  if (adapter.mode !== "fixture" || !adapter.permitted)
    throw new Error("No verified permitted submission adapter is available.");
  const p = s.get(id, "packet");
  if (
    p.state !== "Approved" ||
    !p.approvalHash ||
    p.approvalHash !== packetHash(p) ||
    !validatePacket(s, p).valid
  )
    throw new Error("Exact packet approval is required.");
  s.put(
    "packet",
    { ...p, state: "Submitting", idempotencyKey: p.approvalHash },
    id,
  );
  try {
    const result = await adapter.submit(p, p.approvalHash);
    if (!result.receipt) throw new Error("No submission evidence");
    return s.put(
      "packet",
      {
        ...s.get(id),
        state: "Submitted",
        submissionEvidence: {
          source: "TEST FIXTURE ADAPTER",
          text: result.receipt,
          at: now(),
        },
      },
      id,
    );
  } catch {
    const uncertain = s.put(
      "packet",
      { ...s.get(id), state: "Submission uncertain" },
      id,
    );
    s.audit("submission.uncertain", id);
    return uncertain;
  }
}
export async function verifyFixture(
  s: Store,
  id: string,
  adapter: SubmissionAdapter,
) {
  const p = s.get(id, "packet");
  if (
    adapter.mode !== "fixture" ||
    !adapter.permitted ||
    p.state !== "Submission uncertain"
  )
    throw new Error("Verification unavailable");
  const result = await adapter.verify(p.idempotencyKey);
  if (result.status === "submitted" && result.receipt)
    return s.put(
      "packet",
      {
        ...p,
        state: "Submitted",
        submissionEvidence: {
          source: "TEST FIXTURE VERIFICATION",
          text: result.receipt,
          at: now(),
        },
      },
      id,
    );
  return p;
}
