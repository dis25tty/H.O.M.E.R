# Verification record — 2026-09-10 / rechecked 2026-09-11

Latest minimal-home update: build, typecheck and lint passed; 41 core and five isolated browser tests passed. Added checks for database-based daily updates, model-driven homecoming despite legacy check-in state, encrypted Desktop OAuth JSON validation/read-only PKCE, the collapsed dashboard, Gmail guidance and a local-recognition wake-phrase fixture. Desktop and mobile screenshots inspected. Actual Ollama homecoming prompt returned in 9.9 seconds. Chrome exposed a downloadable English speech pack; physical microphone recognition and iPhone voice are not verified. No audio was captured by tests. Three manually reviewed job findings were saved with provenance; Gmail remains unconnected. See JOB_SCAN_2026-09-11.md for source coverage and freshness.

Live home check: the daily-update button called the real local model and rendered a response using 46 backend candidates, one pending packet and a planned study session. The initial response repeated prompt formatting language; the narration prompt was tightened to address Disha directly and distinguish unconfirmed eligibility. Portrait Chrome at 390px showed no document overflow, both before and after a response. A desktop-to-mobile test screenshot clipped during resize, so the actual portrait page was checked separately. Voice-pack installation and microphone permission were not performed automatically.

HOMER rename: rebuilt, typechecked and linted; all 38 core and three browser checks passed. Existing data and backup identifiers were preserved. The running application was restarted with its new name.

## Job workflow repair and visual redesign — latest 2026-09-11

- Production build, TypeScript and ESLint passed after the matching/packet/chat changes.
- Core regression suite: 38 tests. New coverage rejects worldwide office/sales/marketing/writing/support roles, matches uploaded backend skills without retyping, confirms exact extracted statements into pending packets, filters unrelated API rows, respects career corrections, orders simultaneous chat messages, and resolves sourced-role seniority through explicit evidence.
- Isolated browser suite: three workflows covering the existing principal flows, HTTP protections, and uploaded-resume → backend radar → Prepare packet → in-place fact confirmation → Draft ready → readable chat cards. It also verifies excluded office jobs and user-before-assistant ordering.
- Desktop, 390px mobile, opportunity radar and chat screenshots were inspected. Test data stays in temporary stores; no production resume facts were confirmed by tests.
- Public discovery was checked live: Jobicy 100 rows, Arbeitnow 250, Postman 63, Razorpay 22, Atlan 8, Level AI 19, Linear 30. Backend filtering added 42 jobs across those sources. Remotive's previous 18-row import was cached under its six-hour limit. Company endpoints that initially returned 404 were corrected using official career-board links; their corrected reads succeeded.
- Production health check: uploaded resume retained; 60 saved jobs, 43 backend candidates, zero fully confirmed eligibility matches; all eight configured source statuses checked; no failed background tasks. Gmail remains disconnected.
- The new local AI role-brief API generated and saved a 1,997-character brief for a saved Level AI backend listing in 34.2 seconds. The resume and model request stayed on the Mac. This checks integration and persistence, not automatic truthfulness of model claims; role briefs are labeled suggestions for review.
- At Disha's request, a live Chrome check opened the actual local app, prepared a real editable packet, and exercised the saved-job query. Backend cards rendered, the packet remained Needs input for resume-fact review, and the saved local AI brief was present. No facts were confirmed and no application approved/submitted. The live-check script is explicitly manual and reuses existing drafts/results.

Earlier baseline evidence follows for historical context.

Host: Apple M4, 16 GiB RAM, macOS, Node 26.8.1. All test records are explicitly labeled fixtures in temporary databases, separate from `private/`. No recruiter contact, email sending, job submission, paid service, credit purchase, or money movement occurred.

## Checks

- TypeScript strict type check: passed.
- ESLint: passed.
- Vite production build: passed.
- npm dependency audit during installation: zero reported vulnerabilities (281 packages at that point).
- Core tests: **31 passed**, rechecked 2026-09-11. Covers empty real database, job and transaction deduplication, decimal handling, currency separation, refunds/reversals/transfer/repayment treatment, unreviewed exclusion, timezone boundaries, unsupported resume claims, content-bound approvals, invalidated approvals, manual receipts, duplicate/uncertain submissions, model/import tool denial, memory deletion, worker recovery/retry/pause, spaced revision, quiet/reminder limits, token authenticated encryption, blocked private destinations, selectable PDF and authenticated backup restoration.
- Gmail fixture adapter: initial pages, persistent next-page token, baseline/history sync, expired history fallback, sender filter, duplicate emails, atomic transaction creation and prompt-injection inertness. Live OAuth needs Disha's own credentials/consent.
- Browser principal workflow: master resume TXT upload, confirmed career fact, manual job, generated packet, screening/cost review, exact approval, ledger entry/review, learning plan, journal, spending tool conversation and Settings.
- Browser HTTP checks: missing CSRF denied; invalid Host denied.
- Desktop (1440 px) and iPhone-sized (390 px) screenshots inspected. Mobile layout is responsive; private remote phone access itself is not configured.

## Actual local AI smoke test

Ollama 0.33.3 and `llama3.1:8b-instruct-q4_K_M` were found installed/running during the session. No new model was downloaded. A small synthetic 16-token response took about 1.17 seconds warm (~20.8 generated tokens/second). HOMER's structured companion prompt took about 11.0 seconds in the 2026-09-11 smoke test; it returned one relevant question with no tool call. Career drafting returned a short letter grounded in two labeled synthetic facts. These are narrow functionality checks, not a resume-truth or broad intelligence benchmark.

The first structured prompt selected an unrelated read-only job tool for a conversational request. Fixed by restricting the schema's allowed tool names according to the user's module intent and checking that list again on the server. Model output never directly grants local/external action permissions. AI drafts remain unconfirmed until reviewed.

## Limitations of evidence

Gmail token lifecycle and inbox synchronization have not been tested with Disha's account. Remotive's adapter has fixture coverage; live source availability may change. iPhone automations and speech are not enabled/tested. Code grading is self-assessed; there is no execution sandbox. Automated external application adapters are test-only. Real resume truth requires Disha's uploaded resume and explicit review.
