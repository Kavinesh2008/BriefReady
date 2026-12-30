# BriefReady — Verified Scope Intelligence (VSI)

> **From vague client requests to verified project clarity.**

BriefReady transforms vague client requests into structured, evidence-backed project briefs using **Evidence-First Requirement Verification**. Every extracted requirement is tied to an exact verbatim quotation from the client's original text, classified as **Confirmed**, **Unclear**, or **Missing**, checked against category-specific decision checklists, converted into prioritized clarification questions, and compiled into an editable project brief with PDF and print export.

---

## 1. Problem Statement

Freelancers, agencies, and software teams frequently receive informal, ambiguous client messages such as:

> *"We need a modern website for our bakery quickly. It should have a menu page and contact form. Maybe online ordering later. I'll provide the photos."*

Jumping straight into development causes scope creep, missed deadlines, disputed deliverables, and unpaid rework because tentative ideas, vague expectations, and missing project decisions are treated as confirmed facts.

## 2. Solution Description

BriefReady enforces an **Evidence-First** workflow:
- Stores the client's original request verbatim (preserving wording, punctuation, capitalization, and line breaks).
- Never marks a candidate requirement as `Confirmed` without an exact substring quotation and passing verification checks.
- Keeps tentative, negated, contradictory, and ambiguous items clearly flagged for review.
- Separates unanswered **Missing Decisions** from actual client statements (never fabricating source quotations).
- Uses `To be confirmed` whenever details are unknown instead of inventing dates, budgets, or deliverables.

## 3. Core Features

- **Secure Authentication**: Registration, login, logout, and session persistence via bcryptjs-hashed passwords and signed JWT stored in **HTTP-only cookies** (no tokens in `localStorage`).
- **Project Management**: Full CRUD with pagination, search, status filtering (`Draft`, `Analyzed`, `Completed`), ownership isolation, and cascade deletion of associated analyses.
- **Live Dashboard**: Real `/api/health` connectivity status and real MongoDB-derived project statistics (`Total`, `Draft`, `Analyzed`, `Completed`) and recent projects.
- **Verbatim Request Ingestion**: Stores `originalRequest` unmodified while building a separate `normalizedText` copy for processing.
- **Unified 7-Tab Verification Workspace**: `Overview`, `Original Request` (with quotation highlighting & copy), `Requirements` (filterable), `Evidence Verification`, `Project Coverage`, `Clarification Questions`, and `Project Brief`.
- **Report Export**: Multi-page branded **PDF export** (`jsPDF`) with page numbers and a clean **Print-Friendly View** (`@media print`).
- **Responsive Design System**: Deep navy, rich violet, electric purple, and soft lavender-white SaaS interface built with Tailwind CSS v4 and 17 reusable UI components.

## 4. Five Intelligence Engines

All five engines run deterministically on the backend with zero external AI API key required:

1. **Candidate Requirement Extraction** (`server/src/services/requirementExtraction.service.ts`) — Extracts deliverables, features, technical constraints, dates/vague timelines, client/developer responsibilities, design preferences, and tentative requests. Enforces `originalRequest.includes(sourceEvidence)`.
2. **Source Evidence Verification Engine** (`server/src/services/evidenceVerification.service.ts`) — Runs 5 checks: exact substring matching, meaning support, tentative wording detection, negation detection, and cross-sentence contradiction detection (`Verified`, `Needs Review`, `Unsupported`, `Contradictory`).
3. **Three-Status Classification & Ambiguity Detection** (`requirementClassification.service.ts`, `ambiguityDetection.service.ts`) — Classifies every item into `Confirmed`, `Unclear`, or `Missing`, records structured ambiguities, and never promotes unsupported, tentative, negated, or contradictory items to `Confirmed`.
4. **Context-Aware Project Coverage Engine** (`server/src/services/projectCoverage.service.ts`) — Evaluates requests against category-specific checklists (**Website Development**, **E-commerce Website**, **Mobile Application**, **General Software Project**, and **General Checklist** fallback), avoiding duplicates and marking addressed items (e.g., client-provided photos) accurately.
5. **Clarification Question & Project Brief Engines** (`clarificationQuestion.service.ts`, `projectBrief.service.ts`) — Generates prioritized (`High`/`Medium`/`Low`), single-decision client questions (preserving `Answered`/`Skipped` statuses on re-run) and compiles a 10-section editable project brief with versioning (`briefVersion`, `briefStatus`).

## 5. Seven-Stage Workflow

1. **Ingest** client request verbatim.
2. **Extract** unverified candidate requirements with exact quotations.
3. **Verify** source evidence, meaning support, tentative, negation, and contradictions.
4. **Classify** requirements into Confirmed, Unclear, and Missing decisions + detect ambiguities.
5. **Check Coverage** against the project category's decision checklist.
6. **Generate Questions** prioritized for client clarification (edit, copy, Answered, Skip).
7. **Build & Export Brief** — edit sections, save versions, print, or export a multi-page PDF report.

## 6. Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router 7, Lucide React, jsPDF |
| Backend | Node.js, Express 5, TypeScript, Mongoose 8, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `cors`, `dotenv` |
| Database | MongoDB Atlas |
| Deployment | Vercel (`client/`) + Render (`server/`) |

## 7. System Architecture

- **Frontend (`client/`)**: Typed `apiClient` using `fetch` with `credentials: 'include'`, centralized `AuthContext`, `ProtectedRoute` / `GuestRoute` guards, modular layout shell (`AppLayout`, `Sidebar`, `TopNavbar`), and 17 reusable UI components.
- **Backend (`server/`)**: Layered Express architecture (`config/` → `routes/` → `middleware/` → `controllers/` → `services/` → `models/` → `utils/`). All project and analysis routes require `requireAuth` and enforce `userId` ownership from the verified JWT cookie.
- **Database**: `User`, `Project`, and `Analysis` collections with ObjectId references, compound indexes, schema validation, and cascade analysis deletion when a project is deleted.

## 8. Folder Structure

```text
BriefReady/
├── media/                          # Design reference images
│   ├── dashboard-reference.png
│   ├── briefready-uiux-overview.png
│   └── briefready-screen-reference.png
├── client/                         # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/             # auth/, analysis/, common/, dashboard/, projects/, ui/
│   │   ├── context/                # AuthContext.tsx
│   │   ├── hooks/                  # useAuth, useDashboardData, useHealthCheck
│   │   ├── layouts/                # AppLayout, AuthLayout, Sidebar, TopNavbar, etc.
│   │   ├── pages/                  # Dashboard, Login, Register, Projects, NewAnalysis,
│   │   │                           # AnalysisResultPage (7-tab workspace), WorkspaceHubPage, Settings
│   │   ├── services/               # apiClient, authService, projectService, analysisService, healthService
│   │   ├── types/                  # TypeScript interfaces
│   │   └── utils/                  # exportReportPdf.ts, formatters.ts
│   ├── .env.example
│   ├── vercel.json                 # SPA routing fallback for Vercel
│   └── package.json
├── server/                         # Node.js + Express + TypeScript + Mongoose
│   ├── src/
│   │   ├── config/                 # env.ts, database.ts
│   │   ├── controllers/            # auth, project, analysis, health
│   │   ├── middleware/             # auth.middleware, errorHandler, notFound
│   │   ├── models/                 # user.model, project.model, analysis.model
│   │   ├── routes/                 # index, auth, project, analysis, health
│   │   ├── services/               # auth, project, analysis, ingestion, extraction,
│   │   │                           # verification, ambiguity, classification, coverage,
│   │   │                           # questions, brief, health
│   │   ├── types/                  # api.types.ts, express.d.ts
│   │   └── utils/                  # apiError, jwt, logger, validation
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
├── render.yaml                     # Render production backend blueprint
└── README.md
```

## 9. Design References

Design guidance is stored in `media/`:
- `media/dashboard-reference.png` (primary dashboard layout authority)
- `media/briefready-uiux-overview.png` (product identity & screen flows)
- `media/briefready-screen-reference.png` (auth, projects, settings, mobile views)

*(Actual live application screenshots can be captured once MongoDB Atlas and local `.env` files are configured.)*

## 10. Local Installation Instructions

### Prerequisites
- **Node.js** 20+ (verified on v24.16.0)
- **npm** 10+
- **MongoDB Atlas** cluster (or local MongoDB URI)

### Step 1 — Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### Step 2 — Configure Environment Variables

Copy the example files (never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```env
NODE_ENV=development
PORT=5000
APP_NAME=BriefReady API
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/briefready?retryWrites=true&w=majority
JWT_SECRET=<replace-with-a-long-random-secret>
JWT_EXPIRES_IN=7d
COOKIE_NAME=briefready_token
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

Edit `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 3 — Start Development Servers

Run in two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:client
```

### Step 4 — Verify Health Endpoint

```bash
curl http://localhost:5000/api/health
```

### Root Scripts

| Command | Description |
| --- | --- |
| `npm run dev:server` | Start Express API in watch mode (`tsx watch`) |
| `npm run dev:client` | Start Vite React development server |
| `npm run typecheck` | Run TypeScript checks for both `server` and `client` |
| `npm run build` | Build both `server` (`dist/`) and `client` (`dist/`) |

## 11. API Overview

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `POST` | `/api/auth/register` | Public | Create user & set HTTP-only JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Required | Retrieve authenticated user profile |
| `POST` | `/api/projects` | Required | Create a project |
| `GET` | `/api/projects` | Required | List user's projects (pagination, search, status filter) |
| `GET` | `/api/projects/stats` | Required | Live DB project status counts |
| `GET` | `/api/projects/:id` | Required | Get owned project by ID |
| `PUT` | `/api/projects/:id` | Required | Update owned project |
| `DELETE` | `/api/projects/:id` | Required | Delete owned project & cascade-delete analyses |
| `POST` | `/api/projects/:projectId/analyses` | Required | Ingest request verbatim & extract candidates |
| `GET` | `/api/projects/:projectId/analyses` | Required | List analyses for an owned project |
| `GET` | `/api/analyses/:analysisId` | Required | Retrieve owned analysis + linked project |
| `POST` | `/api/analyses/:analysisId/verify` | Required | Run evidence verification checks |
| `POST` | `/api/analyses/:analysisId/classify` | Required | Run 3-status classification & ambiguity detection |
| `POST` | `/api/analyses/:analysisId/coverage` | Required | Run context-aware project coverage checklist |
| `POST` | `/api/analyses/:analysisId/questions` | Required | Generate prioritized clarification questions |
| `GET` | `/api/analyses/:analysisId/questions` | Required | Retrieve saved clarification questions |
| `PATCH` | `/api/analyses/:analysisId/questions/:questionId` | Required | Edit question text or status (`Pending`/`Answered`/`Skipped`) |
| `POST` | `/api/analyses/:analysisId/brief` | Required | Generate/regenerate structured project brief |
| `GET` | `/api/analyses/:analysisId/brief` | Required | Retrieve saved project brief |
| `PATCH` | `/api/analyses/:analysisId/brief` | Required | Update editable brief sections & bump version |

## 12. Production Deployment

### Backend — Render (`render.yaml`)
1. Push your repository to GitHub and create a new **Web Service** on Render (or import `render.yaml`).
2. Root directory: `server` | Build: `npm install && npm run build` | Start: `npm start` | Health check: `/api/health`.
3. Set environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `CLIENT_URL=https://<your-vercel-domain>`
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=none` *(required when frontend and backend are on different domains)*

### Frontend — Vercel (`client/vercel.json`)
1. Import your GitHub repository in Vercel.
2. Set **Root Directory** to `client`.
3. Build Command: `npm run build` | Output Directory: `dist`.
4. Set Environment Variable: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
5. `client/vercel.json` handles SPA routing fallback (`/(.*) -> /index.html`).

> **Cross-site cookie note:** Modern browsers (especially Safari) may block third-party cookies across different domains even with `SameSite=None; Secure`. For maximum compatibility, attach a custom subdomain on the same parent domain (e.g., `app.yourdomain.com` + `api.yourdomain.com`) or proxy `/api/*` through Vercel rewrites so cookies remain first-party.

## 13. Security & Privacy Considerations

- Passwords hashed with `bcryptjs` (12 salt rounds); `password` field has `select: false`.
- Signed JWT stored exclusively in HTTP-only cookies (never `localStorage`).
- Ownership enforced server-side using `req.user.id` on every project, analysis, question, and brief endpoint.
- Strict CORS origin allowlist with `credentials: true`.
- Client-submitted text is treated strictly as untrusted data.
- Malformed JSON, invalid ObjectIds, and validation errors return clean `400` responses without exposing stack traces.

## 14. Troubleshooting

- **`database.status: "unconfigured"` on `/api/health`**: Ensure `server/.env` exists and `MONGODB_URI` is set.
- **CORS errors in browser**: Confirm `CLIENT_URL` in `server/.env` matches your exact frontend origin (no trailing slash).
- **401 errors after login**: Verify `VITE_API_BASE_URL` uses HTTPS in production and `COOKIE_SECURE=true` / `COOKIE_SAME_SITE=none`.
- **MongoDB connection timeout**: Confirm your IP (or `0.0.0.0/0` for Render) is allowlisted in MongoDB Atlas Network Access.

## 15. Known Limitations

- Deterministic rule-based extraction/verification engines prioritize transparency and zero-key reliability over deep semantic paraphrasing.
- Client bundle includes `jspdf` / `html2canvas` eagerly (~795 kB minified); dynamic import code-splitting can optimize initial load time.
- Live cloud deployments require manual authorization on your MongoDB Atlas, Render, and Vercel accounts.

## 16. Future Improvements

- Optional LLM-assisted candidate extraction & wording refinement behind the existing authoritative exact-substring verification layer.
- Team collaboration and shareable read-only client portals.
- Client email/link submission directly for answering clarification questions.
- Automated Playwright end-to-end tests and dynamic `import('jspdf')` code-splitting.
