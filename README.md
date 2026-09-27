# HOMER

Renamed from ASTRA at Disha's request. Existing records and backups remain compatible. New configuration uses `HOMER_*`; legacy `ASTRA_*` environment variables still work. The internal `astra.sqlite` filename, credential-key default and backup signature are retained to keep existing data readable.

A single-user personal assistant for Disha, running on her own computer. TypeScript + React + Express + SQLite, private resume storage, and a persistent worker in one process. No mandatory paid AI API, subscription, hosting, domain, or managed database.

**This is a working local application with explicit setup dependencies and limitations, not a claim that every integration is live.** Disha's resume is uploaded and public job discovery has run; extracted career facts still need her review. Gmail needs account setup. Fresh installations start with no fabricated activity. Automated external applications are not enabled.

## Start

Detected development/target host: Apple M4, 16 GiB RAM, macOS, Node 26.8.1. Use Node 24.12+ or 26 (built-in `node:sqlite` required).

```sh
npm install
npm run build
npm start
```

Open **http://127.0.0.1:4317**. Keep the terminal process running. `Ctrl+C` stops it. SQLite migrations apply at startup. The worker starts with the server; no Redis, separate daemon, cloud service, or open chat is required. After changes, rebuild before starting to serve the updated UI. For Vite development with an existing build, run `npm run dev` (development mode is selected explicitly).

Default data is in `./private`, ignored by Git. The directory is mode 0700 and files 0600. Do not sync this folder to a public/shared cloud directory. Optional environment settings go in `.env` (copy `.env.example`, edit locally). Never paste credentials into a chat.

The application binds to **127.0.0.1 only**. Host validation, same-origin checks, a per-process CSRF token, HTML-as-text rendering, upload limits, and a restrictive content security policy protect browser access. It is not a multi-user authenticated service. Processes running as your OS account can access your files; protect the Mac account and enable FileVault.

## First useful workflow

1. Memory & profile → upload a selectable-text PDF or UTF-8 `.txt` master resume (5 MB maximum). Review extraction. Scanned PDFs and DOCX are not supported; export selectable text first.
2. Choose **Review & confirm resume facts**. Check the extracted statements, especially dates and PDF column associations, select accurate statements, and explicitly confirm. Correct wording in Memory & profile. Confirmed corrections take precedence over uploaded extraction for matching.
3. Jobs → **Search all sources** scans the configured public feeds and company boards through a persistent task. **Connected radar** shows each source's status, focused portal searches, and configurable company boards. Manual entry remains available. “Remote” is never enough to establish India eligibility.
4. **Prepare packet** opens an editable draft even before fact review, with an in-place review step. Once facts are confirmed, HOMER selects relevant facts. **Analyze fit** asks the local model for a career-only role brief. Edit the resume, screening answers, and optional cover letter. A rewritten paragraph must be confirmed as a career fact before approval; AI output does not bypass validation.
5. Review the actual destination form, enter its questions and truthful answers, confirm cost, and save. Validate → Awaiting approval → Approve the exact packet → Manual handoff.
6. Download the saved selectable-text resume PDF and the full packet JSON. Submit yourself on the destination. Record your receipt/reference as **user-reported** evidence. If the site times out, record Submission uncertain and inspect the site before retrying.

The PDF embeds your Mac's Arial Unicode font. On other systems set `HOMER_PDF_FONT` to a local Unicode TTF/OTF with appropriate usage rights. Unsupported glyphs cause an error; they are not silently replaced. Resume snapshots, answers, versions, cost, and destination bind to the approval hash. Edits and career memory corrections invalidate approval. A submitted packet is immutable.

## Capability table

| Area                                 | Status                                                     | What is implemented / practical limit                                                                                                                                                              |
| ------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today                                | Working                                                    | Real jobs, packet reviews, spending, study tasks, failure links, empty onboarding; no fabricated activity                                                                                          |
| Profile & memory                     | Working                                                    | Fact/preference/context/inference separation, module scopes, sources, confidence, timestamps, correction, export, deletion; temporary context expires                                              |
| Master resume                        | Working                                                    | PDF/TXT upload, private original storage, text extraction and manual fact confirmation; no OCR/DOCX                                                                                                |
| Job entry & eligibility              | Working                                                    | Structured entry/editing, cross-source deduplication, explicit eligibility decisions, conservative skill overlap and priority                                                                      |
| Resume packets                       | Working                                                    | Confirmed-fact selection, editable content, exact-claim checks, PDF, snapshots, answers, review states, approval invalidation                                                                      |
| AI drafting & conversation           | Working on this Mac                                        | Local Ollama adapter, bounded 4K context; existing Llama 3.1 8B found and smoke-tested on this Mac                                                                                                 |
| Application submission               | Manual handoff                                             | Approved packet download, external link, receipt tracking, uncertain state; no verified third-party submission API credentials/permission available                                                |
| Gmail                                | Setup required; fixture-tested                             | Real Desktop OAuth/PKCE, read-only scope, encrypted refresh tokens, bounded initial range, pagination, history sync, polling, retries and local deletion/revocation                                |
| Email classification                 | Working with connected Gmail                               | Sender/category allowlist, conservative transaction extraction; job-alert text/links open a reviewable job form; application associations require confirmation                                     |
| Remotive                             | Working adapter; external setup not required               | Public API, backend search, source attribution, 6-hour request spacing, eligible location evidence; live availability depends on source/network                                                    |
| Jobicy / Arbeitnow                   | Working; live checked                                      | Public job feeds, backend filtering before import, original-listing attribution, bounded polling and per-source errors                                                                             |
| Greenhouse / Lever / Ashby           | Working; live checked                                      | Published company-board jobs only; configurable provider/board slug, fixed HTTPS API endpoints, bounded responses; not a global index of every employer                                            |
| LinkedIn / Naukri / foundit / Upwork | Manual handoff                                             | Alert ingestion and pasted listings; no scraping, CAPTCHA bypass, paid credits, or unrestricted-API assumption                                                                                     |
| Money                                | Working                                                    | Decimal-safe ledger, imports, review, merchant rules, duplicate candidates, refund/reversal handling, category/merchant graph, budgets, recurring candidates, period comparisons and 20% scenarios |
| Learning                             | Working, self-assessed                                     | Diagnostic, editable core curriculum, one daily focus, configurable weekend-heavy schedule, timer, hints, attempt rubric, mistakes and spaced revisions; no claim of automated code correctness    |
| Code execution                       | Unsupported until isolation is added                       | Disabled; HOMER never executes submitted code in the app process                                                                                                                                   |
| Companion & journal                  | Working                                                    | “I'm home”, sequential check-in, low-energy suggestion, quiet hours, snooze, reminder limits, local journal and weekly reflection                                                                  |
| Chat tools                           | Working                                                    | Validated job search, packet preparation, spending calculations, approval queue, study rescheduling, controlled memory deletion; audited server decisions                                          |
| Notifications                        | Working in-app                                             | Durable notifications while the app/computer run; no iPhone push or guaranteed delivery while off                                                                                                  |
| iPhone SMS / voice                   | Experimental setup guidance / unsupported automatic access | Manual import fallback; no Messages history access, continuous listening, public endpoint, or untested Shortcuts claim                                                                             |
| Backup / restore                     | Working and tested                                         | AES-256-GCM + scrypt, SQLite online snapshot, resume files, checksum and integrity verification; restores to a new folder, paused and disconnected                                                 |

## Gmail setup (no secrets in chat)

1. Create your own project in [Google Cloud Console](https://console.cloud.google.com/) and enable Gmail API. No paid trial or billing-account activation is required by HOMER. Configure an OAuth consent screen for your own account, adding yourself as a test user if using Testing.
2. Create an OAuth client of type **Desktop app** and download its JSON. In HOMER Settings → Gmail, follow the setup panel and upload that JSON directly to the local app; it is stored encrypted. Alternatively configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in your local `.env` and restart. The loopback callback is `http://127.0.0.1:4317/oauth/google/callback` (uses configured port).
3. HOMER encrypts tokens with AES-256-GCM. By default it creates a random 32-byte key at `~/.astra-credentials.key` with mode 0600. Alternatively set `HOMER_KEY_FILE` to a private absolute path **outside the repository/data/backups**. The key is never sent to the model or logged. Losing it requires reconnecting Gmail.
4. In Settings enter exact sender addresses and the categories to process. Choose a bounded initial range (up to 366 days; default 30). Save, then Connect Gmail. Inspect Google's consent screen and approve only if intended.
5. Sync now queues a durable task. Background polling runs every 15 minutes; each task fetches one page of at most 50 records. Checkpoints survive restart. A baseline history ID prevents losing mail arriving during initial import. Expired history triggers another bounded sync. Older mail outside your chosen starting date remains outside coverage.
6. Google grants `gmail.readonly` for mailbox content; there is no sender-specific OAuth scope. HOMER's own filters narrow what is stored. It does not request send/modify permissions or fetch attachments. Messages are never marked read/deleted remotely.
7. Testing-mode authorizations/refresh tokens generally expire after seven days; reconnect when required. Personal-use verification exceptions may apply, but follow Google's current consent/verification rules. Do not assume “Production” bypasses those rules.
8. Disconnect removes local tokens and attempts Google revocation. If offline, revoke manually in your Google Account. Optional deletion removes imported emails and Gmail transactions; job/application records you explicitly created from alerts remain local until separately deleted.

Current official Gmail docs (checked 2026-09-10) list 6,000 quota units/minute/user/project and 1,200,000/minute/project; standard use is available at no extra cost. They describe a daily billing threshold of 80,000,000 units and future over-quota charges later in 2026. HOMER adds a conservative local daily request cap and does not enable billing. Recheck official terms before future upgrades. Sources: [quotas/pricing](https://developers.google.com/workspace/gmail/api/reference/quota), [scopes](https://developers.google.com/workspace/gmail/api/auth/scopes), [synchronization](https://developers.google.com/workspace/gmail/api/guides/sync), [Desktop OAuth/PKCE](https://developers.google.com/identity/protocols/oauth2/native-app), [testing token expiry](https://support.google.com/cloud/answer/15549945), [verification exceptions](https://support.google.com/cloud/answer/13464323).

## Local model

The M4/16 GB host is suitable to **try** a small quantized model, but this is not a measured performance guarantee. The existing `llama3.1:8b-instruct-q4_K_M` (4.9 GB) model was discovered running during implementation and is the configured default. A small synthetic prompt completed in about 1.2 seconds with the model already warm; longer drafts and cold starts take more time. `qwen3:4b` (Q4_K_M, about 2.5 GB download) is an optional smaller alternative if memory pressure becomes a problem. Leave memory for macOS, your editor, browser and database. Large models/context can cause memory pressure and slow responses. HOMER uses 4,096 context tokens, at most 800 output tokens, no thinking output, and a 90-second request timeout.

Install [Ollama for macOS](https://ollama.com/download/mac), start the app, then:

```sh
ollama pull llama3.1:8b-instruct-q4_K_M
```

Local AI is enabled by default for this verified Mac; toggle it in HOMER Settings. If Ollama is unavailable, deterministic workflows remain usable. Only `http://127.0.0.1:11434` is contacted for AI. No cloud inference fallback exists. Core workflows use deterministic code and remain available if Ollama is off. Career drafts receive the selected job and confirmed career facts only; companion conversation receives companion memories and recent conversation. Credentials are excluded.

Licenses verified from official sources: [Ollama MIT](https://github.com/ollama/ollama/blob/main/LICENSE), [Qwen3 4B Apache-2.0](https://ollama.com/library/qwen3:4b). Runtime RAM is greater than model file size. No new model was downloaded; the already-installed model was smoke-tested with synthetic data. This is a narrow functionality/latency check, not a quality benchmark. Built with Llama: the optional Llama model is governed by the [Llama 3.1 Community License](https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/LICENSE) and its acceptable-use policy; it is not MIT/Apache-licensed. Model weights are not bundled in this repository.

## Jobs and permitted access

Remotive's [official public API rules](https://github.com/remotive-com/remote-jobs-api) require attribution and linking back, delay public jobs by 24 hours, and advise at most four requests per day. HOMER fixes the destination to their public endpoint, disallows redirects, stores the original link, and spaces requests by six hours. It does not redistribute data externally.

Additional public sources were verified on 2026-09-11: [Jobicy's official API](https://github.com/Jobicy/remote-jobs-api) offers public feeds without a key and requests at most hourly refreshes; HOMER imports at most 100 jobs per refresh. [Arbeitnow's API](https://www.arbeitnow.com/blog/job-board-api) and [terms](https://www.arbeitnow.com/terms) permit its public feed with attribution; HOMER reads one bounded page every six hours. [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html), [Lever Postings API](https://github.com/lever/postings-api/blob/master/README.md), and [Ashby's public posting API](https://developers.ashbyhq.com/docs/public-job-posting-api) expose published company listings; HOMER uses read-only public endpoints, not application-submission APIs. Lever pagination is bounded to 300 jobs per board. Company boards refresh at most every six hours. These are partial source snapshots, not exhaustive searches of every portal.

Default company boards: Postman, Razorpay, Atlan, Level AI and Linear. A board may return no relevant backend/SDE-2 listings; that is reported as a successful check with zero matches. Individual source failures do not prevent other sources completing. Old unrelated saved jobs remain inspectable under **Excluded roles**, and are excluded from recommendations and packet preparation. Geography, backend relevance and seniority are separate checks; generic/senior titles require level review. Skill overlap uses uploaded resume evidence until career facts are confirmed, then the confirmed facts take precedence. It is not a hiring probability.

[LinkedIn's agreement](https://www.linkedin.com/legal/user-agreement) prohibits unauthorized scraping/automation. [Upwork API access](https://support.upwork.com/hc/en-us/articles/115015857647-How-to-request-an-API-key-from-Upwork) requires a key request and approval; proposal workflows may involve platform credits. [foundit terms](https://www.foundit.in/info/terms-of-use) govern permitted use. Naukri's [terms endpoint](https://www.naukri.com/termsconditions) blocked automated documentation retrieval, so permission could not be verified; no automated connector was enabled. Company sites vary: use manually pasted content unless a specific API/permission is verified. HOMER has no arbitrary URL fetcher, browser automation or application-sending feature in production.

Eligibility is an evidence-backed review decision, not an immigration/work-authorization assessment. Check each role's experience, location, language, work authorization, and sponsorship details. Skill overlap is not a hiring probability. A repeated rejection pattern proposes a preference memory and does not silently rewrite preferences.

## Money and learning

Money accepts positive decimal strings and stores integer minor units as strings (BigInt arithmetic). Supported currencies include INR/USD/EUR/GBP/AUD/CAD/SGD/AED, JPY (zero decimals), and KWD (three). Reviewed posted purchases increase spending; refunds and reversals decrease it. Transfers, income, card repayments, failed/pending records are excluded. No automatic currency conversion. Same reference/source duplicates are rejected; uncertain same-day amount duplicates are held for review. Different alert formats can still require manual reconciliation. Charts use numeric display conversion; source totals remain exact. JSON imports report row-level errors.

The learning baseline is intentionally brief and is not proof of SDE-2 or Google readiness. Assessment scores are explicitly self-reported. One focus per day avoids a runaway backlog; completed attempts schedule review at increasing intervals. Materials link to [PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html), [Python](https://docs.python.org/3/library/collections.html), [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview), [Google SRE](https://sre.google/sre-book/table-of-contents/), [Google hiring](https://www.google.com/about/careers/applications/how-we-hire), and exercise sources. No universal promise of a particular company's interview format.

## Encrypted backup and tested restore

Create a private passphrase file outside the repository using a local editor. Use a unique passphrase of at least 12 characters, set file mode 0600, and do not pass it on the command line or commit it. Keep a secure separate copy in your password manager. The environment variable contains only its **path**.

```sh
HOMER_BACKUP_PASSWORD_FILE=/absolute/private/passphrase.txt npm run backup -- /absolute/backups/homer-2026-09-10.homer-backup
HOMER_BACKUP_PASSWORD_FILE=/absolute/private/passphrase.txt npm run restore -- /absolute/backups/homer-2026-09-10.homer-backup /absolute/new-homer-data
```

Backup uses SQLite's online backup API (safe while HOMER is running), bundles resume originals, authenticates with AES-256-GCM and derives the key with scrypt. It refuses overwriting an existing backup. Restore refuses an existing destination, verifies authentication/checksum/SQLite integrity, restores records and originals, **pauses background work and removes OAuth credentials**. Set `HOMER_DATA_DIR` to the new folder, start the application, inspect data and then deliberately reconnect Gmail/resume tasks. This prevents a restored snapshot from silently performing external work. Keep your source code/lockfile with your backup procedure; code is not embedded in the archive.

Automated tests verify round-trip records and files, wrong-passphrase failure, restored pause/disconnection and overwrite refusal. Practice a restore periodically to a fresh directory. Deleting live data cannot remove old backups or exports. Export JSON is unencrypted and is for inspection/portability, not the encrypted restore format.

## Private phone access

HOMER can be installed on a phone as a private web app while the application and all personal data continue to live on this Mac. Use Tailscale Serve for authenticated HTTPS access; do not use port forwarding or a public tunnel. HOMER continues to bind only to `127.0.0.1`, and accepts a second Host/Origin only when the exact Tailscale HTTPS origin is configured in `HOMER_PRIVATE_ORIGIN`.

See [Private mobile access](docs/mobile-access.md) for setup. The Mac must be on, HOMER must be running, and both devices must be signed in to the same Tailscale network. Connect Gmail on the Mac; its OAuth credentials and refresh token never need to be copied to the phone.

## Optional selected Messages import

Apple documents [Message automation triggers in Shortcuts](https://support.apple.com/guide/shortcuts/communication-triggers-apdd711f9dff/ios). An experimental flow can match a chosen bank sender/phrase and save selected text to a private file for manual review/import on the Mac. Do not assume access to all Messages history, automatic execution behavior, or delivery while the Mac is off. Verify available inputs and confirmation behavior on Disha's actual iPhone before connecting any upload endpoint. Manual ledger/JSON entry is the working fallback. Continuous background listening and automatic iPhone voice conversations are unsupported.

## Development and checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run test:browser` starts and stops an isolated server with a fresh temporary data directory automatically. It refuses to reset a server not marked as test mode. Browser suite uses labeled fixtures; it never contacts recruiters or submits applications. See `playwright.config.ts` for browser path override and `tests/browser.spec.ts` for covered flows. Do not point browser tests at your personal data directory. Core tests create and clean their own OS temp directories. Audit entries omit credentials and full imported content.

See [implementation progress](docs/PROGRESS.md), [security and recovery design](docs/SECURITY.md), and [verification record](docs/VERIFICATION.md). The project does not claim key setup-dependent integrations are live until tested with your own credentials/model and consent.

## Minimal home and local conversation

The home page opens on a rotating, softly animated orb and conversation input. Daily dashboard cards are under **Open today’s details**. Open-ended conversation, greetings and “I'm home” use the local Ollama model when enabled; the fixed check-in sequence is only an offline fallback. “What's my update today?” reads a typed database-summary tool and asks the model to summarize that snapshot. Actions still pass server permissions. There is no live web-search tool for arbitrary chat questions.

Optional voice is explicitly opt-in. **Start local microphone** uses browser `SpeechRecognition.processLocally=true` and refuses cloud fallback. Chrome on this Mac exposed a downloadable English language pack during browser verification. Install it through the displayed button, then test the microphone yourself. **Hey HOMER mode** only handles utterances beginning with Hey HOMER/Hey Home during the enabled microphone session while this page is open. Browser recognition can end the session; restart using the microphone button. Speaking a reply stops recognition to avoid feedback. **Local voice** selects a speech-synthesis voice marked `localService`; if none is available, responses stay text-only. No guaranteed background wake word, automatic iPhone voice session or always-on availability is claimed.

Implementation follows [MDN's on-device speech documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API) and [Google's Desktop OAuth loopback flow](https://developers.google.com/identity/protocols/oauth2/native-app), checked 11 September 2026. Gmail requires your own OAuth client and consent; there is no password-sharing step. Uploaded Desktop client JSON is encrypted separately from model context and is omitted from exports/restored credentials.

See [the dated job-source check](docs/JOB_SCAN_2026-09-11.md) for recent findings and exactly which portals could be verified. Manually reviewed web findings are labeled separately from automatic source imports.

## Weight journey and design studio

Open **Weight journey** (`/#Wellness`) for a local wellness log: dated weight entries and a trend chart, optional self-selected goal, meal planning, eight Mangalorean/South Indian-inspired recipes, pantry quantities, groceries, and a dated timetable. Set food preferences and ingredient exclusions before planning. Recipes are meal ideas, not personalized calorie targets; exclusions are name-based and do not replace checking ingredients for allergies. Background phone alarms are not implemented.

Grocery quantities scale with recipe servings and subtract compatible recorded pantry quantities (g/kg, ml/l, pieces). Unknown stock is flagged for a pantry check. Low/empty staples are included for restocking. Recording a purchase adds stock; marking a meal eaten does not deduct ingredients. Update pantry quantities after cooking. Changes persist in SQLite and are covered by the existing export/backup/delete workflows.

Home chat and the journey input support examples such as:

- `The turmeric is empty`
- `What vegetables should I buy tomorrow?`
- `I bought 500 g of tomatoes`
- `My weight is 78.5 kg today`
- `Show my timetable tomorrow`

These supported commands use actual records without requiring Ollama. Stock statements match known recipe ingredients or existing pantry items; new ingredients can be added through Pantry. Today/tomorrow use your profile timezone. General phrasing outside these commands may still fall back to the local model.

Open **Templates** (`/#Templates`) to compare three distinct layouts for each of 16 pages/sections, including all wellness sections, Money, Jobs, Applications, Learning, Journal, Memory, and Settings. Layout and visual style are independently selectable, and mobile previews are available. Save page choices and download the design brief. Template data is illustrative; saving a choice does not implement that layout or change live records. The separate Page design control changes the current page's visual styling. Unconfigured workspaces default to Midnight; Home retains its original appearance.
