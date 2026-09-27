# Security and recovery decisions

## Trust boundaries

- The browser is a user interface; the server validates every write with Zod and a process CSRF token. Host and Origin checks mitigate cross-site requests and DNS rebinding. No public listener, permissive CORS, or API key in browser assets.
- Imported emails, HTML, descriptions, model outputs and uploads are data, never application policy. HTML is rendered as text through React. Attachments are not downloaded; resume uploads are size bounded and parsed only as PDF/TXT. No shell or code execution tool is exposed.
- Career drafting receives selected job and confirmed career facts. Companion context excludes the journal and raw financial ledger. Typed tools retrieve only the needed module data. Model proposals for local changes require explicit user confirmation; imported content has no tool permissions. Approval/submission tools are absent from the model tool registry.
- OAuth uses a local Desktop callback, random expiring state, PKCE, offline access and only gmail.readonly. Tokens use authenticated AES-256-GCM encryption with an OS-user-restricted key outside the repository/data directory. Token response bodies and credentials are not logged. Sender filtering is application-level; OAuth itself permits broader read access.
- Outbound service destinations are fixed: Google OAuth/Gmail, public Remotive and local Ollama. Remotive redirects are disabled. There is no arbitrary URL fetcher; private/numeric addresses and credential-bearing job URLs are rejected. Manually opened browser links remain user actions.

## Workflow integrity

Application packets snapshot the destination, job description, resume, answers, version, letter and disclosed cost. A SHA-256 content hash binds approval. Edits invalidate approval; career memory corrections invalidate approved/reviewable packets. Resume paragraphs must exactly match confirmed career facts. This deliberately errs on the side of manual confirmation: it is not a semantic proof that a user's newly confirmed fact is true. Uploaded resume extraction is unconfirmed until Disha reviews it. Letters/answers require explicit truth confirmation.

A job gets one packet. Production only supports manual handoff and user-reported receipt evidence. The development-only submission contract is not registered as a production route. Fixture tests cover Submitting → Submission uncertain after timeout, no blind retry, and evidence-based reconciliation. A running submission recovered after restart is uncertain.

Monetary arithmetic uses BigInt minor units. Currencies remain separate. Exact IDs and references deduplicate; uncertain duplicates remain outside totals until reviewed. Sources are retained. Non-purchase flows do not inflate spending. Incomplete ingestion coverage is visible in every summary.

## Persistent tasks

SQLite stores due time, state, attempts, lease expiry and sanitized last error. Claims are transactional. A process handles one task at a time. Expired leases return to pending. The worker retries with exponential backoff, stops after five attempts and exposes the failed record. Gmail scheduling will not create new periodic work while another pending/running/failed Gmail task exists. A user can retry a failed task. Polling is 15 minutes, initial pages are at most 50 messages, and Gmail calls have a conservative 2,000-call UTC-day cap. There is no watch/webhook server.

Email + derived transaction insertion is atomic. Pagination advances only after processing a page; replay is idempotent. Initial sync records a history baseline before scanning. Gmail history 404 restarts a bounded scan. Changing settings/disconnecting bumps a sync generation; responses from an older request are discarded before storing data. Pause-all also cancels outstanding sync results. Chat history deletion/correction invalidates in-flight conversation results. Drafts check packet version after inference to avoid overwriting edits.

Local calendar tasks produce one daily learning focus, with missed sessions deferred instead of accumulated. Quiet hours, snooze and daily limits bound check-ins. Work and availability require the Mac and application to remain on.

## Data control

Private directory permissions protect casual cross-user access; the ledger itself is not encrypted at rest. Enable FileVault and protect the macOS login. Backups use authenticated encryption and a separate passphrase. Restore targets a new directory, verifies integrity, pauses the app and discards OAuth tokens. Backup source database and file references come from the same SQLite snapshot; a concurrently removed original causes backup failure rather than a falsely successful incomplete archive.

Memory deletion clears chat context and invalidates relevant approvals. Resume originals, immutable submitted packets, journal entries, exports and backups are separately managed records; deleting a memory is not a promise to erase every historical document that contains the same words. Delete all removes the local live data; offline copies and external OAuth grants need separate handling. SQLite secure_delete and WAL truncation reduce database remnants; SSD secure physical erasure is an OS/storage concern.

## Remaining limits

Single trusted OS user only; no password login, public hosting, shared-machine isolation, portable phone authentication, networked code sandbox, adversarial PDF sandbox, OCR, or live third-party submissions. Resume PDF parsing is in process with a size cap and current dependencies; never upload files from untrusted strangers. Local AI is optional and can hallucinate; its output does not authorize actions or establish verified facts. Google's sender/category scope restriction is enforced by this application, not by Gmail OAuth.
