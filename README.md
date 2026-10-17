# H.O.M.E.R

A personal companion for daily life, wellness, spirituality, learning, and career planning. Built with React, TypeScript, and Express, with SQLite for local use and Supabase for the authenticated cloud deployment.

Each page has its own dark visual atmosphere. Home keeps a single animated orb; Wellness includes a persistent daily 75 Hard checklist; Spirituality brings together Krishna artwork and Bhagavad Gita reading.

## A tour of HOMER

Screenshots below were captured from an isolated, fresh demo workspace—not the personal database. Some pages intentionally show empty states. Expand any page to preview it.

![HOMER home](docs/images/today.jpg)

<details>
<summary><strong>Today</strong> — A quiet home with one animated orb.</summary>

![HOMER Today](docs/images/today.jpg)

</details>

<details>
<summary><strong>Chat</strong> — Conversation and optional voice controls.</summary>

![HOMER Chat](docs/images/chat.jpg)

</details>

<details>
<summary><strong>Wellness</strong> — Daily wellness, meal planning, and a saved 75 Hard checklist.</summary>

![HOMER Wellness](docs/images/wellness.jpg)

</details>

<details>
<summary><strong>Spirituality</strong> — Krishna artwork, Bhagavad Gita reading, and reflection.</summary>

![HOMER Spirituality](docs/images/spirituality.jpg)

</details>

<details>
<summary><strong>Jobs</strong> — Discover and review opportunities.</summary>

![HOMER Jobs](docs/images/jobs.jpg)

</details>

<details>
<summary><strong>Govt Exams</strong> — A dedicated study journey.</summary>

![HOMER Govt Exams](docs/images/govt-exams.jpg)

</details>

<details>
<summary><strong>Applications</strong> — Prepare and track reviewed application packets.</summary>

![HOMER Applications](docs/images/applications.jpg)

</details>

<details>
<summary><strong>Money</strong> — Review transactions and spending.</summary>

![HOMER Money](docs/images/money.jpg)

</details>

<details>
<summary><strong>Learning</strong> — Practice, focus, and revision.</summary>

![HOMER Learning](docs/images/learning.jpg)

</details>

<details>
<summary><strong>Journal</strong> — A calm space for daily reflection.</summary>

![HOMER Journal](docs/images/journal.jpg)

</details>

<details>
<summary><strong>Memory</strong> — Review the facts and preferences HOMER remembers.</summary>

![HOMER Memory](docs/images/memory.jpg)

</details>

<details>
<summary><strong>Settings</strong> — Manage connections, preferences, and privacy.</summary>

![HOMER Settings](docs/images/settings.jpg)

</details>

## Run locally

Use Node.js 24.12+ (or 26), which provides the built-in SQLite module.

```sh
npm ci
npm run build
npm start
```

Open **[[http://127.0.0.1:4317](https://homer-ashen.vercel.app/)](https://homer-ashen.vercel.app/)**. For development, use `npm run dev`. Personal data lives in the ignored `private/` directory. Copy `.env.example` to `.env` for optional configuration; never commit credentials or personal data.

## Deploy

The repository includes a Vercel configuration, an authenticated Express API, and a Supabase storage adapter. The frontend and API deploy together.

1. Create a dedicated Supabase project and apply `supabase/migrations/202609280001_homer_cloud.sql`.
2. Configure server variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `OWNER_EMAILS` in Vercel. Set frontend variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before building. The service-role key must stay server-side.
3. Create the allowed owner's Supabase authentication account. The API checks both the session and owner email.
4. Link the Vercel project and deploy with `npx vercel --prod`.

Scheduled discovery additionally requires `CRON_SECRET` and `HOMER_OWNER_USER_ID`. Local files, Gmail credentials, and the local SQLite database are not automatically migrated by deployment. See [cloud architecture](docs/CLOUD_ARCHITECTURE.md) for boundaries.

## Phone, voice, and integrations

- Open the deployed HTTPS URL on your phone. The interface adapts to mobile screens.
- Gita reading and speech playback require user interaction and a supported browser voice. Kannada availability depends on the device and installed voices.
- Microphone recognition requires browser permission and supported recognition services. Real-device behavior varies; continuous background listening is not guaranteed.
- HOMER is **not a reliable locked-screen wake-up alarm**. Use the phone's Clock alarm. In-app reminders do not provide guaranteed background push delivery.
- Uploading Gmail OAuth JSON configures the client; completing Google sign-in is a separate step. Cloud Gmail/file-storage support requires additional setup; deployment does not transfer local credentials.
- Local conversation uses configured Ollama; cloud conversation uses Vercel AI Gateway when configured. Job applications remain a reviewed manual handoff.

## Checks

```sh
npm test
npm run build
npm run lint
npm run test:browser
```

Browser tests use a separate temporary database. See [local workflows and recovery](docs/LOCAL_GUIDE.md), [security design](docs/SECURITY.md), and [private mobile access](docs/mobile-access.md). The local guide records earlier workflows; the current navigation and deployment overview above take precedence.
