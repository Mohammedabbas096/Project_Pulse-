import { GoogleGenAI } from '@google/genai';
import { prisma } from '@/lib/prisma';
import { calculateSeverityScore } from './riskCalculation';

export interface AIRiskRecommendation {
  title: string;
  description: string;
  category: string;
  probability: number;
  impact: number;
  suggestedSeverityScore: number;
  suggestedSeverityTier: string;
  mitigationStrategy: string;
  contingencyPlan: string;
  rationale: string;
  affectedTasksOrMilestones?: string[];
  isSimulated: boolean;
}

export interface AIAnalysisResult {
  projectId: string;
  projectName: string;
  analyzedAt: string;
  source: 'Google-Gemini' | 'ProjectPulse-Heuristic-Engine';
  recommendations: AIRiskRecommendation[];
  summary: string;
}

export async function analyzeProjectRisks(projectId: string, ownerId?: string): Promise<AIAnalysisResult> {
  const project = await prisma.project.findFirst({
    where: ownerId ? { id: projectId, ownerId } : { id: projectId },
    include: {
      tasks: true,
      milestones: true,
      risks: true,
    },
  });

  if (!project) {
    throw new Error('PROJECT_NOT_FOUND');
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim().length > 0 && !apiKey.includes('YOUR_GEMINI_API_KEY')) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

      const promptContent = `
You are an expert AI Software Project Risk Manager for ProjectPulse. Analyze the following project data and return a JSON response containing potential risks, risk analysis, and mitigation recommendations.

PROJECT DATA:
- Name: ${project.name}
- Description: ${project.description || 'N/A'}
- Status: ${project.status}
- Tasks (${project.tasks.length}): ${JSON.stringify(project.tasks.map(t => ({ title: t.title, status: t.status, priority: t.priority, dueDate: t.dueDate })))}
- Milestones (${project.milestones.length}): ${JSON.stringify(project.milestones.map(m => ({ title: m.title, status: m.status, targetDate: m.targetDate })))}
- Existing Risks (${project.risks.length}): ${JSON.stringify(project.risks.map(r => ({ title: r.title, category: r.category, severityScore: r.severityScore, status: r.status })))}

CRITICAL INSTRUCTION: Output ONLY valid JSON adhering exactly to this structure:
{
  "summary": "Brief summary of Gemini AI analysis",
  "recommendations": [
    {
      "title": "Short title",
      "description": "Detailed explanation of risk",
      "category": "Schedule|Scope|Resource|Technical|Dependency|Budget|Security",
      "probability": 1 to 5,
      "impact": 1 to 5,
      "mitigationStrategy": "Concrete step-by-step mitigation plan",
      "contingencyPlan": "Action to take if risk occurs",
      "rationale": "Why this risk was identified based on task delays, milestone dates, or dependency scope",
      "affectedTasksOrMilestones": ["Task or milestone title"]
    }
  ]
}
`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: promptContent,
        config: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2048,
          temperature: 0.2,
        },
      });

      const rawJson = response.text || '{}';
      const parsed = JSON.parse(rawJson);

      const recommendations: AIRiskRecommendation[] = (parsed.recommendations || []).map((rec: any) => {
        const prob = Math.min(5, Math.max(1, Number(rec.probability) || 3));
        const imp = Math.min(5, Math.max(1, Number(rec.impact) || 3));
        const cat = rec.category || 'Schedule';
        const scoring = calculateSeverityScore(cat, prob, imp);

        return {
          title: rec.title || 'Unspecified AI Risk',
          description: rec.description || '',
          category: cat,
          probability: prob,
          impact: imp,
          suggestedSeverityScore: scoring.score,
          suggestedSeverityTier: scoring.tier,
          mitigationStrategy: rec.mitigationStrategy || '',
          contingencyPlan: rec.contingencyPlan || '',
          rationale: rec.rationale || 'Identified via Google Gemini API model reasoning.',
          affectedTasksOrMilestones: rec.affectedTasksOrMilestones || [],
          isSimulated: false,
        };
      });

      return {
        projectId,
        projectName: project.name,
        analyzedAt: new Date().toISOString(),
        source: 'Google-Gemini',
        recommendations,
        summary: parsed.summary || `Google Gemini analyzed ${project.tasks.length} tasks and ${project.milestones.length} milestones, discovering ${recommendations.length} potential risk vectors.`,
      };
    } catch (err: any) {
      console.warn('Google Gemini API call failed or encountered error, falling back to deterministic heuristic risk analyzer:', err.message);
    }
  }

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

  if (project.risks.length < 2) {
    const scoring = calculateSeverityScore('Scope', 3, 3);
    recommendations.push({
      title: 'Insufficient Risk Log Coverage',
      description: `Project contains only ${project.risks.length} logged risk(s). Complex software projects typically exhibit 5+ active risk items across technical and resource categories.`,
      category: 'Scope',
      probability: 3,
      impact: 3,
      suggestedSeverityScore: scoring.score,
      suggestedSeverityTier: scoring.tier,
      mitigationStrategy: 'Schedule a quarterly team risk discovery workshop to assess architecture and infrastructure vulnerabilities.',
      contingencyPlan: 'Maintain a 15% effort contingency buffer for unexpected scope expansion.',
      rationale: 'Project risk log item count is below baseline threshold for complex deliverables.',
      affectedTasksOrMilestones: [],
      isSimulated: true,
    });
  }

  // Ensure at least 2 recommendations are generated
  if (recommendations.length === 0) {
    const scoring = calculateSeverityScore('Technical', 2, 3);
    recommendations.push({
      title: 'Infrastructure and Integration Test Coverage Gaps',
      description: 'As new task features complete, integration test suite coverage may drop below target threshold of 80%.',
      category: 'Technical',
      probability: 2,
      impact: 3,
      suggestedSeverityScore: scoring.score,
      suggestedSeverityTier: scoring.tier,
      mitigationStrategy: 'Enforce automated unit and integration tests in CI/CD pipeline prior to merging PRs.',
      contingencyPlan: 'Perform manual regression testing before major milestone cutoffs.',
      rationale: 'Proactive quality assurance recommendation generated by ProjectPulse heuristic engine.',
      affectedTasksOrMilestones: upcomingMilestones.map(m => m.title),
      isSimulated: true,
    });
  }

  return {
    projectId,
    projectName: project.name,
    analyzedAt: new Date().toISOString(),
    source: 'ProjectPulse-Heuristic-Engine',
    recommendations,
    summary: `Heuristic AI engine analyzed project '${project.name}' (${project.tasks.length} tasks, ${project.milestones.length} milestones, ${project.risks.length} risks) and generated ${recommendations.length} actionable risk vectors.`,
  };
}
