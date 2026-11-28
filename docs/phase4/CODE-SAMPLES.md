# ProjectPulse — Representative Code Samples & Implementation Excerpts

**Course**: CPSC 8820-01 — Planning and Management of Software Projects  
**Institution**: Governors State University  
**Authors**: Ghouse Mohiuddin Mohammed, Muzammil Ullah Hussaini Syed  
**Deliverable**: Phase 4 — Verified Code Samples, Algorithms & Architectural Excerpts  

---

## 1. Relational Database Schema (`prisma/schema.prisma`)

**Location**: [`prisma/schema.prisma`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/prisma/schema.prisma#L64-L86) (Lines 64–86)  
**Description**: Defines the core `Risk` entity and its relationships to parent `Project`, `Task`, and `Milestone` entities with cascade deletion and optional referential integrity.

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

---

## 2. Risk Severity Scoring Matrix (`lib/services/riskCalculation.ts`)

**Location**: [`lib/services/riskCalculation.ts`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/lib/services/riskCalculation.ts#L16-L54) (Lines 16–54)  
**Description**: Implements the quantitative risk assessment formula: $P \times I$ scaled to 100 with category multipliers (e.g. Security 1.35x, Dependency 1.25x) and tier boundaries.

```typescript
const CATEGORY_MULTIPLIERS: Record<string, number> = {
  SCHEDULE: 1.15,
  SCOPE: 1.0,
  RESOURCE: 1.1,
  TECHNICAL: 1.2,
  DEPENDENCY: 1.25,
  BUDGET: 1.1,
  SECURITY: 1.35,
};

export function calculateSeverityScore(category: string, probability: string | number, impact: string | number): RiskScoringResult {
  const p = parseVal(probability);
  const i = parseVal(impact);
  const catMult = CATEGORY_MULTIPLIERS[category.toUpperCase()] || 1.0;

  // Base max 25 * multiplier -> scale to 100
  const rawScore = (p * i) / 25;
  const score = Math.min(100, Math.max(5, Math.round(rawScore * 100 * catMult)));

  if (score >= 70) {
    return {
      score,
      severity: 'CRITICAL',
      tier: 'Critical',
      badgeColorClass: 'text-red-400 border-red-500/30 bg-red-500/20',
      badgeBgClass: 'bg-red-500',
      textClass: 'text-red-400',
    };
  } else if (score >= 45) {
    return {
      score,
      severity: 'HIGH',
      tier: 'High',
      badgeColorClass: 'text-amber-400 border-amber-500/30 bg-amber-500/20',
      badgeBgClass: 'bg-amber-400',
      textClass: 'text-amber-400',
    };
  }
  // Handles Medium (25-44) and Low (<25) tiers...
}
```

---

## 3. Dynamic Project Health Telemetry (`lib/services/projectService.ts`)

**Location**: [`lib/services/projectService.ts`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/lib/services/projectService.ts#L62-L105) (Lines 62–105)  
**Description**: Computes the composite health percentage (0–100%) by penalizing base score (100) based on critical risks (-15 pts), high risks (-8 pts), blocked tasks (-10 pts), and overdue items (-5 pts).

```typescript
  // Calculate dynamic health score formula (0 - 100)
  let healthScore = 100;
  healthScore -= criticalRisksCount * 15;
  healthScore -= highRisksCount * 8;
  healthScore -= blockedTasksCount * 10;
  healthScore -= overdueTasksCount * 5;

  if (totalTasks > 0) {
    const taskCompletionRatio = completedTasks / totalTasks;
    if (taskCompletionRatio < 0.3) healthScore -= 10;
  }

  healthScore = Math.max(0, Math.min(100, healthScore));

  let healthStatus = 'Optimal';
  if (healthScore < 50) healthStatus = 'Critical Attention Required';
  else if (healthScore < 75) healthStatus = 'At Risk';
```

---

## 4. Security & Production Auth Guard (`lib/auth.ts`)

**Location**: [`lib/auth.ts`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/lib/auth.ts#L32-L68) (Lines 32–68)  
**Description**: Prevents authentication bypass in production builds. Restricts developer fallback sessions exclusively to non-production local development.

```typescript
export async function getCurrentUser(): Promise<UserSession | null> {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowDevAuth = process.env.ALLOW_DEV_AUTH === 'true';
  const hasClerkKeys = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY
  );

  // 1. Try Clerk authentication if keys are available
  if (hasClerkKeys) {
    try {
      const { currentUser } = await import('@clerk/nextjs/server');
      const user = await currentUser();
      if (user) {
        return {
          id: user.id,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Project Lead',
          email: user.emailAddresses[0]?.emailAddress || 'user@projectpulse.ai',
          role: 'Project Manager',
          institution: 'Governors State University',
          avatarUrl: user.imageUrl,
          isDevUser: false,
        };
      }
    } catch (err) {
      console.warn('Clerk auth resolution error:', err);
    }
  }

  // 2. Strict Production Guard: In production, return null if unauthenticated (Do NOT bypass auth with dev user!)
  if (isProduction && !allowDevAuth) {
    return null;
  }

  // 3. Local Development Fallback: Return active Dev Session only during non-production local dev
  return DEV_USERS[0];
}
```

---

## 5. Google Gemini Generative Inference (`lib/services/aiService.ts`)

**Location**: [`lib/services/aiService.ts`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/lib/services/aiService.ts#L43-L86) (Lines 43–86)  
**Description**: Initializes the official Google GenAI SDK (`@google/genai`), passes project telemetry, and requests structured JSON output conforming to risk management schemas.

```typescript
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim().length > 0 && !apiKey.includes('YOUR_GEMINI_API_KEY')) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

      const promptContent = `
You are an expert AI Software Project Risk Manager for ProjectPulse. Analyze the following project data and return a JSON response containing potential risks, risk analysis, and mitigation recommendations.
...
`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: promptContent,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const rawJson = response.text || '{}';
      const parsed = JSON.parse(rawJson);
      // Maps parsed recommendations and calculates scores via calculateSeverityScore()...
```

---

## 6. Fault-Tolerant Heuristic Fallback (`lib/services/aiService.ts`)

**Location**: [`lib/services/aiService.ts`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/lib/services/aiService.ts#L126-L170) (Lines 126–170)  
**Description**: Deterministic fallback engine that detects blocked deliverables and schedule slippage when external AI calls fail or when API credentials are not set.

```typescript
  // Fallback Deterministic Heuristic Risk Analysis Engine
  const recommendations: AIRiskRecommendation[] = [];
  const blockedTasks = project.tasks.filter(t => t.status === 'Blocked');
  const now = new Date();
  const overdueTasks = project.tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed');
  const upcomingMilestones = project.milestones.filter(m => m.status !== 'Completed');

  if (blockedTasks.length > 0) {
    const blockedNames = blockedTasks.map(t => t.title).join(', ');
    const scoring = calculateSeverityScore('Dependency', 4, 4);
    recommendations.push({
      title: `Critical Dependency Blockers on ${blockedTasks.length} Task(s)`,
      description: `Task execution is currently halted due to blocked dependencies: [${blockedNames}]. Unblocking these items is required to prevent cascading milestone delay.`,
      category: 'Dependency',
      probability: 4,
      impact: 4,
      suggestedSeverityScore: scoring.score,
      suggestedSeverityTier: scoring.tier,
      mitigationStrategy: 'Conduct an immediate blocker resolution session with lead engineers...',
      contingencyPlan: 'Reassign non-blocked parallel tasks to team members...',
      rationale: `Detected ${blockedTasks.length} task(s) currently marked as 'Blocked' in project telemetry.`,
      affectedTasksOrMilestones: blockedTasks.map(t => t.title),
      isSimulated: true,
    });
  }
```

---

## 7. AI Recommendation Accept-and-Save Workflow (`app/ai-assistant/page.tsx`)

**Location**: [`app/ai-assistant/page.tsx`](file:///c:/Users/MSNK/Desktop/stitch_projectpulse_ai_risk_manager_landing/app/ai-assistant/page.tsx#L53-L85) (Lines 53–85)  
**Description**: Implements the user-in-the-loop workflow allowing managers to adopt AI-generated risk vectors directly into the permanent database risk register.

```typescript
  const handleAcceptRecommendation = async (rec: any, index: number) => {
    try {
      const res = await fetch('/api/risks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedProjectId,
          title: rec.title,
          description: rec.description,
          category: rec.category,
          probability: rec.probability,
          impact: rec.impact,
          owner: 'AI Recommended',
          status: 'Open',
          mitigationStrategy: rec.mitigationStrategy,
          contingencyPlan: rec.contingencyPlan,
        }),
      });

      if (res.ok) {
        setSavedRisks(prev => ({ ...prev, [index]: true }));
      }
    } catch (err) {
      console.error(err);
    }
  };
```

