# Code Evidence 07: UI Accept & Save AI Recommendation Workflow

- **Source File**: [`app/ai-assistant/page.tsx`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/app/ai-assistant/page.tsx#L67-L95)
- **Line Range**: 67–95
- **What It Demonstrates**: The end-to-end user workflow where a project manager inspects an AI-discovered risk recommendation and clicks "Accept & Add to Risk Register". The handler issues a POST request to `/api/risks`, converting transient neural suggestions into permanent, auditable database records with assigned owner, status, category, mitigation, and contingency plans.
- **Dependencies**: React `useState`, Next.js client-side fetch API, `/api/risks` endpoint.
- **Caveats**: Prevents duplicate insertion by tracking accepted card indices in local state (`savedRisks[index] = true`) and disabling the button with visual green confirmation.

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

