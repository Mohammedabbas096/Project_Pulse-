# Code Evidence 05: Google Gemini Generative AI SDK Integration & Structured JSON

- **Source File**: [`lib/services/aiService.ts`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/lib/services/aiService.ts#L43-L90)
- **Line Range**: 43–90
- **What It Demonstrates**: Official Google GenAI SDK (`@google/genai`) client initialization using server-side `GEMINI_API_KEY` (never exposed to client browser), configurable model selection via `GEMINI_MODEL` (defaulting to `gemini-2.5-flash`), structured prompt injection summarizing tasks and milestones, and enforced JSON output using `responseMimeType: 'application/json'`.
- **Dependencies**: `@google/genai` v2.28.0, Node.js process environment.
- **Caveats**: When the API key is invalid or rate limited, the call throws an error that is caught in the enclosing block, transferring execution to the heuristic engine without crashing the user request.

```typescript
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim().length > 0 && !apiKey.includes('YOUR_GEMINI_API_KEY')) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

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
        },
      });

      const rawJson = response.text || '{}';
      const parsed = JSON.parse(rawJson);
```

