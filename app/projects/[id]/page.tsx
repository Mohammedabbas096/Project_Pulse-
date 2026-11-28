'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  FolderKanban, 
  CheckSquare, 
  Flag, 
  ShieldAlert, 
  Cpu, 
  Calendar, 
  User, 
  ArrowLeft,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Plus
} from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params?.id as string;

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'milestones' | 'risks'>('overview');

  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to fetch project details (${res.status})`);
      }
      const data = await res.json();
      setProject(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load project');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  if (loading) {
    return (
      <AppLayoutWrapper>
        <div className="flex flex-col items-center justify-center h-80 space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-mono">Loading project portfolio telemetry...</p>
        </div>
      </AppLayoutWrapper>
    );
  }

  if (error || !project || project.error) {
    return (
      <AppLayoutWrapper>
        <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
          <h2 className="text-base font-semibold text-white">Project Record Not Found</h2>
          <p className="text-xs text-slate-400">{error || 'The requested project could not be retrieved from the repository.'}</p>
          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              onClick={fetchProject}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              Return to Projects
            </Link>
          </div>
        </div>
      </AppLayoutWrapper>
    );
  }

  const healthScore = project.health?.healthScore ?? 100;
  const healthStatus = project.health?.healthStatus ?? 'Stable';
  const healthBadge = healthScore >= 75 
    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : healthScore >= 50 
    ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    : 'text-red-400 bg-red-500/10 border-red-500/20';

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title={project.name} 
        subtitle={`Owner: ${project.owner} • Status: ${project.status}`} 
      />

      <div className="p-6 space-y-6">
        {/* Top Breadcrumb & Action */}
        <div className="flex items-center justify-between">
          <Link href="/projects" className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Project Portfolios
          </Link>

          <Link
            href={`/ai-assistant?projectId=${project.id}`}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm"
          >
            <Cpu className="w-3.5 h-3.5" /> Run AI Diagnostic
          </Link>
        </div>

        {/* Project Header Info Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {project.status}
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {project.id.slice(0, 8)}...</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">{project.name}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{project.description || 'No detailed scope available.'}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" /> {project.owner}
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Target: {project.targetDate ? new Date(project.targetDate).toLocaleDateString() : 'Unscheduled'}
                </div>
              </div>
            </div>

            {/* Health Badge Widget */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Composite Health</div>
                <div className={`text-2xl font-bold font-mono ${healthScore >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {healthScore}%
                </div>
                <div className={`text-[10px] font-medium px-1.5 py-0.5 rounded border inline-block mt-0.5 ${healthBadge}`}>
                  {healthStatus}
                </div>
              </div>
              <div className="w-12 h-12 rounded-lg border border-slate-800 flex items-center justify-center bg-slate-900">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 gap-6 text-xs font-semibold">
          {(['overview', 'tasks', 'milestones', 'risks'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 capitalize transition-colors border-b-2 ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab} ({tab === 'tasks' ? (project.tasks?.length || 0) : tab === 'milestones' ? (project.milestones?.length || 0) : tab === 'risks' ? (project.risks?.length || 0) : 'Summary'})
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Critical Risks List */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" /> Active Risk Vectors
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">{project.risks?.length || 0} Registered</span>
              </div>

              {!project.risks || project.risks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                  No risks registered for this project portfolio.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {project.risks.map((r: any) => (
                    <div key={r.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/risks/${r.id}`} className="font-medium text-xs text-white hover:text-indigo-300">
                          {r.title}
                        </Link>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          r.severityTier === 'Critical' ? 'bg-red-950 text-red-400 border border-red-800' :
                          r.severityTier === 'High' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}>
                          Score {r.severityScore} ({r.severityTier})
                        </span>
                      </div>
                      {r.description && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Task Progress Summary */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-400" /> Associated Deliverables
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">{project.tasks?.length || 0} Tasks</span>
              </div>

              {!project.tasks || project.tasks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                  No deliverables created yet for this project.
                </div>
              ) : (
                <div className="space-y-2">
                  {project.tasks.map((t: any) => (
                    <div key={t.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{t.title}</span>
                      <span className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                        t.status === 'Completed' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        t.status === 'Blocked' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            {!project.tasks || project.tasks.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                No tasks logged under this project.
              </div>
            ) : (
              project.tasks.map((t: any) => (
                <div key={t.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-white text-xs">{t.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{t.description || 'No deliverable description recorded.'}</p>
                    <div className="text-[11px] text-slate-400 mt-1.5">Assignee: {t.assignee} • Priority: {t.priority}</div>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">{t.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'milestones' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            {!project.milestones || project.milestones.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                No milestone schedule targets established for this project.
              </div>
            ) : (
              project.milestones.map((m: any) => (
                <div key={m.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3.5 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-white text-xs">{m.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{m.description || 'No milestone notes.'}</p>
                    <div className="text-[11px] text-slate-400 mt-1.5">Target: {new Date(m.targetDate).toLocaleDateString()}</div>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-emerald-400 border border-slate-700">{m.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'risks' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
            {!project.risks || project.risks.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-950/40 rounded-lg">
                No risk records attached to this project.
              </div>
            ) : (
              project.risks.map((r: any) => (
                <div key={r.id} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Link href={`/risks/${r.id}`} className="font-semibold text-white text-xs hover:text-indigo-300">
                      {r.title}
                    </Link>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-semibold">
                      Score {r.severityScore} ({r.severityTier})
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{r.description}</p>
                  <div className="text-xs text-slate-400 bg-slate-900 p-2.5 rounded border border-slate-800">
                    <strong className="text-slate-200">Mitigation Strategy:</strong> {r.mitigationStrategy || 'No mitigation procedure documented.'}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </AppLayoutWrapper>
  );
}
