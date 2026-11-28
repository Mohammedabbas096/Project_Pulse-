'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import { useSearchParams } from 'next/navigation';
import { 
  ShieldAlert, 
  Cpu, 
  Plus, 
  Check,
  Info
} from 'lucide-react';

function AIAssistantContent() {
  const searchParams = useSearchParams();
  const initialProjectId = searchParams.get('projectId') || '';

  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedRisks, setSavedRisks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(Array.isArray(data) ? data : []);
        if (data.length > 0 && !selectedProjectId) {
          setSelectedProjectId(data[0].id);
        }
      })
      .catch(err => console.error(err));
  }, [selectedProjectId]);

  const handleRunAnalysis = async () => {
    if (!selectedProjectId) return;
    try {
      setAnalyzing(true);
      setError(null);
      setAiResult(null);

      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: selectedProjectId }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'AI analysis request failed');
      }

      const data = await res.json();
      setAiResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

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

  return (
    <div className="p-6 space-y-6">
      {/* Project Selector & Run Command Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" /> Target Project Risk Analysis
            </h2>
            <p className="text-xs text-slate-400">
              Run pattern matching on deliverables, schedule timelines, and milestone cutoffs to diagnose hidden risk vectors.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <button
              onClick={handleRunAnalysis}
              disabled={analyzing || !selectedProjectId}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              {analyzing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Analyzing Project...</span>
                </>
              ) : (
                <>
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Run AI Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Diagnostic Output State */}
      {error && (
        <div className="bg-red-950/40 border border-red-900/50 rounded-xl p-4 text-red-400 text-xs">
          <span className="font-semibold">Diagnostic Error:</span> {error}
        </div>
      )}

      {!aiResult && !analyzing && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-3">
          <div className="w-12 h-12 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center mx-auto">
            <Cpu className="w-6 h-6 text-indigo-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Automated Risk Discovery Ready</h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
            Select a project and click &quot;Run AI Analysis&quot; above to inspect project deliverables and milestone dependencies.
          </p>
        </div>
      )}

      {aiResult && (
        <div className="space-y-6">
          {/* AI Source Clarification Banner */}
          {aiResult.source === 'ProjectPulse-Heuristic-Engine' ? (
            <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 text-xs text-amber-300 flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block text-white text-xs">Engine Mode: Heuristic Rule Analyzer (Simulated Fallback)</span>
                GEMINI_API_KEY is not configured in your environment. The assessment below was produced by ProjectPulse&apos;s rule-based heuristic risk engine.
              </div>
            </div>
          ) : (
            <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 text-xs text-emerald-300 flex items-start gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block text-white text-xs">Engine Mode: Live Google Gemini API Inference</span>
                Live inference generated via Google Gemini API SDK.
              </div>
            </div>
          )}

          {/* AI Summary Banner */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-indigo-400 text-[11px] font-medium">
                Model: {aiResult.source}
              </span>
              <span className="text-slate-400 text-[11px]">Timestamp: {new Date(aiResult.analyzedAt).toLocaleTimeString()}</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{aiResult.summary}</p>
          </div>

          {/* Recommendations List */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Discovered Risk Vectors ({aiResult.recommendations?.length || 0})
            </h3>

            {aiResult.recommendations?.map((rec: any, idx: number) => {
              const isAccepted = savedRisks[idx];
              const isCrit = rec.suggestedSeverityTier === 'Critical';
              const isHi = rec.suggestedSeverityTier === 'High';
              const tierBadge = isCrit 
                ? 'bg-red-950 text-red-400 border border-red-800' 
                : isHi 
                ? 'bg-amber-950 text-amber-400 border border-amber-800' 
                : 'bg-slate-800 text-slate-300 border border-slate-700';

              return (
                <div key={idx} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                          {rec.category}
                        </span>
                        {rec.isSimulated ? (
                          <span className="text-[10px] font-mono bg-amber-950 text-amber-400 px-2 py-0.5 rounded border border-amber-800">
                            Heuristic Rule
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">
                            Google Gemini Output
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-white mt-1">{rec.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{rec.description}</p>
                    </div>

                    {/* Score Badge */}
                    <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-5 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Severity</div>
                        <div className="text-lg font-bold font-mono text-amber-400">
                          {rec.suggestedSeverityScore} <span className="text-xs text-slate-500 font-sans">/ 100</span>
                        </div>
                        <div className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase mt-0.5 inline-block ${tierBadge}`}>
                          {rec.suggestedSeverityTier}
                        </div>
                      </div>

                      {/* Accept & Add to Risk Register Button */}
                      <button
                        disabled={isAccepted}
                        onClick={() => handleAcceptRecommendation(rec, idx)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isAccepted
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {isAccepted ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added to Register
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" /> Accept & Save
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* AI Rationale & Mitigation Strategy */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
                    <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 text-xs">
                      <div className="font-medium text-slate-300 mb-1">Analytical Rationale</div>
                      <p className="text-slate-400">{rec.rationale}</p>
                    </div>

                    <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 text-xs">
                      <div className="font-medium text-slate-300 mb-1">Recommended Mitigation</div>
                      <p className="text-slate-400">{rec.mitigationStrategy}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AIAssistantPage() {
  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="AI-Assisted Project Risk Diagnostic Console" 
        subtitle="Automated vector analysis of task delays, milestone cutoffs, and dependency bottlenecks with Google Gemini API"
      />
      <Suspense fallback={
        <div className="flex items-center justify-center h-64 text-slate-400 font-mono text-xs">
          Loading AI Diagnostic Engine...
        </div>
      }>
        <AIAssistantContent />
      </Suspense>
    </AppLayoutWrapper>
  );
}
