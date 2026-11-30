# StudyMate AI

**Agentic AI-Powered Personalized Study Planner** · Innovision AP 2026 · Team 5

Students juggle subjects, approaching examinations and uneven confidence. StudyMate brings those signals into one workspace: a capacity-aware weekly schedule, topic quizzes, progress analytics and an educational agent that can use authorized tools to improve the plan.

## Implemented features

- Responsive purple/blue dashboard, mobile sidebar, light/dark toggle, empty states, status notifications and loading/error pages.
- Public sample workspace at `/demo`, clearly labeled and persisted only in browser local storage. Sample accounts never use the production database. Live AI is intentionally unavailable in demo mode.
- Marketing, workflow and team information at `/about`.
- Supabase registration, verification callback, login, logout, recovery, password reset, cookie refresh and protected `/dashboard`.
- Subject CRUD, topic completion, difficulty, exam dates and personal daily capacity/preferences.
- Deterministic seven-day planner with weighted revision, upcoming exam priority, breaks, revisions and completed-task preservation. Agent planning calls this constraint-checked tool rather than trusting model-generated dates or durations.
- Live Groq MCQ generation; answer keys never returned before submission. Database RPC grades and stores one attempt per quiz atomically.
- Quiz feedback, revision priorities, explicit approve-and-improve action and opt-in automatic agent adjustment after submission.
- Agent tool calling (maximum 5 rounds / 10 calls), schema validation, bounded model requests and server-enforced write authorization.
- English/Telugu educational assistant with saved recent conversation context.
- Actual student task/quiz analytics, weekly Recharts activity and concise agent activity summaries.
- RLS, owner-bound composite foreign keys, database rate limiting (20 authenticated API requests/minute), safe callback destinations and validated API inputs.

## Technology and architecture

Next.js 16.4.6 App Router, React 19, TypeScript, Tailwind CSS 4, Lucide, Recharts, Zod, Supabase Auth/PostgreSQL and Groq SDK. No RAG, vector store or custom training.

```mermaid
flowchart LR
  UI[Next.js client workspace] --> API[Authenticated route handlers / Zod]
  Auth[Supabase Auth cookies] --> API
  API --> Agent[Bounded Groq tool loop]
  Agent --> Tools[Owner-bound tools / deterministic planner]
  API --> DB[(Supabase PostgreSQL + RLS)]
  Tools --> DB
  DB --> RPC[Atomic grading and plan RPCs]
```

Observe profile, exams, tasks and quiz results → identify weak subjects → generate a weighted plan → validate capacity and exam dates → save only with authorization → explain concise actions. Tools: `get_student_profile`, `get_subjects`, `get_upcoming_exams`, `get_study_plan`, `get_quiz_results`, `identify_weak_topics`, `generate_study_plan`, `validate_study_plan`, `update_study_plan`, `generate_quiz`.

Below 50% gets high priority, 50–74% moderate, 75%+ normal. These boundaries are centralized in `lib/planner.ts`. The latest subject score is used; quizzes are topic-specific, while revision weighting currently operates at subject level.

## Run locally

Requires Node.js 24 (also used for TypeScript planner tests), npm and a Supabase project.

```powershell
cd D:\studymate-ai
npm.cmd install
Copy-Item .env.example .env.local
# Fill in .env.local, then:
npm.cmd run dev
```

Open http://localhost:3000 for the landing page, `/demo` for the sample workspace, or `/auth` for a real account. Windows PowerShell may block `npm.ps1`; use `npm.cmd` as shown. Plain `npm` works in other shells.

### Supabase setup

1. Create a fresh Supabase project. In SQL Editor, execute **all of `supabase/migrations/001_initial.sql` once**. It is an initial schema, not an idempotent migration for existing production tables.
2. Copy the project URL and anon key to the public environment variables. No service-role credential is needed or used.
3. In Authentication → URL Configuration, set Site URL to `http://localhost:3000`; add `http://localhost:3000/auth/confirm` and `http://localhost:3000/auth/confirm?next=reset` as redirect URLs. Add equivalent HTTPS URLs for deployment.
4. Enable email/password and email confirmation. Configure reliable SMTP before a public demo.
5. Sign up **after** the migration: an auth trigger creates the student profile. Pre-existing users need a matching profile inserted by the administrator.
6. Use the default PKCE email redirect flow. For customized token-hash templates, use `/auth/confirm?token_hash={{ .TokenHash }}&type=signup` for confirmation and `type=recovery` for recovery. Callback navigation is a fixed allowlist.
7. Confirm email, sign in, add subjects/topics and configure daily hours before generating a plan.

The migration creates `profiles`, `subjects`, `topics`, `study_plans`, `study_tasks`, `quizzes`, `quiz_questions`, `quiz_attempts`, `agent_logs`, `recommendations`, `chat_messages`, plus a private rate-limit table. Subject topic arrays are the current canonical UI storage; the normalized `topics` table is reserved for future richer topic metadata. Quiz questions have no student table access. Owner-checked RPCs return only public questions before grading. Plans and quiz attempts have no direct client write policies.

### Groq setup

Create a key in the Groq console and add it to `.env.local`. Default model: `openai/gpt-oss-120b`, listed in [Groq’s supported models](https://console.groq.com/docs/models). Change `GROQ_MODEL` if your account has a different supported tool-calling model. The key is imported only by server route code.

| Variable                        | Purpose                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL                                                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key; RLS controls access                                          |
| `GROQ_API_KEY`                  | Private server-side Groq key                                                  |
| `GROQ_MODEL`                    | Tool-calling model, default `openai/gpt-oss-120b`                             |
| `NEXT_PUBLIC_APP_URL`           | Documented app URL for setup/deployment; callback URLs use the current origin |

Never commit `.env.local`. `.env.example` is explicitly tracked. Student subject names, topics, recent chat and performance data may be sent to Groq during authenticated AI operations.

## Project structure / created and modified files

```text
app/
  page.tsx                  Public landing page
  workspace.tsx             Shared dashboard, planner, subjects, quizzes, chat, analytics, settings
  globals.css               Responsive component styles and themes
  layout.tsx                Application metadata and root shell
  loading.tsx, error.tsx     Loading and recovery states
  demo/page.tsx             Isolated labeled sample workspace
  about/page.tsx            Introduction, features and team (also used at /)
  auth/page.tsx             Login, registration and password recovery forms
  auth/confirm/route.ts     Safe verification / PKCE callback
  dashboard/page.tsx        Server-authenticated workspace
  api/[...path]/route.ts    Central authenticated API dispatcher
lib/
  ai.ts                     Groq generation and authorized tool execution
  planner.ts                Scheduling, thresholds and validation
  server.ts, supabase.ts    Server/browser Supabase clients
  types.ts                  Shared application types
proxy.ts                    Supabase cookie refresh (Next.js proxy convention)
supabase/migrations/001_initial.sql
tests/planner.test.mjs     Six meaningful scheduling/security-boundary tests
.env.example, DEVELOPMENT.md, README.md
package.json, package-lock.json, .gitignore
```

Original Next.js configuration and user files are preserved. No Git push or deployment was performed.

## API

All non-health routes require Supabase authentication. Mutating endpoints use POST; request user IDs are ignored and derived from the verified session. Errors are JSON. Endpoints are dispatched through the catch-all handler:

- `POST /api/ai/chat`, `/api/ai/agent`: `{message}`
- `POST /api/ai/study-plan`: explicitly generate and save a plan
- `POST /api/ai/adjust-plan`: `{approve?: boolean}`; proposal only unless approved or auto-adjust enabled
- `POST /api/ai/generate-quiz`: `{subject_id, topic, difficulty, count}`
- `POST /api/quiz/submit`: `{quiz_id, answers: number[]}`; indices 0–3
- `GET /api/progress`, `/api/agent/logs`, `/api/health`
- `POST /api/subjects`, `/api/tasks`, `/api/profile`: workspace management

## Testing and verification

```powershell
npm.cmd run lint
npx.cmd tsc --noEmit
node --testtests/planner.test.mjs
npm.cmd run build
npm.cmd audit
```

The six planner tests exercise daily budgets including breaks, completed-task preservation, extra weak-subject allocation, expired exams/completed topics, invalid allocation rejection and exact score boundaries. See `DEVELOPMENT.md` for executed results and pending integration tests.

### Pending manual integration checklist

With real credentials: register two students; verify email; log in/out; recover/reset password; verify `/dashboard` protection and refresh persistence; create/edit/delete subjects; complete topics/tasks; generate and persist schedules; create quizzes; inspect the pre-submit network payload for absence of answer keys; submit once and verify explanations; reject repeated submissions; test automatic versus approved adjustment; test saved chat and Telugu responses; inspect activity logs. Attempt reads/updates using the other student's UUID through both REST and RPC; all cross-account operations must fail or return no rows. Test malformed bodies, exhausted rate limit, Groq timeout and invalid keys. Finally check mobile/tablet/desktop, keyboard navigation and both themes in a real browser.

## Vercel deployment

1. Review and commit the local changes; push only when you choose.
2. Import `lakshmitarun/StudyMate-AI` in Vercel, select Next.js and use the project root.
3. Add the five environment variables, with `NEXT_PUBLIC_APP_URL` set to the deployed HTTPS origin. Keep Groq key private. Run the SQL migration separately in Supabase.
4. Add production callback URLs to Supabase Auth and configure SMTP.
5. Deploy with `npm run build`; the agent route sets `maxDuration=60`, so choose a Vercel plan/runtime that supports that duration.
6. Verify `/api/health`, then complete the live checklist above before using real student data.

## Known limitations

- Supabase and Groq credentials are not included. Live authentication, email delivery, RLS/RPC execution and AI output cannot be claimed as verified until configured.
- Browser automation was blocked by the computer-use environment; responsive and dark styles are implemented but visual/device verification is pending.
- The planner is deterministic and auditable; Groq chooses and executes tools and generates quizzes/chat, rather than authoring unchecked schedules.
- Weekly view is currently a date-selectable daily planner covering the generated seven days; no drag-and-drop calendar. Individual task title and completion can be edited; durations come from the capacity-aware planner.
- Agent logs show action/reason/time, successful status and previous/new per-subject allocations. Failed model calls are surfaced as request errors; a durable failure audit trail is not yet implemented.
- Threshold boundaries can be changed in `priority()`; there is no threshold editor. Weakness analysis is based on latest subject scores, not a statistical mastery model.
- Rate-limit buckets should be periodically cleaned by a database maintenance job. Authentication endpoints use Supabase's provider limits; add edge abuse protection before a large public launch.
- Demo history uses browser local storage; dark mode is session-local. No background jobs, streaming chat or cross-device offline sync.
- SQL migration needs execution against a disposable Supabase project before production rollout.

## Team

**KAKINADA INSTITUTE OF ENGINEERING AND TECHNOLOGY** · Department of **ARTIFICIAL INTELLIGENCE AND DATA SCIENCE**

1. PALIVELA LAKSHMI TARUN (Team Lead) — 23B21A4558
2. CHAPPA ARVINDA SIVA RAMA KRISHNA — 23B21A4598
3. KOYYA BHAVYA AKSHAYA — 23B21A4504
4. SURAMPUDI NAVEEN — 23B21A4564

Theme: **AI for Smarter Governance, Healthcare & Education**

