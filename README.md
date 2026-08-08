# AI-Assisted Repository & PR Review Platform — Backend

A backend service for a lightweight, GitHub-inspired code collaboration platform where every pull request is checked against **configurable repository rules** and reviewed by **Google Gemini** before a human ever looks at it. Repository owners can invite contributors, define per-repo code-quality rules, and accept or reject AI-scored pull requests — all backed by a full notification, activity-feed, and search layer.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [API Overview](#api-overview)
- [Data Model](#data-model)
- [Security Notes](#security-notes)
- [Known Gaps / Work in Progress](#known-gaps--work-in-progress)
- [License](#license)

---

## Key Features

### Authentication
- Dual-channel registration: sign up with **email or phone**, verified via a 6-digit OTP (emailed via Nodemailer or texted via Twilio).
- Unverified accounts are automatically cleaned up when a new registration attempt reuses the same username/email/phone.
- JWT access + refresh tokens issued as `httpOnly` cookies on login, with a dedicated refresh endpoint.
- Forgot/reset password via a emailed, SHA-256-hashed, time-limited reset token; phone users get an OTP-based reset instead.
- Profile email management for phone-only accounts — add or change an email with its own OTP verification step, without touching the login password.

### Repositories & Files
- Create, list, update, and delete repositories, with `public`/`private` visibility.
- Per-repository **configurable code rules** (see below) validated against a fixed allow-list (`allowedRules.js`) with type checking, so only supported rules with the right value type can be added.
- File CRUD scoped to a repository, with a `versions[]` history embedded on each file (content, commit message, author, timestamp) and an auto-computed byte `size` on save.
- Owner/contributor/public-visibility access control enforced at the controller level on every read and write.

### Pull Requests + AI Code Review
- Creating a PR runs the new content through two layers before it's stored:
  1. **Rule engine** — runs every active repository rule (see table below) against the diff and commit message.
  2. **AI review** — sends the previous file version, the new version, the commit message, and any rule violations to **Gemini 2.5 Flash**, which is prompted to diff-review (not review in isolation), and returns structured JSON: a change summary, a `good`/`bad` status, categorized issues (`critical`/`warning`/`suggestion`), improvement suggestions, and commit-message feedback.
  3. If the Gemini call fails or returns malformed output, the endpoint **degrades gracefully**: the PR is still created, falling back to a rule-only verdict instead of failing the request.
- Duplicate-PR guards: rejects a new PR if a pending PR already exists for the file, or if the new content is identical to the last PR or the current file content.
- Repository owner accepts or rejects each PR; accepting appends a new version to the file and updates its live content, both wrapped in the same request.

### Contributors & Invitations
- Owner-only contributor invitations by username, sent as an **emailed accept/decline link** with a 7-day-expiring token (`Invitation` model, TTL-indexed for auto-cleanup).
- Accept/decline/cancel invitation endpoints, plus listing pending invitations and direct contributor add/remove.

### Notifications & Activity Feed
- In-app notifications for PR creation, acceptance/rejection, comments, and contributor changes, with read/unread state, per-notification and bulk delete, and an unread-count endpoint.
- A parallel, repo-scoped **activity log** (`Activity` model) capturing every meaningful event (repo created, file changed, PR lifecycle, contributor changes, rule updates) for both a repo-level feed and a personal "my activity" feed.

### Comments
- Threaded comments on a pull request, with author-only edit (flagged `isEdited`) and delete.

### Search & Stats
- Global and scoped search (repositories, users, files, pull requests) using case-insensitive regex matching, respecting the same visibility/ownership rules as the rest of the API.
- Aggregated **repository stats**: PR counts by status, acceptance rate, AI good/bad review counts, top rule violations, most active contributors, most-edited files, comment totals, and recent activity — all via MongoDB aggregation pipelines.
- Aggregated **per-user stats**: repos owned/contributed, PR history and acceptance rate, personal top rule violations, most-active repos, and unread notification count.

---

## Tech Stack

- **Runtime & Framework**: Node.js (ES Modules) + Express 5
- **Database & ODM**: MongoDB + Mongoose 9
- **Authentication**: JWT (`jsonwebtoken`) access + refresh tokens in `httpOnly` cookies, bcrypt password hashing
- **AI**: `@google/generative-ai` (Gemini 2.5 Flash) for automated PR/code review
- **Email**: Nodemailer (Gmail transport) — OTPs, password resets, contributor invitations
- **SMS**: Twilio — phone-based OTP registration and password reset
- **Dev tooling**: nodemon

> No test suite, Docker setup, or `.env.example` currently exists in this project — see [Known Gaps](#known-gaps--work-in-progress).

---

## System Architecture

```mermaid
flowchart TB
    Client["Client App / API Client"]

    subgraph API["Express 5 Backend API Server"]
        MW["Middleware Layer (CORS, Body Parser, Cookie Parser)"]
        AUTH["Auth Middleware (JWT Token Verification)"]
        ERR["Centralized Error Handler"]
        
        subgraph Routers["API Route Handlers"]
            R1["/users - Auth & Profile"]
            R2["/repos - Repositories & Rules"]
            R3["/files - File Management"]
            R4["/pr - Pull Requests & AI Review"]
            R5["/notifications - In-App Alerts"]
            R6["/stats - Aggregated Analytics"]
            R7["/search - Global Search"]
            R8["/activity - Audit Feed"]
        end
    end

    subgraph Services["Databases & External APIs"]
        DB[("MongoDB Database")]
        GEMINI["Google Gemini 2.5 Flash"]
        SMTP["Nodemailer Gmail SMTP"]
        TWILIO["Twilio SMS API"]
    end

    Client --> MW
    MW --> Routers
    Routers --> AUTH
    AUTH --> DB
    R4 --> GEMINI
    R1 --> SMTP
    R1 --> TWILIO
    Routers --> ERR
```

### Request Pipeline

Defined in `app.js`, in order:

1. **CORS** — origin from `CORS_ORIGIN`, credentials enabled (required for cookie-based auth).
2. **Body parsing** — `express.json({ limit: "16kb" })` and `express.urlencoded({ extended: true })`.
3. **cookie-parser** — reads `accessToken` / `refreshToken` cookies.
4. **Health check** — `GET /api/v1/health` is mounted before any router, unauthenticated.
5. **Feature routers**, all under `/api/v1/...` (see [API Overview](#api-overview)).
6. **Centralized error handler** — normalizes any thrown `ApiError` (or unexpected error) into a consistent JSON response, including a stack trace only when `NODE_ENV=development`.

> Note: unlike some Express 4 setups, this project runs **Express 5**. There is no Helmet, rate-limiting, or NoSQL-sanitization middleware currently wired into `app.js` — see [Known Gaps](#known-gaps--work-in-progress).

### Auth Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Client
    participant API as Express API
    participant DB as MongoDB
    participant Notify as Email / SMS

    User->>API: POST /users/register (Email or Phone)
    API->>DB: Cleanup stale unverified accounts
    API->>DB: Save unverified User + 6-digit OTP
    API->>Notify: Send OTP via Nodemailer or Twilio
    API-->>User: 201 Created (OTP Sent)

    User->>API: POST /users/verify-otp (OTP)
    API->>DB: Verify OTP & mark user verified
    API-->>User: 200 OK (Account Verified)

    User->>API: POST /users/login (Credentials)
    API->>DB: Verify password (bcrypt)
    API->>DB: Save refresh token
    API-->>User: 200 OK (Set httpOnly Cookies)

    User->>API: Request protected route (Cookie or Bearer)
    API->>API: auth.middleware verifies JWT token
    API->>DB: Load user profile
    API-->>User: 200 OK (Protected Data)
```

### Pull Request Review Flow

```mermaid
flowchart TD
    A[Contributor Submits PR] --> B{Duplicate Check}
    B -->|Pending PR exists or content unchanged| C[400/409 Error - PR Rejected]
    
    B -->|Validation Passed| D[Rule Engine: Evaluate Active Repo Rules]
    D --> E[Gemini 2.5 Flash: Compare Previous vs New Content]
    
    E -->|AI Success| F[Structured AI Review: Status, Issues, Fixes]
    E -->|AI Failure / Error| G[Fallback: Rule-Only Verdict]
    
    F --> H[Save PullRequest - Status: pending]
    G --> H
    
    H --> I[Notify Repo Owner & Log Activity]
    I --> J{Owner Decision}
    
    J -->|Accept| K[Status: accepted - Append New Version & Live Content]
    J -->|Reject| L[Status: rejected]
    
    K --> M[Notify PR Author & Log Activity]
    L --> M
```

### Configurable Repository Rules

Rules are validated against a fixed allow-list (`utils/allowedRules.js`) before being stored on a repository, and evaluated per-PR in `pullRequest.controller.js`:

| Rule | Type | Default | Checks |
|---|---|---|---|
| `minCommitMessageLength` | number | `5` | Commit message must be at least N characters |
| `disallowTodo` | boolean | `false` | Rejects content containing `TODO` |
| `disallowConsoleLog` | boolean | `false` | Rejects content containing `console.log` |
| `disallowVar` | boolean | `false` | Rejects use of the `var` keyword |
| `disallowDebugger` | boolean | `false` | Rejects a `debugger` statement |
| `requireIssueLink` | boolean | `false` | Commit message must reference an issue (`#123`) |
| `maxFileLines` | number | `300` | File must not exceed N lines |

---

## Project Structure

```
AI-Assisted-Repository-PR-Review-Platform/
└── backend/
    ├── src/
    │   ├── app.js                  # Express app, middleware & route wiring
    │   ├── server.js               # Entry point — loads env, connects DB, starts server
    │   ├── config/db.js            # MongoDB connection (mongoose.connect)
    │   ├── middlewares/
    │   │   ├── auth.middleware.js  # JWT verification (cookie or Bearer header)
    │   │   └── error.middleware.js # Centralized error -> JSON response
    │   ├── models/                 # Mongoose schemas
    │   │   ├── user.model.js
    │   │   ├── repository.model.js
    │   │   ├── file.model.js
    │   │   ├── pullRequest.model.js
    │   │   ├── comment.model.js
    │   │   ├── notification.model.js
    │   │   ├── activity.model.js
    │   │   └── invitation.model.js
    │   ├── controllers/            # One controller per domain
    │   │   ├── user.controller.js
    │   │   ├── repository.controller.js
    │   │   ├── file.controller.js
    │   │   ├── pullRequest.controller.js   # rule engine + Gemini AI review
    │   │   ├── contributor.controller.js
    │   │   ├── comment.controller.js
    │   │   ├── notification.controller.js
    │   │   ├── activity.controller.js
    │   │   ├── stats.controller.js
    │   │   └── search.controller.js
    │   ├── routes/                 # One router per domain, mirrors controllers/
    │   └── utils/
    │       ├── ApiError.js / ApiResponse.js / asyncHandler.js
    │       ├── allowedRules.js     # Rule allow-list + type definitions
    │       ├── generateOtp.js
    │       ├── email.js            # Nodemailer: OTP, reset, invitation emails
    │       ├── sms.js              # Twilio: phone OTP
    │       ├── createNotification.js
    │       └── createActivity.js
    ├── package.json
    └── .gitignore
```

> `src/index.js` and `src/db/index.js` exist in the repo but are currently empty — `server.js` and `config/db.js` are the real entry point and DB connector.

---

## Prerequisites

- **Node.js** (ES Modules support required — Node 18+ recommended) and npm
- **MongoDB** — local instance or a hosted cluster (e.g. MongoDB Atlas)
- Accounts/API keys for:
  - **Google AI Studio** — Gemini API key for AI PR review
  - **Gmail account with an App Password** — Nodemailer sends via `service: "gmail"`
  - **Twilio** — Account SID, Auth Token, and a phone number for SMS OTP

---

## Environment Variables

There is no `.env.example` in the repository — the variables below are inferred directly from the code (`config/db.js`, `user.controller.js`, `pullRequest.controller.js`, `email.js`, `sms.js`). Create a `.env` file inside `backend/` with:

| Variable | Used in | Purpose |
|---|---|---|
| `PORT` | `server.js` | Port the server listens on (defaults to `8000` if unset) |
| `MONGODB_URI` | `config/db.js` | MongoDB connection string |
| `CORS_ORIGIN` | `app.js` | Allowed origin for CORS (credentialed requests) |
| `NODE_ENV` | `error.middleware.js`, cookie options | `development` enables error stack traces and disables the `secure` cookie flag |
| `ACCESS_TOKEN_SECRET` | `user.model.js` | Secret used to sign JWT access tokens |
| `ACCESS_TOKEN_EXPIRY` | `user.model.js` | Access token expiry (defaults to `1d`) |
| `REFRESH_TOKEN_SECRET` | `user.model.js` | Secret used to sign JWT refresh tokens |
| `REFRESH_TOKEN_EXPIRY` | `user.model.js` | Refresh token expiry (defaults to `7d`) |
| `GEMINI_API_KEY` | `pullRequest.controller.js` | Google Generative AI API key (Gemini 2.5 Flash) for PR review |
| `EMAIL_USER` | `email.js` | Gmail address used as the SMTP sender |
| `EMAIL_PASS` | `email.js` | Gmail App Password for the above account |
| `FRONTEND_URL` | `user.controller.js` | Base URL used to build the password-reset link sent by email |
| `TWILIO_ACCOUNT_SID` | `sms.js` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | `sms.js` | Twilio auth token |
| `TWILIO_PHONE_NUMBER` | `sms.js` | Twilio phone number OTP SMS is sent from |

---

## Installation & Setup

```bash
cd AI-Assisted-Repository-PR-Review-Platform/backend
npm install

# create backend/.env with the variables listed above

npm run dev
```

This runs `nodemon src/server.js`. The server connects to MongoDB first and only starts listening once the connection succeeds; on failure it logs the error and exits without binding a port.

There is currently no `build`/`start` script for production and no Dockerfile — see [Known Gaps](#known-gaps--work-in-progress).

---

## API Overview

All routes are mounted under `/api/v1`. `verifyJWT` = requires a valid access token (cookie or `Authorization: Bearer`).

| Route Prefix | Module | Notes |
|---|---|---|
| `GET /api/v1/health` | Health check | Public, unauthenticated |
| `/api/v1/users` | Auth & profile | `register`, `verify-otp`, `login`, `forgot-password`, `reset-password/:token`, `refresh-token` are public; `logout`, `current-user`, `change-password`, `update-profile`, `add-email`, `verify-profile-email` require auth |
| `/api/v1/repos` | Repositories | Full CRUD + `GET /:repoId/rules`; also hosts the contributor sub-routes (mounted twice in `app.js` under the same prefix) |
| `/api/v1/repos` (contributor routes) | Contributors & invitations | `POST /:repoId/contributors`, `POST /:repoId/contributors/invite`, `POST /contributors/accept/:token`, `POST /contributors/decline/:token`, `GET /:repoId/contributors/invitations`, `DELETE /contributors/invitations/:invitationId`, `DELETE /:repoId/contributors/:userId`, `GET /:repoId/contributors` |
| `/api/v1/files` | Files | `POST /:repoId`, `GET /:repoId`, `GET/PATCH/DELETE /file/:fileId` |
| `/api/v1/pr` | Pull requests | `POST /file/:fileId` (create + trigger rule engine & AI review), `PATCH /:prId/review` (accept/reject), `GET /repo/:repoId` |
| `/api/v1/pr` (comment routes) | Comments | `POST/GET /:prId/comments`, `PATCH/DELETE /comments/:commentId` |
| `/api/v1/notifications` | Notifications | List, unread count, mark one/all read, delete one/all |
| `/api/v1/stats` | Analytics | `GET /repo/:repoId`, `GET /user/me` |
| `/api/v1/search` | Search | `GET /` (global), `/repos`, `/users`, `/files`, `/prs` |
| `/api/v1/activity` | Activity feed | `GET /repo/:repoId`, `GET /me` |

---

## Data Model

| Model | Key relationships |
|---|---|
| `User` | Base identity — email/phone dual-auth, OTP fields, JWT refresh token, password-reset token |
| `Repository` | Belongs to an owning `User`; has a `contributors[]` list of `User`s; holds a free-form `rules` object validated against `allowedRules` |
| `File` | Belongs to a `Repository`; embeds a `versions[]` history (content, message, `updatedBy` → `User`); unique `(name, repository)` pair |
| `PullRequest` | Belongs to a `Repository` and a `File`; embeds `ruleResult` (rule-engine output) and `aiResult` (Gemini output); tracks `status` and `reviewedBy`/`reviewedAt` |
| `Comment` | Belongs to a `PullRequest` and `Repository`; authored by a `User` |
| `Invitation` | Links a `Repository`, the inviting `User`, and the invited `User`/email; TTL-indexed on `expiresAt` for automatic expiry |
| `Notification` | `recipient`/`sender` are `User`s; optionally links a `Repository`, `PullRequest`, or `Comment`; tracks `isRead` |
| `Activity` | Repo-scoped event log; links `Repository`, `performedBy` (`User`), and optionally a `File`, `PullRequest`, `Comment`, or `targetUser` |

---

## Security Notes

- Passwords hashed with bcrypt (10 salt rounds) via a Mongoose `pre("save")` hook.
- JWT access + refresh tokens, stored as `httpOnly` cookies with `sameSite: "strict"` and `secure` enabled in production.
- Refresh tokens are stored server-side on the `User` document and compared on refresh, so a stolen refresh token can be invalidated by clearing it (e.g. on logout).
- Password-reset tokens are generated with `crypto.randomBytes` and only the **SHA-256 hash** is persisted — the raw token is emailed and never stored.
- Invitation tokens are time-limited (7 days) and expire automatically via a MongoDB TTL index.
- Access control (owner / contributor / public) is enforced explicitly in each controller rather than via a shared authorization middleware — worth centralizing if the rule set grows.

---

## Known Gaps / Work in Progress

Called out here rather than glossed over, since this reflects the current state of the code, not a hypothetical:

- **No `.env.example`** — environment variables in this README were reverse-engineered from the source; double-check against the code if it evolves.
- **No rate limiting, Helmet, or NoSQL-injection sanitization** in `app.js`, unlike a typical production-hardened Express setup.
- **No automated tests** — `npm test` is a placeholder (`"Error: no test specified"`).
- **No Dockerfile / docker-compose** for this project.
- `src/index.js` and `src/db/index.js` are empty, unused files left over from scaffolding.
- `contributor.routes.js` is mounted on the same `/api/v1/repos` prefix as `repository.routes.js` (two separate `app.use()` calls to the same path) — functionally fine since Express merges them, but worth knowing when reading `app.js`.
- The AI review prompt and parsing (`getAIReview` in `pullRequest.controller.js`) expects Gemini to return raw JSON and extracts it via regex (`/\{[\s\S]*\}/`) rather than using a strict JSON-mode response — malformed AI output falls back to a rule-only verdict rather than failing the request, but it's not schema-validated beyond that.

---

## License

`ISC` (per `package.json`). No author field is currently set.
