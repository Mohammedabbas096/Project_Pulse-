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

### Layer 2: Automated Daily Encrypted `pg_dump` via GitHub Actions
- Workflow: `.github/workflows/db-backup.yml`
- **Schedule**: Runs daily at `03:00 UTC` (plus manual `workflow_dispatch`).
- **Encryption**: Every `pg_dump` file is encrypted with **AES-256 (`gpg --symmetric --cipher-algo AES256`)** before upload, and the unencrypted `.dump` file is deleted immediately.
- **Security**:
  - Uses `${{ secrets.DATABASE_URL_UNPOOLED }}` and `${{ secrets.BACKUP_ENCRYPTION_KEY }}` stored in **GitHub Repository Secrets** (never committed or logged).
  - Encrypted `.dump.gpg` backups are stored as **private GitHub Actions artifacts** (accessible only to authenticated repository collaborators).
- **Retention Policy**: `retention-days: 14` (14 daily snapshots).

#### Required GitHub Secrets Setup
1. Open **GitHub Repository** $\rightarrow$ **Settings** $\rightarrow$ **Secrets and variables** $\rightarrow$ **Actions**.
2. Add two repository secrets:
   - **`DATABASE_URL_UNPOOLED`**: Neon unpooled PostgreSQL connection string (`postgresql://...?sslmode=require`).
   - **`BACKUP_ENCRYPTION_KEY`**: Strong random passphrase used to AES-256 encrypt/decrypt backup artifacts.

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
1. Download the `.dump.gpg` artifact from **GitHub Actions** $\rightarrow$ **Daily Neon PostgreSQL Backup**.
2. Decrypt the archive locally using your `BACKUP_ENCRYPTION_KEY`:
   ```bash
   gpg --decrypt --output projectpulse-backup.dump projectpulse-backup-YYYYMMDD-HHMMSS.dump.gpg
   ```
3. Create a **new isolated Neon branch** (e.g., `recovery-test`) to test restoration safely.
4. Restore into the isolated branch using PostgreSQL 16+ `pg_restore`:
   ```bash
   pg_restore \
     --clean \
     --if-exists \
     --no-owner \
     --no-privileges \
     --dbname="$RECOVERY_DATABASE_URL_UNPOOLED" \
     projectpulse-backup.dump
   ```

---

## 5. Production Rate Limiting Note
- The AI endpoint (`POST /api/ai/analyze`) enforces per-user rate limits (**5 requests/minute**, **30 requests/hour**) using an in-memory sliding window (`lib/rateLimit.ts`).
- Because Vercel Serverless Functions scale horizontally, these limits are **per warm instance** and not globally shared across all concurrent instances. If global enforcement is needed later, swap the store in `lib/rateLimit.ts` for a distributed store (e.g., Upstash Redis).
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
