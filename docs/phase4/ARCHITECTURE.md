# ProjectPulse — Architecture & Technical Design Document

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — System Architecture, Design Models & Component Interactions  

---

## 1. System Architecture Overview

ProjectPulse is built on a modern, multi-tier software architecture utilizing the **Next.js App Router (React Server & Client Components)**, **Prisma ORM**, a **relational database engine (SQLite for local development, PostgreSQL for cloud deployment)**, and external integrations with **Clerk Authentication** and the **Google Gemini API (`@google/genai`)**.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Browser)"]
        UI["React 18 UI (Tailwind CSS + Lucide Icons)"]
        ClientState["React Hooks & Client State"]
        PrintEngine["CSS Print / PDF Export Engine"]
    end

    subgraph AppRouter ["Next.js Application Layer"]
        PageRouter["App Router (app/*)"]
        APIRoutes["Route Handlers (app/api/*)"]
        AuthMiddleware["Auth & Ownership Guard (lib/auth.ts)"]
    end

    subgraph ServiceDomain ["Domain & Service Layer"]
        ProjectSvc["Project & Health Service (projectService.ts)"]
        RiskCalc["Risk Severity Calculation Matrix (riskCalculation.ts)"]
        AISvc["AI Risk Diagnostic Engine (aiService.ts)"]
        ReportSvc["Executive Telemetry Aggregator (reportService.ts)"]
    end

    subgraph ExternalIntegrations ["External Cloud & Engine Services"]
        GeminiAPI["Google Gemini API (gemini-3.5-flash-lite)"]
        ClerkAuth["Clerk Identity & User Management"]
        HeuristicFallback["Deterministic Heuristic Rule Engine"]
    end

    subgraph PersistenceLayer ["Data Persistence Layer"]
        PrismaClient["Prisma ORM Client (lib/prisma.ts)"]
        SQLiteDB["Development DB: SQLite (prisma/dev.db)"]
        PostgresDB["Production DB: PostgreSQL (Cloud Neon/Supabase)"]
    end

    UI --> ClientState
    ClientState --> PageRouter
    PageRouter --> APIRoutes
    APIRoutes --> AuthMiddleware
    AuthMiddleware --> ServiceDomain
    ProjectSvc --> RiskCalc
    AISvc --> GeminiAPI
    AISvc -.->|On 503 / Missing Key| HeuristicFallback
    ServiceDomain --> PrismaClient
    PrismaClient --> SQLiteDB
    PrismaClient -.-> PostgresDB
```

---

## 2. Frontend / Backend / Database Interaction Flow

The interaction between client components, Next.js server route handlers, domain service logic, and the database follows a strict request-response lifecycle:

```mermaid
sequenceDiagram
    autonumber
    actor User as Project Manager
    participant Browser as Browser Client (React)
    participant API as Next.js API Route (/api/...)
    participant Auth as Auth & Ownership Guard
    participant Service as Domain Service Layer
    participant Prisma as Prisma ORM Client
    participant DB as Relational Database (SQLite/Postgres)

    User->>Browser: Interacts with Dashboard / Risk Register
    Browser->>API: HTTP Request (GET/POST/PATCH) with JSON payload
    API->>Auth: requireAuthUser() & Verify Ownership
    Auth-->>API: Authorized UserSession
    API->>Service: Call Domain Method (e.g. createRisk, getHealth)
    Service->>Service: Calculate Derived Metrics (Severity / Health %)
    Service->>Prisma: Type-safe Query (create, findMany, update)
    Prisma->>DB: Parameterized SQL Query Execution
    DB-->>Prisma: SQL Result Set
    Prisma-->>Service: Structured Model Objects
    Service-->>API: Domain Response
    API-->>Browser: JSON Payload (HTTP 200/201)
    Browser-->>User: Re-renders UI with updated state
```

---

## 3. Google Gemini API Integration & Heuristic Fallback

The AI Risk Assistant features a fault-tolerant hybrid architecture. When available, live generative AI analysis is performed via Google's official Gemini SDK. In the event of transient upstream demand spikes (HTTP 503) or missing credentials, execution automatically shifts to the deterministic heuristic engine:

```mermaid
flowchart TD
    Start["User triggers 'Run AI Analysis' for Project ID"] --> FetchData["Load Project Entities (Tasks, Milestones, Existing Risks)"]
    FetchData --> KeyCheck{"GEMINI_API_KEY Configured?"}
    
    KeyCheck -- Yes --> InitSDK["Initialize GoogleGenAI SDK Client"]
    InitSDK --> BuildPrompt["Construct Context-Rich Structured Prompt"]
    BuildPrompt --> CallGemini["Call ai.models.generateContent(gemini-3.5-flash-lite)"]
    
    CallGemini --> CallSuccess{"Inference Succeeded?"}
    CallSuccess -- Yes --> ParseJSON["Parse Response JSON adhering to Schema"]
    ParseJSON --> MapRecs["Map & Calculate Severity Score via Matrix"]
    MapRecs --> ReturnLive["Return Live Result (source: 'Google-Gemini', isSimulated: false)"]
    
    KeyCheck -- No --> Fallback["Invoke Deterministic Heuristic Risk Engine"]
    CallSuccess -- No (503 / Timeout) --> LogWarn["Log Warning & Route to Fallback"]
    LogWarn --> Fallback
    
    Fallback --> ScanBlocked["Scan for Tasks with status = 'Blocked'"]
    ScanBlocked --> ScanOverdue["Scan for Tasks with dueDate < now()"]
    ScanOverdue --> ScanCoverage["Evaluate Project Risk Item Density"]
    ScanCoverage --> GenerateHeuristic["Generate Heuristic Recommendations"]
    GenerateHeuristic --> ReturnFallback["Return Fallback Result (source: 'ProjectPulse-Heuristic-Engine', isSimulated: true)"]
    
    ReturnLive --> UI["Render Analytical Console in UI"]
    ReturnFallback --> UI
    UI --> AcceptWorkflow["User clicks 'Accept & Save Risk' -> Persists to Database"]
```

---

## 4. Entity-Relationship Data Model (ERD)

The database schema manages projects, tasks, milestones, risks, and activity audit trails with foreign key integrity and cascade deletion rules:

```mermaid
erDiagram
    PROJECT ||--o{ TASK : "contains (1:N)"
    PROJECT ||--o{ MILESTONE : "schedules (1:N)"
    PROJECT ||--o{ RISK : "tracks (1:N)"
    PROJECT ||--o{ ACTIVITY_LOG : "audits (1:N)"
    TASK ||--o{ RISK : "triggers (0:N)"
    MILESTONE ||--o{ RISK : "threatens (0:N)"

    PROJECT {
        string id PK
        string name
        string description
        string status
        int healthScore
        datetime startDate
        datetime targetDate
        string owner
        string ownerId
        boolean isDemoData
        datetime createdAt
        datetime updatedAt
    }

    TASK {
        string id PK
        string title
        string description
        string status
        string priority
        string assignee
        datetime dueDate
        boolean isDemoData
        string projectId FK
        datetime createdAt
        datetime updatedAt
    }

    MILESTONE {
        string id PK
        string title
        string description
        datetime targetDate
        string status
        boolean isDemoData
        string projectId FK
        datetime createdAt
        datetime updatedAt
    }

    RISK {
        string id PK
        string title
        string description
        string category
        string probability
        string impact
        int severityScore
        string severityTier
        string owner
        string status
        string mitigationStrategy
        string contingencyPlan
        boolean isDemoData
        string projectId FK
        string taskId FK
        string milestoneId FK
        datetime createdAt
        datetime updatedAt
    }

    ACTIVITY_LOG {
        string id PK
        string action
        string details
        string projectId FK
        datetime timestamp
    }
```

---

## 5. Directory Structure & Codebase Organization

```text
stitch_projectpulse_ai_risk_manager_landing/
├── app/                               # Next.js App Router Root
│   ├── ai-assistant/page.tsx          # AI Risk Assistant Diagnostic Console
│   ├── api/                           # Backend Server Route Handlers
│   │   ├── ai/analyze/route.ts        # AI Inference Analysis Endpoint
│   │   ├── milestones/                # Milestone CRUD Endpoints
│   │   ├── projects/                  # Project Management & Health Endpoints
│   │   ├── reports/route.ts           # Executive Portfolio Telemetry Aggregation
│   │   ├── risks/                     # Risk Register Endpoints
│   │   └── tasks/                     # Task Management Endpoints
│   ├── dashboard/page.tsx             # Executive Portfolio Telemetry Dashboard
│   ├── milestones/page.tsx            # Milestones and Sprint Phase Gates
│   ├── projects/page.tsx              # Project Portfolio Directory
│   ├── projects/[id]/page.tsx         # Detailed Project View with Relational Tabs
│   ├── reports/page.tsx               # Printable Risk & Health Reports
│   ├── risks/page.tsx                 # Risk Register with Severity Matrix
│   ├── risks/[id]/page.tsx            # Single Risk Detail & Mitigation Plans
│   ├── tasks/page.tsx                 # Deliverables & Task Management
│   ├── globals.css                    # Tailwind CSS Theme & Custom Scrollbars
│   ├── layout.tsx                     # Global Root Layout
│   └── page.tsx                       # Informational Landing Page
├── components/app-layout/             # Shared Design System Components
│   ├── AppHeader.tsx                  # Global Header with User & Status Pills
│   ├── AppLayoutWrapper.tsx           # Responsive Sidebar-Content Layout Wrapper
│   └── AppSidebar.tsx                 # Primary Platform Navigation Sidebar
├── docs/phase4/                       # Formal Phase 4 Documentation Suite
│   ├── screenshots/                   # Verified PNG Captures (11 Views)
│   ├── ARCHITECTURE.md                # System Architecture & Diagrams (This File)
│   ├── CODE-SAMPLES.md                # Representative Implementation Excerpts
│   ├── DATABASE-INTEGRATION.md        # Prisma Schema & Database Configuration
│   ├── DEPLOYMENT-PLAN.md             # Cloud Hosting & Migration Strategy
│   ├── QA-AND-TESTING.md              # Test Suite Plans & Verification Results
│   ├── USER-ACCEPTANCE-TESTING.md     # Formal End-User UAT Test Matrix
│   ├── USER-TRAINING-GUIDE.md         # Role-Based User Manual & Workflows
│   ├── VERIFICATION.md                # Executive Audit & Status Checklist
│   └── WEBLIOGRAPHY.md                # References, SDKs, Tools & Literature
├── lib/                               # Core Domain Utilities & Services
│   ├── auth.ts                        # Clerk Auth & Development Fallback Guard
│   ├── prisma.ts                      # Global Singleton Prisma Client Instance
│   └── services/                      # Domain Business Logic
│       ├── aiService.ts               # Google Gemini SDK & Heuristic Fallback
│       ├── milestoneService.ts        # Milestone Lifecycle Management
│       ├── projectService.ts          # Project Health Score Deduction Formula
│       ├── reportService.ts           # Executive Telemetry Aggregation
│       ├── riskCalculation.ts         # Mathematical Severity Scoring Matrix
│       ├── riskService.ts             # Risk CRUD & Relational Linking
│       └── taskService.ts             # Task State & Status Mutation Logic
├── prisma/                            # Database Schema & Migrations
│   ├── dev.db                         # Local SQLite Database
│   ├── schema.prisma                  # Active SQLite Development Schema
│   ├── schema.postgresql.prisma       # Prepared Cloud PostgreSQL Schema Variant
│   └── seed.ts                        # Realistic Seed Data Script
├── scripts/                           # Operational Automation Scripts
│   └── capture-all-screenshots.js     # Native Headless Edge CDP Capture Utility
└── tests/                             # Automated QA Test Suite
    └── run-tests.ts                   # 16-Assertion Test Runner
```

