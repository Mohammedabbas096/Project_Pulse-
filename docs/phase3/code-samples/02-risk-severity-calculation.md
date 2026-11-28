# Code Evidence 02: Risk Severity Scoring Matrix Engine

- **Source File**: [`lib/services/riskCalculation.ts`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/lib/services/riskCalculation.ts#L36-L82)
- **Line Range**: 36–82
- **What It Demonstrates**: Server-side mathematical calculation of risk severity on a 1–100 scale using raw probability (1–5) and impact (1–5), weighted by category-specific domain multipliers (e.g., Security = 1.35x, Dependency = 1.25x), and mapping to categorical severity tiers (`Critical`, `High`, `Medium`, `Low`).
- **Dependencies**: Pure TypeScript utility; no external runtime dependencies.
- **Caveats**: Values are clamped to a minimum of 5 and maximum of 100 to ensure consistent telemetry charts.

```typescript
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
  } else if (score >= 25) {
    return {
      score,
      severity: 'MEDIUM',
      tier: 'Medium',
      badgeColorClass: 'text-yellow-300 border-yellow-500/30 bg-yellow-500/20',
      badgeBgClass: 'bg-yellow-300',
      textClass: 'text-yellow-300',
    };
  } else {
    return {
      score,
      severity: 'LOW',
      tier: 'Low',
      badgeColorClass: 'text-slate-300 border-slate-500/30 bg-slate-700/50',
      badgeBgClass: 'bg-slate-500',
      textClass: 'text-slate-300',
    };
  }
}
```

