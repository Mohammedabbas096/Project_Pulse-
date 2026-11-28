export interface RiskScoringInput {
  category: string;
  probability: string | number;
  impact: string | number;
}

export interface RiskScoringResult {
  score: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  tier: 'Critical' | 'High' | 'Medium' | 'Low';
  badgeColorClass: string;
  badgeBgClass: string;
  textClass: string;
}

const CATEGORY_MULTIPLIERS: Record<string, number> = {
  SCHEDULE: 1.15,
  SCOPE: 1.0,
  RESOURCE: 1.1,
  TECHNICAL: 1.2,
  DEPENDENCY: 1.25,
  BUDGET: 1.1,
  SECURITY: 1.35,
};

function parseVal(val: string | number): number {
  if (typeof val === 'number') return Math.min(5, Math.max(1, val));
  const s = val.toString().toUpperCase();
  if (s === 'HIGH' || s === 'CRITICAL' || s === '5') return 5;
  if (s === '4') return 4;
  if (s === 'MEDIUM' || s === 'MODERATE' || s === '3') return 3;
  if (s === '2') return 2;
  return 1;
}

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

export function calculateRiskSeverity(input: RiskScoringInput): RiskScoringResult {
  return calculateSeverityScore(input.category, input.probability, input.impact);
}
