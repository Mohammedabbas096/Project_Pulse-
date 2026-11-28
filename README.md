# ProjectPulse — AI Project Risk Manager

> **Identify. Assess. Mitigate. Manage.**

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![SQLite / PostgreSQL](https://img.shields.io/badge/Database-SQLite%2FPostgreSQL-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![Google Gemini](https://img.shields.io/badge/AI_Engine-Google_Gemini-4285F4?style=flat-square&logo=google)](https://aistudio.google.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)

---

## 📌 Academic Project Context

- **Course**: CPSC 8820-01 — Planning and Management of Software Projects
- **Term**: Fall 2026
- **Institution**: Governors State University
- **Deliverable**: Full-Stack Web Application (Phase 1 & Phase 2 Integration)

### 👥 Project Team
- **Ghouse Mohiuddin Mohammed** — Project Lead & Full-Stack Engineer *(Planning & Software Engineering Development)*
- **Muzammil Ullah Hussaini Syed** — Systems & Risk Analytics Architect *(Software Risk Analytics & Database Architecture)*

---

## 🎯 Project Purpose & Mission

> *"Our mission is to develop an intelligent and accessible project risk management platform that helps software teams identify potential risks early, assess their impact, and make informed mitigation decisions throughout the project lifecycle."*

Software engineering projects frequently face schedule slippage, resource constraints, scope drift, dependency blockers, and budget risks. **ProjectPulse** centralizes project health telemetry and provides **human-in-the-loop AI decision support** to surface latent risk vectors before they delay critical milestones.

---

## 🚀 Fully Implemented Platform Capabilities

### 1. **Project Health Telemetry Dashboard (`/dashboard`)**
- Aggregate real-time database telemetry across all active software portfolios.
- Dynamic weighted Health Score gauge (0–100%) incorporating overdue tasks, blocked dependencies, and open risk severity tiers.
- Quick action panels for immediate risk items and project creation.

### 2. **Project Portfolio Management (`/projects` & `/projects/[id]`)**
- Full CRUD operations for projects with custom metadata (start date, target release, owner, status, and health index).
- Interactive project detail workspace with tabbed navigation for associated Tasks, Milestones, and Risk Logs.

### 3. **Task & Deliverable Tracking (`/tasks`)**
- Full task management with statuses (`To Do`, `In Progress`, `Blocked`, `Completed`) and priority badges (`Low`, `Medium`, `High`, `Critical`).
- Status-based filtering, assignee tracking, and automated schedule overdue warnings.

### 4. **Milestone Cutoff Tracking (`/milestones`)**
- Target release gate tracking with countdown calculations (e.g. days remaining vs overdue status).
- Sprint cutoff tracking linked to software project portfolios.

### 5. **Core Risk Register & Severity Scoring Matrix (`/risks` & `/risks/[id]`)**
- **Flagship Feature**: Category classification (`Schedule`, `Scope`, `Resource`, `Technical`, `Dependency`, `Budget`, `Security`).
- **Deterministic 1–100 Risk Severity Score Formula**:
  $$\text{Severity Score} = \min\left(100, \text{Math.round}\left(\frac{\text{Probability} \times \text{Impact}}{25} \times 100 \times \text{Category Multiplier}\right)\right)$$
- Severity Tier classification (`Critical`, `High`, `Medium`, `Low`).
- Detailed Mitigation Strategies and Emergency Contingency Protocols.
- Category filtering and single risk detail inspection views.

### 6. **AI-Assisted Risk Diagnostic Console with Google Gemini (`/ai-assistant`)**
- Server-side AI analysis route (`/api/ai/analyze`) querying official **Google Gemini API** (`@google/genai`) using configurable model (`GEMINI_MODEL`, default `gemini-2.5-flash`).
- Includes a **Deterministic Heuristic Risk Engine fallback** when `GEMINI_API_KEY` is absent, ensuring 100% reliable execution out-of-the-box.
- Interactive **"Accept & Save to Risk Register"** workflow allowing project leads to review AI recommendations before saving them directly to the Prisma database.

### 7. **Executive Health Reports (`/reports`)**
- Portfolio summary matrix exporting project health, task completion ratios, critical risk counts, and top risk vectors.
- Native browser print and PDF export layout support.

---

## 🤖 Google Gemini API Integration

ProjectPulse integrates the official **Google Gen AI SDK** (`@google/genai`) on the server:
- **Server-Only API Key**: `GEMINI_API_KEY` is read strictly on the server (`lib/services/aiService.ts`) and is never leaked to browser JS client bundles.
- **Configurable Model**: Set `GEMINI_MODEL="gemini-2.5-flash"` in `.env`.
- **Structured JSON Validation**: Prompt enforces JSON schemas which are parsed and validated server-side before returning to the UI.
- **Heuristic Fallback Engine**: If `GEMINI_API_KEY` is missing or the API call experiences a rate-limit error, the system seamlessly falls back to the heuristic rule engine and tags recommendations as `source: 'ProjectPulse-Heuristic-Engine'` and `isSimulated: true`.

---

## 🛠️ Technology Stack & Data Architecture

- **Framework**: Next.js 14+ (App Router, Server Actions, API Routes)
- **Database & ORM**: SQLite (`dev.db`) for zero-config local development, fully compatible with cloud PostgreSQL via Prisma ORM (`prisma/schema.prisma` / `prisma/schema.postgresql.prisma`).
- **Authentication**: Clerk Authentication (`@clerk/nextjs`) with fallback Developer Auth Sessions for local development.
- **AI Integration**: Google Gen AI SDK (`@google/genai`) with structured JSON responses + Heuristic Fallback Engine.
- **Styling & Aesthetics**: Preserved dark navy Stitch design system (`#051424`, `#0b1d33`, `#102a48`, Cyan `#4cd7f6`, Indigo `#c0c1ff`, Plus Jakarta Sans / Inter typography).

---

## 💻 Local Setup & Execution

### 1. **Prerequisites**
- Node.js `v18+` or `v20+`
- npm `v9+`

### 2. **Installation**
```bash
npm install
```

### 3. **Database Initialization & Seeding**
Initialize local SQLite database and seed tagged demo records:
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. **Run Automated Test Suite**
```bash
npm test
```
Executes automated unit and integration tests for risk scoring formulas, production authentication bypass guards, Google Gemini API fallback logic, and database CRUD operations.

### 5. **Run Local Development Server**
```bash
npm run dev
```
Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard) to access the application workspace.

### 6. **Run Production Build**
```bash
npm run build
```

---

## 🔑 Environment Variables Setup (`.env`)

Create `.env` in the project root directory:

```env
# Database Connection (SQLite local dev; swap with PostgreSQL connection string for cloud deployment)
DATABASE_URL="file:./dev.db"

# Clerk Authentication Keys (Optional for local dev; Required for live production auth)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# Google Gemini API Configuration (Get API Key from https://aistudio.google.com)
GEMINI_API_KEY="AIzaSy..."
GEMINI_MODEL="gemini-2.5-flash"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## ☁️ Cloud Deployment Instructions (Vercel + Cloud PostgreSQL)

To deploy ProjectPulse to **Vercel** with **Neon / Supabase PostgreSQL**:

1. **Database Migration to PostgreSQL**:
   - Copy `prisma/schema.postgresql.prisma` to `prisma/schema.prisma`.
   - Set `DATABASE_URL` in Vercel to your PostgreSQL connection string (`postgres://...`).
   - Run `npx prisma db push` or `npx prisma migrate deploy` in your build script.
2. **Environment Configuration**:
   - Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `GEMINI_API_KEY`, and `GEMINI_MODEL` in Vercel Environment Variables.
3. **Vercel Build Command**:
   ```bash
   npx prisma db push && next build
   ```

---

## 📄 License & Academic Attribution

Developed for **CPSC 8820 — Planning and Management of Software Projects** at **Governors State University** (Fall 2026). All rights reserved.
