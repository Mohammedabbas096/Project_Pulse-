# Code Evidence 01: Prisma Data Model & Relational Risk Register

- **Source File**: [`prisma/schema.prisma`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/prisma/schema.prisma#L64-L86)
- **Line Range**: 64–86
- **What It Demonstrates**: The central `Risk` data model and its relational links to parent `Project` (with `Cascade` delete), optional `Task` (with `SetNull` on delete), and optional `Milestone` (with `SetNull` on delete), storing probability, impact, computed severity, and mitigation strategy.
- **Dependencies**: Prisma ORM v5.22.0, SQLite (`dev.db`).
- **Caveats**: In production PostgreSQL deployments, SQLite string enums should be migrated to PostgreSQL native enum types as defined in `prisma/schema.postgresql.prisma`.

```prisma
model Risk {
  id                 String     @id @default(uuid())
  title              String
  description        String
  category           String     @default("SCHEDULE") // SCHEDULE, SCOPE, RESOURCE, TECHNICAL, DEPENDENCY, BUDGET, SECURITY
  probability        String     @default("MEDIUM")   // LOW, MEDIUM, HIGH
  impact             String     @default("HIGH")     // LOW, MEDIUM, HIGH
  severityScore      Int        @default(75)         // Calculated 1-100 score
  severityTier       String     @default("High")     // Critical, High, Medium, Low
  owner              String     @default("Risk Manager")
  status             String     @default("OPEN")     // OPEN, MITIGATING, RESOLVED, ACCEPTED
  mitigationStrategy String
  contingencyPlan    String?
  isDemoData         Boolean    @default(false)
  projectId          String
  project            Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  taskId             String?
  task               Task?      @relation(fields: [taskId], references: [id], onDelete: SetNull)
  milestoneId        String?
  milestone          Milestone? @relation(fields: [milestoneId], references: [id], onDelete: SetNull)
  createdAt          DateTime   @default(now())
  updatedAt          DateTime   @updatedAt
}
```

