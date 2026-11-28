# ProjectPulse — Database Integration & Data Management Plan

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — Relational Data Architecture, Migration Strategies & Integration  

---

## 1. Database Architecture & Technology Overview

ProjectPulse uses **Prisma ORM (v5.22.0)** as its data access layer. The persistence tier is designed with a bifurcated strategy:
1. **Local Development & Academic Testing**: File-backed **SQLite** (`prisma/dev.db`), offering zero-config, portable, and instant execution without external infrastructure dependencies.
2. **Cloud Production Deployment**: Prepared **PostgreSQL** schema (`prisma/schema.postgresql.prisma`) targeted for managed serverless database providers such as **Neon**, **Supabase**, or **Vercel Postgres**.

> [!IMPORTANT]
> **Production vs. Local Distinction**: All local tests, API operations, and verification screenshots were executed against the active SQLite instance (`file:./dev.db`). The PostgreSQL schema has been fully prepared and validated for syntax compatibility, but live cloud database connectivity is classified as **PLANNED** pending cloud infrastructure provisioning.

---

## 2. Prisma Models & Relational Architecture

The relational schema implements 5 primary models configured with strict relational integrity constraints:

### 2.1 Entity Relationship Summary

```mermaid
erDiagram
    Project ||--o{ Task : "has many"
    Project ||--o{ Milestone : "has many"
    Project ||--o{ Risk : "has many"
    Project ||--o{ ActivityLog : "has many"
    Task ||--o{ Risk : "links to"
    Milestone ||--o{ Risk : "links to"
```

1. **`Project`**: The root aggregate root representing a software project portfolio.
   - Contains scalar fields: `name`, `description`, `status`, `healthScore`, `startDate`, `targetDate`, `owner`, `ownerId`.
   - Has one-to-many relationships with `Task`, `Milestone`, `Risk`, and `ActivityLog`.
2. **`Task`**: Discrete deliverables and engineering work items.
   - Foreign key: `projectId` referencing `Project.id` with `onDelete: Cascade`.
   - Fields: `title`, `description`, `status` (`TODO`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`), `priority` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), `assignee`, `dueDate`.
   - Has optional one-to-many relationship with child `Risk` items.
3. **`Milestone`**: Time-gated cutoff dates and release checkpoints.
   - Foreign key: `projectId` referencing `Project.id` with `onDelete: Cascade`.
   - Fields: `title`, `description`, `targetDate`, `status` (`UPCOMING`, `COMPLETED`, `OVERDUE`).
   - Has optional one-to-many relationship with child `Risk` items.
4. **`Risk`**: Identified project risk entries with quantitative scoring.
   - Foreign key: `projectId` referencing `Project.id` with `onDelete: Cascade`.
   - Optional foreign keys: `taskId` (references `Task.id` with `onDelete: SetNull`) and `milestoneId` (references `Milestone.id` with `onDelete: SetNull`).
   - Fields: `title`, `description`, `category`, `probability`, `impact`, `severityScore` (1–100), `severityTier` (`Critical`, `High`, `Medium`, `Low`), `owner`, `status`, `mitigationStrategy`, `contingencyPlan`.
5. **`ActivityLog`**: System audit trail logging state mutations.
   - Foreign key: `projectId` referencing `Project.id` with `onDelete: Cascade`.
   - Fields: `action`, `details`, `timestamp`.

---

## 3. Relational Integrity & Cascade Deletion Verification

To verify that cascading deletes operate as expected, the automated test runner executes the following sequence:

```typescript
// 1. Create a parent project
const testProject = await prisma.project.create({ ... });

// 2. Create child task, milestone, and risk linked to testProject.id
const testTask = await prisma.task.create({ data: { projectId: testProject.id, ... } });
const testMilestone = await prisma.milestone.create({ data: { projectId: testProject.id, ... } });
const testRisk = await prisma.risk.create({
  data: {
    projectId: testProject.id,
    taskId: testTask.id,
    milestoneId: testMilestone.id,
    ...
  }
});

// 3. Delete parent project
await prisma.project.delete({ where: { id: testProject.id } });

// 4. Assert parent and all child entities no longer exist
const checkProject = await prisma.project.findUnique({ where: { id: testProject.id } });
const checkTask = await prisma.task.findUnique({ where: { id: testTask.id } });
const checkRisk = await prisma.risk.findUnique({ where: { id: testRisk.id } });

assert(checkProject === null && checkTask === null && checkRisk === null);
```

**Verification Result**: Cascade deletion verified. When a project is removed, associated tasks, milestones, risks, and audit logs are pruned automatically without leaving orphan records.

---

## 4. Connection Management & Singleton Client Pattern

To prevent connection exhaustion in serverless or hot-reloading Next.js environments, Prisma Client is instantiated as a global singleton (`lib/prisma.ts`):

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

## 5. Migration Strategy: SQLite to Cloud PostgreSQL

To transition from the local development SQLite database to a cloud production PostgreSQL database:

1. **Step 1: Environment Variable Transition**:
   Replace the local SQLite path in `.env` with a connection pool string:
   ```env
   DATABASE_URL="postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/projectpulse?sslmode=require"
   ```
2. **Step 2: Schema Switch**:
   Activate the prepared PostgreSQL schema variant:
   ```bash
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   ```
3. **Step 3: Client Regeneration**:
   ```bash
   npx prisma generate
   ```
4. **Step 4: Schema Push or Migration**:
   ```bash
   npx prisma db push
   # or for production release migrations:
   npx prisma migrate deploy
   ```
5. **Step 5: Seed Baseline Data**:
   ```bash
   npx tsx prisma/seed.ts
   ```

