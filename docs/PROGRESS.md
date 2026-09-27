# HOMER implementation record

2026-09-11 naming correction: Disha named the assistant **HOMER**. Updated interface, hologram initial, page title, local AI identity, downloads, package metadata and setup documentation. Existing database, credentials, chat history and backup format remain intact. `HOMER_*` configuration takes precedence, with legacy `ASTRA_*` support.

## Current handoff — job matching and interface repair, 2026-09-11

- Disha's PDF resume is uploaded. No extracted career facts were automatically confirmed. Her current target is backend SDE-2 in India, worldwide remote roles and explicitly sponsored opportunities.
- Replaced location-only recommendations with separate backend-domain, seniority, geography and deadline checks. Unrelated legacy records remain in Excluded roles; new connectors filter unrelated results before insertion. Confirmed career corrections take precedence over raw extraction. Generic/senior levels can be reviewed with quoted evidence in job details, without changing the source or title.
- Prepare packet now opens an editable Needs input draft from the uploaded resume. Its review button opens exact extracted statements for explicit confirmation; confirmed statements create scoped career facts and update pending drafts. Approval validation remains mandatory. AI drafting and selectable PDF downloads remain connected to packets.
- Chat renders actionable job cards, spending totals and local-action summaries instead of JSON. Equal-timestamp messages retain insertion order. Local model career context is bounded and excludes financial/journal records. Analyze fit saves a local AI role brief.
- Added Jobicy, Arbeitnow, Greenhouse, Lever and Ashby public connectors alongside Remotive. Default boards: Postman, Razorpay, Atlan, Level AI and Linear. Persistent scan tasks, bounded requests, independent source errors, cached results, original links and configurable board slugs are implemented. Restricted portals have focused search links and alert/manual intake, not unrestricted scraping.
- Live public discovery added 42 backend roles, leaving 60 total saved jobs: 43 backend candidates and 17 excluded legacy roles. All eight configured source statuses were checked (Remotive reused its recent import). None of the 43 was labeled fully eligible; location/seniority review is still needed. No applications, recruiter contacts or paid actions occurred.
- Rebuilt the interface as a dark command center with animated local core, command input, profile-based briefing, opportunity radar, source status and readable chat cards. Desktop and narrow-screen layouts inspected; reduced-motion preferences are respected.
- Production app restarted on http://127.0.0.1:4317 with existing private data preserved. Ollama generated and saved a real Level AI backend-role brief locally in 34.2 seconds. Resume fact confirmation and Gmail OAuth remain user setup steps.
- Validation results are in VERIFICATION.md. Immediate user step: refresh HOMER, then Memory & profile → Review & confirm resume facts. Future work remains the explicitly unsupported capabilities below; this repair does not claim every portal or automatic application submission is available.

The sections below preserve the earlier implementation history; their original resume/setup status is superseded by this handoff.

2026-09-10: Repository inspected: no existing application, data or repository instructions; existing `.vscode` and `.venv` preserved. Host: macOS Apple M4, 16 GiB, Node 26.8.1. No resume supplied. No employment, education or skills fabricated.

Decisions: one TypeScript Express/React application; node:sqlite migrations; private uploads; durable SQLite worker in same process; localhost only; no required paid services. Deterministic state, eligibility, financial arithmetic and permissions. Restricted platforms use alerts/manual handoff. No production submission adapter enabled.

Implemented slices:

1. Profile, scoped memory, PDF/TXT extraction, explicit fact confirmation, structured job entry, relevant fact selection, packet editing, Unicode selectable PDF, screening answers, review/approval and invalidation.
2. Gmail Desktop OAuth/PKCE, encrypted refresh storage, sender/category filters, bounded pagination, persistent checkpoints/history baseline, atomic email/transaction events, restart/retry controls, conservative classification, reviewable job and application-update association.
3. Decimal-safe money ledger, review, duplicate controls, refunds/reversals/transfer/repayment distinction, merchant rules, imports, breakdown charts, period selection, budgets, recurring candidates, savings calculations and chat queries.
4. Baseline diagnostic, editable core curriculum, configurable schedule, bounded daily planning, timer, progressive hints, self-assessed attempt rubric, mistakes, revisions and saved-job requirements.
5. Companion check-ins, quiet hours/snooze/limits, journal/reflection, chat history controls, typed/audited tools, model proposal validation and explicit local-change confirmation.
6. Remotive public API with attribution/rate spacing, test-only submission reconciliation contract, encrypted backup/restore, local security controls, phone/voice limits and setup documentation.

Verification: core suite and desktop/mobile browser flows are running against isolated labeled fixtures. No emails, recruiter contacts, applications, purchases or platform credits were used. See VERIFICATION.md for final results.

Remaining external dependencies: Disha's resume and confirmation; her Google OAuth client/account consent; local model availability/benchmark; actual iPhone Shortcuts test if desired. Further product depth: richer curated exercises/automatic isolated grading, per-platform approved submission adapters after permission verification, OCR/DOCX, authenticated private phone access and optional speech. These are not presented as working live features.

## Verified handoff — 2026-09-11

- Production build, strict type check and ESLint passed on the latest source.
- All 31 core tests passed, plus both isolated Playwright browser tests.
- Existing Ollama 0.33.3 / Llama 3.1 8B Q4_K_M is connected and tested with synthetic companion and career drafting prompts. Final structured conversation took 11.0 seconds and correctly chose no tool for a general conversation. The model is the configured default and local AI starts enabled on this Mac.
- HOMER started on http://127.0.0.1:4317 with the real, initially empty private store; the background worker is running. Test data was kept in temporary stores.
- Core curriculum contains 22 concrete modules plus timed mock-interview creation. Code execution remains disabled; scoring is self-assessed.
- AI resume rewriting preserves fact references, rejects unknown sources/changed numbers, and requires confirmation of changed wording before approval. Career prompts are bounded and exclude money/journal data.
- Gmail still requires Disha's OAuth credentials and consent; her resume/facts still need upload/confirmation. No real applications were submitted. Voice/iPhone integration and sandboxed automatic grading remain unsupported in this version.

## Minimal AI home, Gmail setup and recent-job check — 2026-09-11

Implemented AmbientHome and local-only optional speech in `src/client/ambient.tsx`, replacing the landing dashboard with an orb and direct conversation. Existing Today workflows remain in a collapsed details panel. Added `daily.summary`, natural local-model homecoming/low-energy handling, bounded conversation context and wake-prefix normalization. Added an encrypted Desktop OAuth JSON configuration path and step-by-step Gmail setup panel. Gmail remains disconnected until Disha creates her Google client and authorizes through Google.

Jobs now show posting/checked dates and a newest-posting-date sort. Rechecked available sources; Jobicy fetched again and returned no new backend rows, while six-hour sources reused their cached results. Manually researched and saved two dated Upwork projects and one Akamai listing, with explicit manual-review sources and eligibility caveats. No unrestricted portal crawler added. See JOB_SCAN_2026-09-11.md.

Build/type/lint and 41 core tests passed. Five browser tests passed, including home daily summary, Gmail guidance and a synthetic on-device wake-phrase path. Actual Ollama homecoming reply took 9.9 seconds on this Mac. Real microphone accuracy and iPhone support remain device tests; Chrome exposed a downloadable local English pack. No audio was collected during testing, no OAuth authorization performed and no external messages/applications sent.
