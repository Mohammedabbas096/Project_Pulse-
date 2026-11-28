# ProjectPulse — Deployment Plan & Hosting Strategy

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — Production Deployment Plan, Build Requirements & Operations  

---

## 1. Deployment Readiness Status

To ensure absolute academic and professional honesty, the deployment readiness of ProjectPulse is divided into four distinct phases:

```mermaid
flowchart LR
    A["1. Local Development\n(VERIFIED)"] --> B["2. Production Build\n(VERIFIED)"]
    B --> C["3. Pending Cloud Config\n(PARTIALLY VERIFIED)"]
    C --> D["4. Cloud Production\n(PLANNED)"]
```

| Deployment Tier | Status | Verification Summary |
| :--- | :---: | :--- |
| **1. Local Development** | **VERIFIED** | Full application functionality, SQLite persistence, and live Gemini inference operating locally. |
| **2. Production Build** | **VERIFIED** | `npm run build` exits with code 0; all 17 static and dynamic routes compile cleanly. |
| **3. Pending Cloud Configuration** | **PARTIALLY VERIFIED** | PostgreSQL schema variant prepared, Clerk SDK wired, production environment variables cataloged. |
| **4. Cloud Live Deployment** | **PLANNED** | Not yet executed on public cloud infrastructure (awaiting instructor submission and credentials). |

---

## 2. Recommended Cloud Hosting Architecture

The target cloud topology is designed for high availability, zero server maintenance, and automatic scaling:

```mermaid
flowchart TD
    subgraph Users ["Client Traffic"]
        BrowserClient["End Users / Project Managers"]
    end

    subgraph EdgeVercel ["Vercel Edge Network / Global CDN"]
        EdgeRouter["Vercel Edge Gateway"]
        StaticAssets["Static HTML/CSS/JS Assets"]
        ServerlessFuncs["Next.js Serverless Route Handlers"]
    end

    subgraph ManagedServices ["Managed External Services"]
        NeonDB["Neon Serverless PostgreSQL Database"]
        ClerkCloud["Clerk User Authentication Cloud"]
        GeminiCloud["Google Gemini AI Inference API"]
    end

    BrowserClient --> EdgeRouter
    EdgeRouter --> StaticAssets
    EdgeRouter --> ServerlessFuncs
    ServerlessFuncs --> NeonDB
    ServerlessFuncs --> ClerkCloud
    ServerlessFuncs --> GeminiCloud
```

---

## 3. Environment Variable Configuration Matrix

The following environment variables must be populated in the production cloud console (e.g. Vercel Project Settings):

| Environment Variable | Scope | Purpose | Example Value |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Server | PostgreSQL pooled connection string | `postgresql://user:pass@ep-pooler.neon.tech/pulse?sslmode=require` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Client | Clerk public API key for authentication widget | `pk_live_...` |
| `CLERK_SECRET_KEY` | Server | Clerk server-side secret key for token verification | `sk_live_...` |
| `GEMINI_API_KEY` | Server | Google AI Studio API key for live generative inference | `AIzaSy...` |
| `GEMINI_MODEL` | Server | Configurable Google Gemini model identifier | `gemini-3.5-flash-lite` |
| `NEXT_PUBLIC_APP_URL` | Client | Canonical application base URL | `https://projectpulse.vercel.app` |
| `NODE_ENV` | System | Node execution environment | `production` |

> [!CAUTION]
> **Secret Protection**: `GEMINI_API_KEY` and `CLERK_SECRET_KEY` must never be prefixed with `NEXT_PUBLIC_`. This guarantees Next.js omits these tokens from client-side JavaScript bundles.

---

## 4. Step-by-Step Vercel Deployment Procedure

### Step 1: Provision Managed PostgreSQL (Neon / Supabase)
1. Log in to [Neon.tech](https://neon.tech) and create a project named `projectpulse-prod`.
2. Copy the pooled connection string (`sslmode=require`).

### Step 2: Switch Schema to PostgreSQL
In the repository:
```bash
cp prisma/schema.postgresql.prisma prisma/schema.prisma
npx prisma generate
```

### Step 3: Run Database Migrations
Push the table schemas to the remote cloud instance:
```bash
DATABASE_URL="postgresql://..." npx prisma db push
```

### Step 4: Configure Vercel Project
1. Push repository to GitHub or GitLab.
2. In Vercel, select **Import Project** and set Framework Preset to **Next.js**.
3. Set the **Build Command** to:
   ```bash
   prisma generate && next build
   ```
4. Enter the environment variables listed in Section 3.

### Step 5: Post-Deployment Smoke Verification
1. Access `https://<deployed-url>/` to confirm landing page loads with HTTP 200.
2. Log in through Clerk SSO.
3. Access `/dashboard` to verify composite health calculations.
4. Execute `/ai-assistant` to verify live Google Gemini API output.

