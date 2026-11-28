'use client';

import React, { useEffect, useState } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import Link from 'next/link';
import { 
  FolderKanban, 
  ShieldAlert, 
  CheckSquare, 
  Flag, 
  Cpu, 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  ArrowRight,
  Activity,
  Plus,
  RefreshCw,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/reports');
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to aggregate project risk telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute severity tier distribution from data
  const criticalRisksCount = data?.overallMetrics?.criticalRisks || 0;
  const totalRisksCount = data?.overallMetrics?.totalRisks || 0;
  
  // Extract all risks across projects for tier calculation & immediate attention
  const allProjects = data?.projects || [];
  const allRisks = allProjects.flatMap((p: any) => 
    (p.topRisks || []).map((r: any) => ({ ...r, projectName: p.name, projectId: p.id }))
  );

  const highRisksCount = allRisks.filter((r: any) => r.severityTier === 'High').length;
  const mediumRisksCount = allRisks.filter((r: any) => r.severityTier === 'Medium').length;
  const lowRisksCount = Math.max(0, totalRisksCount - criticalRisksCount - highRisksCount - mediumRisksCount);

  // Attention list: sorted by severity score descending
  const urgentRisks = [...allRisks].sort((a: any, b: any) => (b.severityScore || 0) - (a.severityScore || 0)).slice(0, 4);

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="Executive Risk & Portfolio Overview" 
        subtitle="Portfolio health indices, critical path exposure, and delivery risk governance"
      />

      <div className="p-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-4">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">Aggregating telemetry from database...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950/30 border border-red-800/50 rounded-xl p-6 text-center max-w-lg mx-auto my-12">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-white mb-1">Telemetry Load Error</h3>
            <p className="text-xs text-slate-300 mb-4">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Request
            </button>
          </div>
        ) : (!data || !data.projects || data.projects.length === 0) ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center max-w-lg mx-auto my-12">
            <FolderKanban className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-white mb-1">No Active Project Portfolios</h3>
            <p className="text-xs text-slate-400 mb-6">Create a project to initialize delivery tracking and AI risk diagnostics.</p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create First Project
            </Link>
          </div>
        ) : (
          <>
            {/* 1. Project Health Summary & Scoring Explainer */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Portfolio Health Summary</span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded border border-slate-700">Live Telemetry</span>
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Composite Health: {data.overallMetrics?.averageProjectHealth || 0}% across {data.projectCount} active project{data.projectCount !== 1 ? 's' : ''}
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed flex items-start gap-1.5 pt-1">
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      Score calculation: Starting base score of 100 points, penalized by active critical risks (-15 pts each), high risks (-8 pts each), and blocked deliverable dependencies. Higher scores reflect resilient, unblocked execution paths.
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                  >
                    <FolderKanban className="w-3.5 h-3.5" /> View Portfolios
                  </Link>
                  <Link
                    href="/ai-assistant"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm"
                  >
                    <Cpu className="w-3.5 h-3.5" /> Run AI Diagnostic
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. Key Metrics & Risk Tier Distribution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Critical Tier */}
              <div className="bg-slate-900/60 border border-red-950/60 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>Critical Tier</span>
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                </div>
                <div className="my-2">
                  <div className="text-2xl font-bold font-mono text-red-400">{criticalRisksCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Score &ge; 70 • Immediate threat</div>
                </div>
                <Link href="/risks" className="text-[11px] text-red-400/90 hover:underline flex items-center gap-1 pt-2 border-t border-slate-800/60">
                  Inspect Critical Risks <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* High Tier */}
              <div className="bg-slate-900/60 border border-amber-950/60 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>High Tier</span>
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                </div>
                <div className="my-2">
                  <div className="text-2xl font-bold font-mono text-amber-400">{highRisksCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Score 50-69 • High impact</div>
                </div>
                <Link href="/risks" className="text-[11px] text-amber-400/90 hover:underline flex items-center gap-1 pt-2 border-t border-slate-800/60">
                  Review High Severity <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Medium Tier */}
              <div className="bg-slate-900/60 border border-yellow-950/60 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>Medium Tier</span>
                  <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                </div>
                <div className="my-2">
                  <div className="text-2xl font-bold font-mono text-yellow-400">{mediumRisksCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Score 30-49 • Under watch</div>
                </div>
                <Link href="/risks" className="text-[11px] text-yellow-400/90 hover:underline flex items-center gap-1 pt-2 border-t border-slate-800/60">
                  Check Watchlist <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Low Tier / Stable */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>Low Tier</span>
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                </div>
                <div className="my-2">
                  <div className="text-2xl font-bold font-mono text-slate-300">{lowRisksCount}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Score &lt; 30 • Controlled</div>
                </div>
                <Link href="/risks" className="text-[11px] text-slate-400 hover:underline flex items-center gap-1 pt-2 border-t border-slate-800/60">
                  All {totalRisksCount} Logged Risks <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* 3. Main Dashboard Grid: Projects Status & Actionable Attention List */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Project Portfolios & Health */}
              <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Project Portfolios & Delivery Status</h3>
                    <p className="text-xs text-slate-400">Real-time completion metrics and health status</p>
                  </div>
                  <Link href="/projects" className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    Manage All <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {data.projects?.map((p: any) => {
                    const healthColor = p.healthScore >= 75 ? 'text-emerald-400' : p.healthScore >= 50 ? 'text-amber-400' : 'text-red-400';
                    const badgeBg = p.healthScore >= 75 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : p.healthScore >= 50 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20';

                    return (
                      <div key={p.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 hover:border-slate-700 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                          <div>
                            <Link href={`/projects/${p.id}`} className="font-semibold text-white hover:text-indigo-300 transition-colors text-sm">
                              {p.name}
                            </Link>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono border border-slate-700">
                                {p.status}
                              </span>
                              <span className="text-xs text-slate-400">
                                {p.completedTasks} of {p.totalTasks} tasks finished
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded border ${badgeBg}`}>
                              {p.healthStatus}
                            </span>
                            <div className={`text-base font-bold font-mono ${healthColor}`}>
                              {p.healthScore}%
                            </div>
                          </div>
                        </div>

                        {/* Top Risk Vector */}
                        {p.topRisks && p.topRisks.length > 0 && (
                          <div className="bg-slate-900/90 border border-slate-800 rounded-md p-2 flex items-center justify-between text-xs mt-2">
                            <div className="flex items-center gap-2 text-slate-300 truncate max-w-sm sm:max-w-md">
                              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">{p.topRisks[0].title}</span>
                            </div>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-800/50 shrink-0 ml-2">
                              {p.topRisks[0].severityTier} ({p.topRisks[0].severityScore})
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Col: Urgent PM Attention List & Blockers */}
              <div className="space-y-6">
                {/* Immediate PM Attention List */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Activity className="w-4 h-4 text-indigo-400" /> PM Attention List
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono">{urgentRisks.length} Items</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-3">Highest exposure risks requiring active mitigation</p>

                  <div className="space-y-2.5">
                    {urgentRisks.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                        No critical risks currently active.
                      </div>
                    ) : (
                      urgentRisks.map((risk: any) => (
                        <Link 
                          key={risk.id}
                          href={`/risks/${risk.id}`}
                          className="block bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 p-2.5 rounded-lg transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-slate-200 truncate">{risk.title}</span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                              risk.severityTier === 'Critical' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                            }`}>
                              Score {risk.severityScore}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                            <span>Project: {risk.projectName}</span>
                            <span className="text-indigo-400 hover:underline">Inspect &rarr;</span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>

                {/* Quick Governance Links */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Governance Shortcuts</h3>
                  
                  <Link 
                    href="/risks" 
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 text-xs font-medium text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2"><ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Log New Risk Record</span>
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link 
                    href="/tasks" 
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 text-xs font-medium text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2"><CheckSquare className="w-3.5 h-3.5 text-indigo-400" /> Task Dependencies</span>
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link 
                    href="/milestones" 
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 text-xs font-medium text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2"><Flag className="w-3.5 h-3.5 text-slate-300" /> Delivery Milestones</span>
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link 
                    href="/reports" 
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 text-xs font-medium text-slate-200 transition-colors"
                  >
                    <span className="flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-emerald-400" /> Export Executive PDF</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayoutWrapper>
  );
}
