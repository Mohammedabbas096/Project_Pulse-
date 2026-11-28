'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import Link from 'next/link';
import { 
  ShieldAlert, 
  Plus, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  X,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

export default function RiskRegisterPage() {
  const [risks, setRisks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Schedule');
  const [probability, setProbability] = useState<number>(3);
  const [impact, setImpact] = useState<number>(3);
  const [owner, setOwner] = useState('Ghouse Mohiuddin Mohammed');
  const [status, setStatus] = useState('Open');
  const [mitigationStrategy, setMitigationStrategy] = useState('');
  const [contingencyPlan, setContingencyPlan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [rRes, pRes] = await Promise.all([
        fetch('/api/risks'),
        fetch('/api/projects'),
      ]);

      if (!rRes.ok || !pRes.ok) {
        throw new Error('Failed to load risk telemetry');
      }

      const rData = await rRes.json();
      const pData = await pRes.json();
      setRisks(Array.isArray(rData) ? rData : []);
      setProjects(Array.isArray(pData) ? pData : []);
      if (pData.length > 0 && !projectId) {
        setProjectId(pData[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load risk register');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/risks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title,
          description,
          category,
          probability: Number(probability),
          impact: Number(impact),
          owner,
          status,
          mitigationStrategy,
          contingencyPlan,
        }),
      });

      if (res.ok) {
        setTitle('');
        setDescription('');
        setMitigationStrategy('');
        setContingencyPlan('');
        setShowModal(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRisks = categoryFilter === 'All' 
    ? risks 
    : risks.filter(r => r.category === categoryFilter);

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="Project Risk Register & Severity Matrix" 
        subtitle="Identified software project risks, probability, impact scores, and mitigation protocols"
        actionLabel="Log New Risk"
        onActionClick={() => setShowModal(true)}
      />

      <div className="p-6 space-y-6">
        {/* Category Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Category:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Schedule', 'Technical', 'Resource', 'Dependency', 'Scope', 'Budget', 'Security'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-950/60 text-slate-400 hover:text-white border border-slate-800/80'
                }`}
              >
                {cat} ({cat === 'All' ? risks.length : risks.filter(r => r.category === cat).length})
              </button>
            ))}
          </div>
        </div>

        {/* Risk Register Table / Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">Loading risk matrix registers...</p>
          </div>
        ) : error ? (
          <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h2 className="text-base font-semibold text-white">Failed to Load Risks</h2>
            <p className="text-xs text-slate-400">{error}</p>
            <div className="pt-2">
              <button
                onClick={loadData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          </div>
        ) : filteredRisks.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center max-w-md mx-auto my-12 space-y-3">
            <ShieldAlert className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-white">No Risks in Category</h3>
            <p className="text-xs text-slate-400">Log a new risk record or run AI Risk Assistant to scan project deliverables.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRisks.map((r) => {
              const isCrit = r.severityTier === 'Critical';
              const isHi = r.severityTier === 'High';
              const scoreColor = isCrit ? 'text-red-400' : isHi ? 'text-amber-400' : 'text-slate-300';
              const badgeStyle = isCrit 
                ? 'bg-red-950 text-red-400 border border-red-800' 
                : isHi 
                ? 'bg-amber-950 text-amber-400 border border-amber-800' 
                : 'bg-slate-800 text-slate-300 border border-slate-700';

              return (
                <div key={r.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                          {r.project?.name || 'Project'}
                        </span>
                        <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                          {r.category}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          Status: {r.status}
                        </span>
                      </div>

                      <Link href={`/risks/${r.id}`} className="block">
                        <h3 className="text-sm font-semibold text-white hover:text-indigo-300 transition-colors">{r.title}</h3>
                      </Link>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{r.description}</p>
                    </div>

                    {/* Calculated Severity Score Badge */}
                    <div className="flex items-center gap-4 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5 shrink-0">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Severity Score</div>
                        <div className={`text-xl font-bold font-mono ${scoreColor}`}>
                          {r.severityScore} <span className="text-xs font-sans text-slate-500">/ 100</span>
                        </div>
                        <div className={`text-[10px] font-medium uppercase mt-0.5 px-1.5 py-0.5 rounded inline-block ${badgeStyle}`}>
                          {r.severityTier} Risk
                        </div>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg text-center font-mono text-xs">
                        <div className="text-[9px] text-slate-400">P &times; I</div>
                        <div className="text-white font-semibold mt-0.5">{r.probability} &times; {r.impact}</div>
                      </div>

                      <Link href={`/risks/${r.id}`} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 pl-2">
                        <span>Details</span> <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Mitigation & Contingency Strategy Box */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5 text-xs">
                      <div className="font-medium text-slate-300 mb-0.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Preventative Mitigation
                      </div>
                      <p className="text-slate-400 line-clamp-2">{r.mitigationStrategy || 'No mitigation protocol defined.'}</p>
                    </div>

                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5 text-xs">
                      <div className="font-medium text-slate-300 mb-0.5 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Emergency Contingency
                      </div>
                      <p className="text-slate-400 line-clamp-2">{r.contingencyPlan || 'No contingency plan defined.'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Log New Risk */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl my-8">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" /> Log Risk Item
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRisk} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Target Project *</label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Risk Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., SQLite to PostgreSQL Schema Migration Drift"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Risk Description</label>
                  <textarea
                    rows={2}
                    placeholder="Detailed explanation of potential risk trigger and consequences..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Schedule">Schedule</option>
                      <option value="Technical">Technical</option>
                      <option value="Resource">Resource</option>
                      <option value="Dependency">Dependency</option>
                      <option value="Scope">Scope</option>
                      <option value="Budget">Budget</option>
                      <option value="Security">Security</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Risk Owner</label>
                    <input
                      type="text"
                      value={owner}
                      onChange={(e) => setOwner(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Probability & Impact Rating Selectors */}
                <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Probability (1-5)</label>
                    <select
                      value={probability}
                      onChange={(e) => setProbability(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-white font-mono"
                    >
                      <option value={1}>1 - Rare (&lt;10%)</option>
                      <option value={2}>2 - Unlikely (10-30%)</option>
                      <option value={3}>3 - Moderate (30-50%)</option>
                      <option value={4}>4 - Likely (50-80%)</option>
                      <option value={5}>5 - Almost Certain (&gt;80%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Impact (1-5)</label>
                    <select
                      value={impact}
                      onChange={(e) => setImpact(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-white font-mono"
                    >
                      <option value={1}>1 - Negligible</option>
                      <option value={2}>2 - Minor Delay</option>
                      <option value={3}>3 - Moderate Impact</option>
                      <option value={4}>4 - Major Milestone Risk</option>
                      <option value={5}>5 - Catastrophic Failure</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Mitigation Strategy</label>
                  <textarea
                    rows={2}
                    placeholder="Preventative actions to reduce probability..."
                    value={mitigationStrategy}
                    onChange={(e) => setMitigationStrategy(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Contingency Plan</label>
                  <textarea
                    rows={2}
                    placeholder="Action plan if risk occurs..."
                    value={contingencyPlan}
                    onChange={(e) => setContingencyPlan(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-colors"
                  >
                    {submitting ? 'Logging...' : 'Log Risk'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayoutWrapper>
  );
}
