# ProjectPulse Database Backup & Disaster Recovery Guide

## 1. Production Database Architecture

- **Provider**: Neon Serverless PostgreSQL (`neon-green-blanket`, `us-east-1`)
- **Runtime Connection (`DATABASE_URL`)**: Pooled endpoint (`-pooler...`) via PgBouncer for Vercel Serverless Functions.
- **Direct / Migration Connection (`DATABASE_URL_UNPOOLED`)**: Direct PostgreSQL endpoint used exclusively for `prisma migrate deploy` and `pg_dump` / `pg_restore`.
- **Schema Source**: `prisma/schema.prisma` (`Project`, `Task`, `Milestone`, `Risk`, `ActivityLog`).

---

## 2. Backup Strategy (Two-Layer Protection)

### Layer 1: Neon Built-in Point-in-Time Restore (PITR) & Branching
- Neon Free Tier retains a **24-hour Point-in-Time Restore (PITR)** history window.
- Any accidental deletion or bad migration within the last 24 hours can be recovered instantaneously by creating a **Neon Branch** from a specific timestamp without touching the primary `main` branch.

### Layer 2: Automated Daily `pg_dump` via GitHub Actions
- Workflow: `.github/workflows/db-backup.yml`
- **Schedule**: Runs daily at `03:00 UTC` (plus manual `workflow_dispatch`).
- **Security**:
  - Uses `${{ secrets.DATABASE_URL_UNPOOLED }}` stored in **GitHub Repository Secrets** (never committed or logged).
  - Backups are stored as **private GitHub Actions artifacts** (accessible only to authenticated repository collaborators).
- **Retention Policy**: `retention-days: 14` (14 daily snapshots).

#### Required GitHub Secret Setup
1. Open **GitHub Repository** $\rightarrow$ **Settings** $\rightarrow$ **Secrets and variables** $\rightarrow$ **Actions**.
2. Click **New repository secret**:
   - **Name**: `DATABASE_URL_UNPOOLED`
   - **Value**: Neon unpooled PostgreSQL connection string (`postgresql://...?sslmode=require`).

---

## 3. Recovery & Restoration Procedures

> [!CAUTION]
> **Never restore directly over a live production database.** Always restore into a separate Neon branch or staging database first, verify record counts, and then switch or promote.

### Option A: Fast Recovery via Neon PITR Branch (Within 24 Hours)
1. Open the [Neon Console](https://console.neon.tech) or Vercel Storage $\rightarrow$ **neon-green-blanket** $\rightarrow$ **Branches**.
2. Click **Create Branch**.
3. Select **Time / LSN** and choose the exact timestamp before the incident.
4. Connect locally or to a Vercel Preview environment to verify the recovered records.
5. Once verified, promote the recovered branch or export the missing rows back to production.

### Option B: Restoration from GitHub Actions `pg_dump` Artifact (Up to 14 Days)
1. Download the `.dump` artifact from **GitHub Actions** $\rightarrow$ **Database Backup**.
2. Create a **new isolated Neon branch** (e.g., `recovery-test`) to test restoration safely.
3. Restore into the isolated branch using PostgreSQL 16+ `pg_restore`:
   ```bash
   pg_restore \
     --clean \
     --if-exists \
     --no-owner \
     --no-privileges \
     --dbname="$RECOVERY_DATABASE_URL_UNPOOLED" \
     projectpulse-backup-YYYYMMDD.dump
   ```
4. Verify table row counts and integrity:
   ```bash
   psql "$RECOVERY_DATABASE_URL_UNPOOLED" -c '
     SELECT
       (SELECT COUNT(*) FROM "Project") AS projects,
       (SELECT COUNT(*) FROM "Task") AS tasks,
       (SELECT COUNT(*) FROM "Milestone") AS milestones,
       (SELECT COUNT(*) FROM "Risk") AS risks;
   '
   ```
5. Only after verifying all counts match expectations, migrate missing records or switch `DATABASE_URL` to the verified branch.

---

## 4. Safe Production Migration Rules
1. Always take a fresh manual backup (`workflow_dispatch` on `db-backup.yml`) before applying schema migrations.
2. Generate migrations locally in development (`npx prisma migrate dev --create-only`).
3. Review the generated `migration.sql` file for any `DROP TABLE` or `DROP COLUMN` statements.
4. Apply to production strictly using:
   ```bash
   DATABASE_URL="$DATABASE_URL_UNPOOLED" npx prisma migrate deploy
   ```
5. **Never** run `npx prisma db push --force-reset` against production.
