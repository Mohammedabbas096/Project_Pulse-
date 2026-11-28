# ProjectPulse — Quality Assurance & Testing Plan

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — Quality Assurance Methodology, Automated Test Suite & Results  

---

## 1. Quality Assurance Strategy & Test Pyramid

ProjectPulse implements a multi-tier testing strategy ensuring data consistency, mathematical calculation precision, fault-tolerant AI fallback, and multi-tenant security:

```mermaid
flowchart TD
    E2E["Workflow & Route Verification (11 Views)"]
    Integration["Integration Tests (Live Gemini API, Prisma SQLite CRUD, Auth Guards)"]
    Unit["Unit Tests (Risk Severity Matrix, Health Score Formulas)"]

    E2E --> Integration
    Integration --> Unit
```

1. **Unit Testing**: Rigorous boundary and scalar tests validating the risk severity score matrix ($P \times I \times \text{Multiplier}$) and project composite health deduction algorithm.
2. **Integration Testing**: Verifies live Google Gemini API network transactions, automatic heuristic fallback on transient 503 errors, and Prisma ORM relational CRUD operations with cascade deletion against the local SQLite database.
3. **Security Testing**: Enforces that production environments reject unauthenticated requests and disallow developer authentication bypasses.
4. **Pre-Deployment Workflow Verification**: Programmatic verification of all 11 user-facing routes with automated spinner-wait verification via Chrome DevTools Protocol (CDP).

---

## 2. Automated Test Suite Execution Details

- **Test Script Location**: `tests/run-tests.ts`
- **Execution Command**:
  ```bash
  node --env-file=.env -r tsx/cjs tests/run-tests.ts
  ```

### Breakdown of Test Suites

#### Suite 1: Risk Severity Calculation Algorithm
Validates mathematical bounds and tier classification:
- `Security max risk (5x5)`: Evaluates $5 \times 5 = 25 / 25 \times 100 \times 1.35 = 135 \to \text{capped at } 100$ (Critical Tier).
- `Scope min risk (1x1)`: Evaluates $1 \times 1 = 1 / 25 \times 100 \times 1.0 = 4 \to \text{floored at } 5$ (Low Tier).
- `Dependency moderate risk (3x3)`: Evaluates $3 \times 3 = 9 / 25 \times 100 \times 1.25 = 45$ (High Tier).
- `String parsing resilience`: Verifies qualitative text values (e.g. `"HIGH"`) correctly map to numerical 5.

#### Suite 2: Security & Authentication Guard Verification
- `Production Guard Test`: Simulates `process.env.NODE_ENV = 'production'` with unset Clerk keys. Verifies that `getCurrentUser()` returns `null` (Bypass prevention verified).
- `Development Mode Test`: Verifies that `process.env.NODE_ENV = 'development'` safely loads `DEV_USERS[0]` with `isDevUser = true`.

#### Suite 3: Google Gemini API & Heuristic Fallback
- `Offline Fallback Test`: Unsets `GEMINI_API_KEY` and calls `analyzeProjectRisks()`. Asserts that the source is `"ProjectPulse-Heuristic-Engine"`, recommendations are generated, and `isSimulated === true`.
- `Live API Inference Test`: Populates `GEMINI_API_KEY` and verifies response from Google AI Studio returns `source: "Google-Gemini"`, recommendations count $\ge 1$, and `isSimulated === false`.
- `Fault-Tolerant Resilience`: Confirms that if Google AI Studio responds with a transient 503 high-demand spike, the engine automatically catches the error and degrades gracefully to heuristic output.

#### Suite 4: Database Persistence & Cascading Deletion
- Verifies programmatic creation of `Project`, linked `Task`, linked `Milestone`, and relational `Risk`.
- Verifies server-side calculation and storage of `severityScore`.
- Executes `prisma.project.delete()` and asserts that all child tasks, milestones, and risks are cascaded and removed from `prisma/dev.db`.

---

## 3. Analysis of Initial Test Failure (Exit Code 1) vs. Successful Rerun (Exit Code 0)

During comprehensive test execution on November 13, 2026, two consecutive runs occurred:

### Run 1 (Timestamp: 09:44:12 — Exit Code 1):
```text
3. Google Gemini API & Heuristic Fallback Tests:
  ✅ PASS: Missing GEMINI_API_KEY triggers Heuristic Risk Engine fallback
  ✅ PASS: Heuristic AI engine generates structured risk recommendations
  ✅ PASS: Heuristic AI recommendations are tagged as simulated (isSimulated = true)
Google Gemini API call failed or encountered error, falling back to deterministic heuristic risk analyzer: {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}}
  ❌ FAIL: Configured GEMINI_API_KEY triggers live Google Gemini API inference
  ❌ FAIL: Live Gemini recommendations are marked as unsimulated (isSimulated = false)

📊 TEST SUITE SUMMARY: 14 PASSED, 2 FAILED (Exit Code 1)
```

### Root Cause Analysis:
1. **Upstream Infrastructure Event**: Google AI Studio's public endpoint for `gemini-3.5-flash-lite` experienced a temporary upstream capacity spike, returning HTTP `503 Service Unavailable` (`"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later."`).
2. **Application Resilience Demonstrated**: At runtime, `aiService.ts` correctly caught the 503 exception in its `try/catch` block, logged a diagnostic warning, and seamlessly routed execution to the deterministic heuristic engine, preventing an unhandled server crash.
3. **Test Assertion Mechanics**: The automated test script explicitly evaluated `assert(liveResult.source === 'Google-Gemini')` and `assert(liveResult.recommendations[0].isSimulated === false)`. Because the fallback engine engaged, the returned source was `"ProjectPulse-Heuristic-Engine"`, which intentionally triggered test failure to flag that live upstream inference had been diverted.

### Run 2 (Timestamp: 09:44:47 — Exit Code 0):
```text
3. Google Gemini API & Heuristic Fallback Tests:
  ✅ PASS: Missing GEMINI_API_KEY triggers Heuristic Risk Engine fallback
  ✅ PASS: Heuristic AI engine generates structured risk recommendations
  ✅ PASS: Heuristic AI recommendations are tagged as simulated (isSimulated = true)
  ✅ PASS: Configured GEMINI_API_KEY triggers live Google Gemini API inference
  ✅ PASS: Live Gemini recommendations are marked as unsimulated (isSimulated = false)

📊 TEST SUITE SUMMARY: 16 PASSED, 0 FAILED (Exit Code 0)
```

### Architectural Takeaway:
This incident provided verifiable empirical evidence of two critical software capabilities:
1. When external AI provider APIs fluctuate, ProjectPulse does not crash; its heuristic fallback preserves continuous core risk management functionality.
2. When external connectivity is healthy, live Gemini inference (`gemini-3.5-flash-lite`) generates unsimulated, structured risk vectors as designed.

---

## 4. Production Build & Static Analysis

```bash
npm run build
```

- **Compilation Status**: `✓ Compiled successfully`
- **Type Checking**: Zero errors across TypeScript 5.6
- **Page Optimization**: 17 static and dynamic routes bundled cleanly
- **Bundle Metrics**:
  - Shared First Load JS: `87.3 kB`
  - Max Route JS: `5.34 kB` (`/risks`)
  - Min Route JS: `3.64 kB` (`/risks/[id]`)

---

## 5. Scope Boundaries: Verified vs. Planned Infrastructure

- **Development Database**: Local **SQLite** (`prisma/dev.db`) is the **VERIFIED** database engine used for all automated tests, seed data, and screenshot captures.
- **Production Database**: Managed **PostgreSQL** (`prisma/schema.postgresql.prisma`) is **PLANNED** for cloud hosting; live connections to a cloud database cluster (e.g. Neon) have not yet been provisioned.
- **Authentication**: Local developer session fallback (`Ghouse Mohiuddin Mohammed`, `isDevUser: true`) is **VERIFIED** for development. Production **Clerk** multi-tenant SSO is **PENDING CONFIGURATION** in the live cloud hosting environment.
