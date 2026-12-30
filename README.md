# BriefReady — Verified Scope Intelligence (VSI)

> From vague client requests to verified project clarity.

BriefReady transforms vague client requirements into structured, evidence-backed project briefs using **Evidence-First Requirement Verification** — classifying requirements as **Confirmed**, **Unclear**, or **Missing**, detecting ambiguities, generating clarification questions, and producing editable briefs.

## Current Stage

**Prompt 01/15 — Project Foundation & Architecture**

This stage establishes:
- Full-stack TypeScript monorepo structure (`client/` + `server/`).
- Design system tokens aligned with the reference mockups inside `media/`.
- Express + TypeScript backend with CORS, environment validation, centralized error handling, Mongoose database bootstrap, and `GET /api/health`.
- React + TypeScript + Vite + Tailwind CSS v4 frontend with React Router, responsive layout shell, and live `/api/health` connectivity status.

Authentication, project CRUD, requirement analysis, and AI verification are intentionally deferred to subsequent stages.

## Project Structure

```text
BriefReady/
├── media/                  # Mandatory design references (untouched)
│   ├── dashboard-reference.png
│   ├── briefready-uiux-overview.png
│   └── briefready-screen-reference.png
├── client/                 # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── server/                 # Node.js + Express + TypeScript + Mongoose
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Architecture Overview

- **Frontend (`client/`)**: Built with React 19, TypeScript, Vite, Tailwind CSS v4, and React Router. Uses a typed `apiClient` service targeting `VITE_API_BASE_URL` (defaulting to `/api`, proxied to `http://localhost:5000` in development).
- **Backend (`server/`)**: Built with Express 5, TypeScript, and Mongoose. Separates configuration, routes, controllers, services, middleware, models, types, and utilities.
- **Database**: MongoDB Atlas via Mongoose. If `MONGODB_URI` is not yet configured in `server/.env`, the server starts gracefully and reports `database.status: "unconfigured"` on `GET /api/health`.
- **Error Handling**: Centralized `ApiError` class, `notFoundHandler`, and `errorHandler` returning consistent JSON error envelopes.

## Design System Foundation

Brand tokens are defined in `client/src/index.css`:
- **Deep Navy**: `#110d24` / `#1a1533`
- **Rich Violet**: `#5b3df5` / `#6d4cff`
- **Electric Purple**: `#7c3aed` / `#8b5cf6`
- **Soft Lavender-White Background**: `#f6f5fd`
- **Card Surface**: `#ffffff`
- **Typography**: `Plus Jakarta Sans` / `Inter`
- **Verification Semantics**: Confirmed (`#10b981`), Unclear (`#f59e0b`), Missing (`#ef4444`)

## Local Setup

### Prerequisites
- Node.js 20+ (verified on v24.16.0)
- npm 10+
- MongoDB Atlas connection string (optional for Stage 01 health verification)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example files (never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `server/.env` with your MongoDB Atlas URI when ready:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/briefready?retryWrites=true&w=majority
```

### 3. Run Development Servers

Start backend (port `5000`):
```bash
npm run dev:server
```

Start frontend (port `5173`):
```bash
npm run dev:client
```

### 4. Verify Health Endpoint

```bash
curl http://localhost:5000/api/health
```

Expected response shape:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "BriefReady API",
    "environment": "development",
    "uptimeSeconds": 1,
    "database": {
      "status": "unconfigured"
    }
  },
  "timestamp": "2026-12-30T05:00:00.000Z"
}
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev:server` | Start Express API in watch mode (`tsx watch`) |
| `npm run dev:client` | Start Vite React development server |
| `npm run typecheck` | Type-check both `server` and `client` |
| `npm run build` | Compile TypeScript backend and build Vite frontend |
