# ProjectPulse — User Acceptance Testing (UAT) Plan & Execution Log

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — User Acceptance Testing Scenarios, Preconditions & Results  

---

## 1. UAT Scope & Nature of Testing

User Acceptance Testing (UAT) validates that ProjectPulse fulfills all operational, managerial, and risk governance requirements established during SDLC planning. 

> [!IMPORTANT]
> **Methodological Clarification — Internal Pre-Deployment Acceptance vs. Human End-User Trials**:
> - The 11 test scenarios documented below represent **Pre-Deployment Engineering & Workflow Acceptance Testing** executed locally by the development and QA team leads using interactive workflows and automated browser instrumentation (Chrome DevTools Protocol).
> - This testing strictly evaluates UI state transitions, database operations, calculation precision, and API handshakes against functional user acceptance criteria.
> - This document **does not fabricate or invent subjective human user quotes, external survey scores, or simulated user testimonials**. Formal user acceptance testing involving independent external enterprise stakeholders is classified as a post-deployment operational phase following cloud release.

---

## 2. Formal UAT Test Execution Matrix

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Status |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **UAT-01** | **Executive Dashboard Telemetry Navigation** | Application running locally; user logged in. | 1. Navigate to `/dashboard`.<br>2. Inspect composite health index.<br>3. Review severity tier cards.<br>4. Click PM attention item. | Health score renders with calculation explanation; tier counts reflect database; clicking risk navigates to `/risks/[id]`. | Health score displays 80%; 4 tier cards render; attention link navigates to risk detail. | **PASS** |
| **UAT-02** | **Project Portfolio Creation & Viewing** | Active dev session. | 1. Navigate to `/projects`.<br>2. Click "Create Project".<br>3. Enter name, dates, status, owner.<br>4. Click "Create Project". | Modal dismisses; project list reloads; new project card displays correct lead and deliverable totals. | New project persisted to SQLite; card displayed on `/projects`. | **PASS** |
| **UAT-03** | **Project Detail Relational Sub-Entity Navigation** | At least one project exists in database. | 1. Navigate to `/projects/[id]`.<br>2. Switch between Overview, Tasks, Milestones, and Risks tabs. | Tabs switch without page reload; sub-entities render with proper counts; no infinite spinners. | Relational data resolved immediately; tabs switch smoothly; zero spinners observed. | **PASS** |
| **UAT-04** | **Deliverable Task Creation & Inline Status Mutation** | Target project exists. | 1. Navigate to `/tasks`.<br>2. Click "Add Task" and submit modal.<br>3. Change task status dropdown from "To Do" to "In Progress". | Task card appears in list; changing status sends `PATCH /api/tasks/[id]`; badge updates immediately. | Task created; status patched to "In Progress" and persisted on page refresh. | **PASS** |
| **UAT-05** | **Milestone Tracking & Overdue Calculation** | Milestones configured with past/future dates. | 1. Navigate to `/milestones`.<br>2. Inspect target cutoff dates and days countdown. | Past dates display red overdue warning; future dates display days remaining counter. | Overdue warnings and active countdown counters accurately reflect system clock. | **PASS** |
| **UAT-06** | **Manual Risk Registration & Severity Matrix Scoring** | Project exists. | 1. Navigate to `/risks`.<br>2. Click "Log New Risk".<br>3. Set category "Security", probability 5, impact 5.<br>4. Submit form. | Server calculates score of 100 (Critical Tier) using category multiplier; risk appears in register. | Risk created with severity score 100; badge rendered in Red Critical tier. | **PASS** |
| **UAT-07** | **Single Risk Detail & Mitigation Inspection** | Risk record exists. | 1. Navigate to `/risks/[id]`.<br>2. Review score card, preventative mitigation, and contingency plan. | Full details load without spinner; mitigation and contingency plans render in dedicated strategy cards. | Page loads cleanly with HTTP 200; score card displays 100/100 Critical Tier. | **PASS** |
| **UAT-08** | **AI Risk Assistant Generative Inference** | Target project has tasks/milestones; `GEMINI_API_KEY` configured. | 1. Navigate to `/ai-assistant`.<br>2. Select project.<br>3. Click "Run AI Analysis". | Green banner indicates "Live Google Gemini API Inference"; structured risk recommendations render with analytical rationale. | Response received with `source: 'Google-Gemini'`; 3 structured recommendations rendered. | **PASS** |
| **UAT-09** | **AI Recommendation Accept-and-Save Workflow** | AI recommendations displayed on `/ai-assistant`. | 1. Click "Accept & Save" on AI risk card.<br>2. Navigate to `/risks`. | Button transitions to "Added to Register" and disables; new risk appears in permanent Risk Register. | Recommendation saved via `POST /api/risks`; record verified in Risk Register table. | **PASS** |
| **UAT-10** | **Executive Report Generation & Browser Print** | Projects and risks populated. | 1. Navigate to `/reports`.<br>2. Inspect portfolio summary table.<br>3. Click "Print / Export PDF". | Report renders summary metrics and project breakdown; browser print dialog opens with print CSS. | Full report renders with academic signature footer; print stylesheet applies clean white background. | **PASS** |
| **UAT-11** | **Fault-Tolerant Heuristic Fallback Verification** | `GEMINI_API_KEY` removed or temporary 503 simulated. | 1. Run AI analysis without key.<br>2. Inspect output. | Amber banner indicates "Heuristic Rule Analyzer (Simulated Fallback)"; recommendations generated based on blocked tasks. | Heuristic engine analyzes blocked tasks and outputs valid risk cards with `isSimulated: true`. | **PASS** |

---

## 3. UAT Execution Summary

- **Total Test Cases Executed**: 11
- **Passed**: 11
- **Failed**: 0
- **Overall UAT Pass Rate**: **100%**
- **Conclusion**: The software fulfills all operational functional requirements without blocking defects.

