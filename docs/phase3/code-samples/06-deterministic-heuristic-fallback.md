# Code Evidence 06: Deterministic Heuristic Risk Fallback Engine

- **Source File**: [`lib/services/aiService.ts`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/lib/services/aiService.ts#L126-L170)
- **Line Range**: 126–170
- **What It Demonstrates**: The resilient fallback subsystem that guarantees uninterrupted offline and mock functionality when external LLM APIs fail or when API keys are absent. It inspects live relational telemetry (blocked tasks, overdue schedules, low risk register density), applies the exact mathematical severity scoring matrix, and tags recommendations with `isSimulated: true`.
- **Dependencies**: `calculateSeverityScore` from `lib/services/riskCalculation.ts`.
- **Caveats**: Produces deterministic recommendations based on actual project metrics to ensure student evaluations and local testing remain realistic even without network access.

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
      mitigationStrategy: 'Conduct an immediate blocker resolution session with lead engineers and clarify component interfaces.',
      contingencyPlan: 'Reassign non-blocked parallel tasks to team members while senior engineers resolve upstream dependency bottleneck.',
      rationale: `Detected ${blockedTasks.length} task(s) currently marked as 'Blocked' in project telemetry.`,
      affectedTasksOrMilestones: blockedTasks.map(t => t.title),
      isSimulated: true,
    });
  }

  if (overdueTasks.length > 0) {
    const overdueNames = overdueTasks.map(t => t.title).join(', ');
    const scoring = calculateSeverityScore('Schedule', 4, 3);
    recommendations.push({
      title: `Schedule Slippage: ${overdueTasks.length} Overdue Task(s)`,
      description: `Work items including [${overdueNames}] have passed their planned due date without completion.`,
      category: 'Schedule',
      probability: 4,
      impact: 3,
      suggestedSeverityScore: scoring.score,
      suggestedSeverityTier: scoring.tier,
      mitigationStrategy: 'Re-estimate remaining story points, trim non-critical sub-features, and adjust upcoming sprint commitments.',
      contingencyPlan: 'Inform project owner of 3-5 day schedule buffer consumption.',
      rationale: `Tasks have due dates prior to current system timestamp (${now.toLocaleDateString()}).`,
      affectedTasksOrMilestones: overdueTasks.map(t => t.title),
      isSimulated: true,
    });
  }
```

