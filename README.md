# Wuzzufny

A two-way "swipe to match" job app for Egypt. Job seekers swipe on jobs, companies swipe on candidates, and when both say yes a match opens a chat. From there the two sides book interviews, send a quick timed test, track progress on a status bar, and review each other afterwards. An AI helper turns plain words ("remote junior React jobs, at least 12k") into job filters, and a moderator team handles spam, warnings and support.

- **Server:** Node.js + Express REST API, MongoDB (Mongoose), Socket.io for live updates, node-cron for timed jobs
- **Client:** React + Vite, in `client/`
- **Tests:** Vitest, Supertest, React Testing Library, and an in-memory MongoDB, so tests never touch real data

---

## Run it from scratch

You need **Node.js 22 or newer** and a **MongoDB** database (a free MongoDB Atlas cluster works).

1. **Install the packages** for the server and the client:
   ```
   npm install
   cd client
   npm install
   cd ..
   ```
2. **Create `.env`.** Copy `.env.example` to `.env`, then fill in:
   - `MONGODB_URI`: your connection string, with the database name `wuzzufny` before the `?`
   - `JWT_SECRET`: any long random text
   - `AI_MODEL`: leave it as `mock` (works with no key), or see "AI models" below
3. **Atlas only:** allow your IP address (Security > Network Access).
4. **Add the demo data** (optional but recommended):
   ```
   npm run seed
   ```
   This adds 2 admins, 2 companies, 3 seekers, jobs, matches, a CV, and some trust data (a disputed review, a warning, a flag and a support ticket). It's safe to run again. Add `-- --bulk` for 1,000 extra seekers.
5. **Start the API** in one terminal:
   ```
   npm run dev
   ```
   It runs at http://localhost:3000. That address also shows a simple browser API tester.
6. **Start the React app** in a second terminal:
   ```
   cd client
   npm run dev
   ```
   Then open **http://localhost:5173**.

### Demo accounts (password for all: `Password123!`)

| Account | Role | Good for |
|---|---|---|
| `salma@wuzzufny.test` | Job seeker (verified) | Swiping, My CV, Ask, chat with Delta Bank |
| `omar@wuzzufny.test` | Job seeker (not verified) | The one-time ID check, reviews |
| `+201001112223` | Job seeker (Nour) | A spam-flagged account |
| `hr@niletech.test` | Company (Nile Tech) | Candidate swiping, posting jobs, reviews |
| `jobs@deltabank.test` | Company (Delta Bank) | Chat, interviews, the quick test |
| `moderator@wuzzufny.test` | Admin (moderator) | Flags, disputed reviews, warnings, suspensions |
| `support@wuzzufny.test` | Admin (support) | The support inbox |

### Commands

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` | API with auto-restart on file changes |
| root | `npm start` | API without auto-restart |
| root | `npm test` | All server tests, on an in-memory MongoDB |
| root | `npm run coverage` | Server tests plus coverage. Fails if the logic files drop below 80% |
| root | `npm run seed` | Demo data (`-- --bulk` adds 1,000 seekers) |
| `client/` | `npm run dev` | React app with hot reload |
| `client/` | `npm test` | All client tests |
| `client/` | `npm run lint` | ESLint |
| `client/` | `npm run build` | Production build in `client/dist` |

### AI models

`AI_MODEL` in `.env` picks the model behind "Ask wuzzufny". The key stays on the server and never reaches the browser.

| `AI_MODEL` | Needs | Notes |
|---|---|---|
| `mock` (default) | nothing | Offline, rule-based; used by the tests |
| `gemini` | `GEMINI_API_KEY` (free at aistudio.google.com) | `GEMINI_MODEL` picks the model |
| `haiku`, `sonnet` | `ANTHROPIC_API_KEY` | Anthropic Claude through the official SDK |

If the key for the chosen model is missing, the app falls back to `mock` and says so in the console.

---

## Architecture

MVC with two extra layers (Service and Repository), wired together in one place (`container.js`).

```
request -> routes -> controller -> service -> domain classes
                        |              |
                      view        repository -> Mongoose model -> MongoDB
```

| Folder | Layer | Job |
|---|---|---|
| `routes/` | Routing | Which URL goes to which controller method, and who may call it |
| `controllers/` | Controller | HTTP only: reads the request and picks the status code |
| `views/` | View (server) | Shapes every JSON response. React in `client/` is the screen |
| `services/` | Service | Use cases: loads data, calls the domain, saves. Knows nothing about HTTP |
| `domain/` | Model (domain) | The classes from the class diagram, with their own rules. No database |
| `rules/` | Rules | Small swappable rule classes: spam and review flags, CV fixes |
| `interfaces/` | Interfaces | `AIModel`, `FlagRule`, `CvTipRule`, `CvExporter`, `Notifier`, ... |
| `repositories/` | Repository | The only code that talks to MongoDB. Turns documents into domain objects |
| `models/` | Model (data) | Mongoose schemas and indexes |
| `realtime/` | Live + timed | Socket.io server and the cron scheduler |
| `security/`, `middleware/` | Security | bcrypt, JWT, the login and role checks, uploads, errors |
| `config/` | Config | `Database`, the Singleton connection |
| `container.js` | Composition root | The only file that creates concrete classes (Dependency Inversion) |

### Timed jobs and live updates
- **Every day at 09:00 (Cairo):** the 5-day "waiting on them" nudge, revealing reviews older than 14 days, and the review flag check.
- **Every 10 minutes:** the reminder 1 hour before a confirmed interview.
- **Socket.io:** the socket logs in with the same JWT. Rooms are `user:<id>` and `match:<id>`, and only the two members of a match may join its room.

---

## API

All responses are JSON: `{ data }` on success, `{ message, code? }` on error. Private routes need `Authorization: Bearer <token>`. Every route below is checked automatically by `tests/api/permissions.api.test.js`.

**Accounts and files**

| Method | URL | Who | What |
|---|---|---|---|
| GET | `/api/health` | anyone | Server and database status |
| POST | `/api/auth/signup` | anyone | `{ role, fullName, email or phone, password }` |
| POST | `/api/auth/login` | anyone | `{ login, password }` |
| POST | `/api/auth/logout` | logged in | Ends the session on the client |
| GET, PATCH | `/api/users/me` | logged in | Own profile / edit it |
| POST | `/api/users/me/verify` | logged in | One-time ID upload (`idDocument`), sets the Verified badge |
| POST | `/api/users/me/logo` | company | Company logo (`logo`) |
| GET | `/api/files/:id` | anyone / owner | Public logos and job images; private files only for their owner |

**Jobs, cards and swiping**

| Method | URL | Who | What |
|---|---|---|---|
| POST | `/api/jobs` | company | Post a job |
| GET | `/api/jobs/mine` | company | Own jobs |
| GET, PATCH | `/api/jobs/:id` | company (owner) | One job / edit any field |
| POST | `/api/jobs/:id/pause`, `resume`, `close`, `image` | company (owner) | Status and image |
| GET | `/api/feed/jobs` | seeker | Job cards with % fit; filters `role`, `city`, `workMode`, `minSalary` |
| GET | `/api/feed/candidates?jobId=` | company | Candidate cards, plus "Check later" |
| POST | `/api/swipes`, `/api/swipes/undo` | seeker, company | Swipe (returns the match if both said yes) / undo |

**Matches, chat, interviews and tests** (only the two members of the match)

| Method | URL | What |
|---|---|---|
| GET | `/api/matches`, `/api/matches/:id` | Own matches / one match |
| POST | `/api/matches/:id/status` | Company moves the bar to Offer or Hired |
| POST | `/api/matches/:id/close` | Close with a reason |
| GET, POST | `/api/matches/:id/messages` | Chat |
| POST | `/api/matches/:id/call` | Start a video call |
| GET | `/api/matches/:id/slots` | Free interview times |
| POST | `/api/matches/:id/interviews` | Company books an interview |
| POST | `/api/matches/:id/tests` | Company sends a quick test |
| POST | `/api/interviews/:id/accept`, `new-time`, `reschedule` | Answer or move an interview |
| POST | `/api/interviews/:id/start`, `submit` | Seeker takes the test (the timer runs on the server) |

**CV and AI** (seekers)

| Method | URL | What |
|---|---|---|
| GET, PATCH | `/api/cv` | CV with ATS score and fixes / edit it |
| POST | `/api/cv/fixes`, `/api/cv/pdf` | Apply a one-click fix / upload a PDF CV |
| GET | `/api/cv/export` | Download the CV as a PDF |
| GET, POST | `/api/ai/chat` | Open the chat / ask in normal words |
| PATCH | `/api/ai/filters` | Change the filter chips without asking the model |

**Trust centre, data and reviews** (seekers and companies)

| Method | URL | What |
|---|---|---|
| GET | `/api/trust` | Account health, warning history, support tickets |
| POST | `/api/trust/tickets` | Write to support |
| GET | `/api/me/data`, `/api/me/data/download` | What is stored / download it as JSON |
| DELETE | `/api/me` | Delete the account (`{ password }`) |
| GET, POST | `/api/matches/:id/reviews` | Review box / leave a review |
| POST | `/api/reviews/:id/reply`, `dispute` | The reviewed person replies once or disputes |
| GET | `/api/users/:id/reviews` | A profile's visible reviews and rating |

**Admin** (moderator tabs: flags, reviews, warnings, users; support tab: inbox)

| Method | URL | What |
|---|---|---|
| GET | `/api/admin/flags` | Flagged accounts, with the reasons and whether Suspend is allowed |
| POST | `/api/admin/flags/:id/dismiss` | Dismiss a flag |
| POST | `/api/admin/users/:id/warnings` | Warning with a 7-day fix-by date (`{ reason, reviewId? }`) |
| POST | `/api/admin/users/:id/suspend` | Only after a warning has passed its fix-by date |
| GET | `/api/admin/users?q=`, `/api/admin/warnings` | Find accounts / all warnings |
| POST | `/api/admin/warnings/:id/fixed` | Mark a warning as fixed |
| GET, POST | `/api/admin/reviews`, `/api/admin/reviews/:id` | Disputed reviews / keep or remove |
| GET | `/api/admin/tickets` | Support inbox, longest wait first |
| POST | `/api/admin/tickets/:id/reply`, `close` | Answer or close a ticket |

---

## Known limits of this prototype
- ID verification is accepted as soon as the file is uploaded; nobody checks the document.
- A suspension has no end date and there is no "lift suspension" action.
- Notifications are in-app only (no email or push), and the notification switches are saved in the browser.
- Video calls open a Jitsi Meet room; there is no built-in video.
