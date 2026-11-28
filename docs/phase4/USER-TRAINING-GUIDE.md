# ProjectPulse — End-User Training & Operations Guide

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — User Manual, Role-Based Workflows & Visual Training Guide  

---

## 1. Audience & Training Objectives

This training manual guides **Project Managers (PMs)**, **Software Developers / Team Leads**, and **Project Coordinators** in using ProjectPulse for software risk governance, milestone tracking, and AI-assisted risk discovery.

```mermaid
flowchart LR
    PM["Project Managers\n(Governance, Reports, Health)"]
    Dev["Developers\n(Tasks, Blockers, Inline Status)"]
    Coord["Project Coordinators\n(Milestones, Risk Register, Cutoffs)"]

    PM --> App["ProjectPulse Platform"]
    Dev --> App
    Coord --> App
```

---

## 2. Role-Based Permission Matrix

| Platform Feature / View | Project Manager | Developer | Project Coordinator |
| :--- | :---: | :---: | :---: |
| **Executive Dashboard (`/dashboard`)** | Full View & Governance | View Work Items | View Summary |
| **Project Portfolios (`/projects`)** | Create, Edit, Inspect | Inspect Deliverables | Track Deadlines |
| **Task Management (`/tasks`)** | Assign, Prioritize | Update Status, Log Blockers | Track Schedules |
| **Milestone Gates (`/milestones`)** | Define Cutoffs | Monitor Target Dates | Coordinate Reviews |
| **Risk Register (`/risks`)** | Log, Assess Severity, Mitigate | Review Technical Risks | Maintain Logs |
| **AI Risk Assistant (`/ai-assistant`)** | Run Diagnostics, Accept Risks | Inspect Root Cause Analysis | Review Recommendations |
| **Executive Reports (`/reports`)** | Export / Print PDF Reports | View Summary | Distribute Audit Data |

---

## 3. Step-by-Step Feature Walkthroughs

### 3.1 Authentication & System Sign-In
- **Local Development**: When running locally without active Clerk keys, ProjectPulse defaults to the designated development lead session (`Ghouse Mohiuddin Mohammed` / `Project Lead`).
- **Production Mode**: Access the login page and authenticate using enterprise Google SSO or email credentials managed by Clerk.
- **Reference Screenshot**: [`01-landing-page.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/01-landing-page.png)

### 3.2 Understanding the Executive Dashboard (`/dashboard`)
1. **Composite Health Index**: Located at the top of the dashboard. Indicates overall health (0–100%) calculated by penalizing baseline score against active critical risks (-15 pts each), high risks (-8 pts each), and blocked deliverables.
2. **Severity Tier Distribution Grid**: 4 clean counters displaying open risks grouped by tier: Critical (Red), High (Amber), Medium (Yellow), Low (Slate).
3. **PM Attention List**: Prioritized cards highlighting the highest-severity exposure risks needing immediate mitigations.
4. **Reference Screenshot**: [`02-dashboard.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/02-dashboard.png)

### 3.3 Managing Projects & Viewing Details (`/projects` & `/projects/[id]`)
1. To create a new project, click **"Create Project"** on `/projects`.
2. Enter the project name, description, start date, target date, and owner.
3. Click on any project card to open its detail dashboard (`/projects/[id]`).
4. Use the tab bar to toggle between **Overview**, **Tasks**, **Milestones**, and **Risks**.
5. **Reference Screenshots**: [`03-projects.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/03-projects.png), [`04-project-detail.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/04-project-detail.png)

### 3.4 Deliverable & Task Management (`/tasks`)
1. Filter tasks using the status filter pills: `All`, `To Do`, `In Progress`, `Blocked`, `Completed`.
2. When a deliverable cannot proceed, update its status to **"Blocked"**. This triggers the risk engine to account for dependency risk.
3. Overdue tasks automatically display a red **"Overdue Schedule Warning"** badge.
4. **Reference Screenshot**: [`05-tasks.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/05-tasks.png)

### 3.5 Tracking Milestones & Cutoffs (`/milestones`)
1. Milestones represent release gates and sprint deadlines.
2. The card displays target dates and an active countdown counter (e.g. `12 days remaining` or `X days overdue`).
3. **Reference Screenshot**: [`06-milestones.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/06-milestones.png)

### 3.6 Registering & Evaluating Risks (`/risks` & `/risks/[id]`)
1. To log a risk, click **"Log New Risk"**.
2. Select target project, title, description, category (`Schedule`, `Technical`, `Resource`, `Dependency`, `Scope`, `Budget`, `Security`).
3. Set **Probability (1–5)** and **Impact (1–5)**. The system automatically computes the weighted severity score.
4. Provide a preventative **Mitigation Strategy** and an emergency **Contingency Plan**.
5. To inspect a single risk in depth, click on its title to open `/risks/[id]`.
6. **Reference Screenshots**: [`07-risk-register.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/07-risk-register.png), [`08-risk-detail.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/08-risk-detail.png), [`11-create-workflow.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/11-create-workflow.png)

### 3.7 Using the AI Risk Assistant (`/ai-assistant`)
1. Select the project you wish to analyze from the dropdown.
2. Click **"Run AI Analysis"**.
3. The platform sends project telemetry to Google Gemini (`gemini-3.5-flash-lite`).
4. Review the analytical narrative summary and discovered risk cards.
5. To adopt an AI recommendation into your project governance, click **"Accept & Save"**. The risk is instantly persisted into the permanent database register.
6. **Reference Screenshot**: [`09-ai-assistant.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/09-ai-assistant.png)

### 3.8 Generating & Exporting Reports (`/reports`)
1. Navigate to `/reports` to view the comprehensive executive summary.
2. Review portfolio health scores, completed deliverables, and critical risk exposure.
3. Click **"Print / Export PDF"** to open the browser print dialog. Custom print stylesheets hide navigation elements and render on a clean, professional white background.
4. **Reference Screenshot**: [`10-reports.png`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/docs/phase4/screenshots/10-reports.png)

