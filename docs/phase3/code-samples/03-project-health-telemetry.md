# Code Evidence 03: Dynamic Project Health Telemetry Score

- **Source File**: [`lib/services/projectService.ts`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/lib/services/projectService.ts#L62-L105)
- **Line Range**: 62–105
- **What It Demonstrates**: Dynamic computation of project health score (0–100) aggregating open critical risks (-15 pts each), high risks (-8 pts each), blocked tasks (-10 pts each), overdue tasks (-5 pts each), and low task completion ratios, returning an executive health status (`Optimal`, `At Risk`, or `Critical Attention Required`).
- **Dependencies**: Prisma Client instance, SQLite database.
- **Caveats**: Health score is dynamically computed upon request in the service layer rather than cached in the database, ensuring zero stale telemetry when child tasks or risks change.

```typescript
  const now = new Date();
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(t => t.status === 'Completed').length;
  const blockedTasksCount = project.tasks.filter(t => t.status === 'Blocked').length;
  const overdueTasksCount = project.tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed').length;

  const totalRisks = project.risks.length;
  const openRisks = project.risks.filter(r => r.status === 'Open' || r.status === 'Mitigating');
  const criticalRisksCount = openRisks.filter(r => (r.severityTier || 'Medium') === 'Critical').length;
  const highRisksCount = openRisks.filter(r => (r.severityTier || 'Medium') === 'High').length;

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

  return {
    projectId: project.id,
    projectName: project.name,
    healthScore,
    healthStatus,
    totalTasks,
    completedTasks,
    blockedTasksCount,
    overdueTasksCount,
    totalRisks,
    openRisksCount: openRisks.length,
    criticalRisksCount,
    highRisksCount,
  };
```

