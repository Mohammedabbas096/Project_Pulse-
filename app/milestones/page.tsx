'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import { Flag, Plus, Calendar, AlertTriangle, X, RefreshCw } from 'lucide-react';

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState('Upcoming');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [mRes, pRes] = await Promise.all([
        fetch('/api/milestones'),
        fetch('/api/projects'),
      ]);

      if (!mRes.ok || !pRes.ok) {
        throw new Error('Failed to load milestones telemetry');
      }

      const mData = await mRes.json();
      const pData = await pRes.json();
      setMilestones(Array.isArray(mData) ? mData : []);
      setProjects(Array.isArray(pData) ? pData : []);
      if (pData.length > 0 && !projectId) {
        setProjectId(pData[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load milestones');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId || !targetDate) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/milestones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, title, description, targetDate, status }),
      });

      if (res.ok) {
        setTitle('');
        setDescription('');
        setTargetDate('');
        setShowModal(false);
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="Project Milestones & Cutoffs" 
        subtitle="Sprint targets, phase gates, and deliverable deadlines"
        actionLabel="Add Milestone"
        onActionClick={() => setShowModal(true)}
      />

      <div className="p-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">Loading milestone schedules...</p>
          </div>
        ) : error ? (
          <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h2 className="text-base font-semibold text-white">Failed to Load Milestones</h2>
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
        ) : milestones.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center max-w-md mx-auto my-12 space-y-3">
            <Flag className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-white">No Milestones Configured</h3>
            <p className="text-xs text-slate-400">Establish sprint cutoffs and release phase gates.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {milestones.map((m) => {
              const target = new Date(m.targetDate);
              const daysLeft = Math.ceil((target.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              const isPast = daysLeft < 0;

              return (
                <div key={m.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Flag className="w-4 h-4 text-slate-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                          {m.project?.name || 'Project'}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          m.status === 'Completed' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                          isPast ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}>
                          {m.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold text-white mt-1.5">{m.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{m.description || 'No milestone description provided.'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-5 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Target Cutoff</div>
                      <div className="text-xs font-bold font-mono text-white mt-0.5">
                        {target.toLocaleDateString()}
                      </div>
                      <div className={`text-[11px] font-mono ${isPast && m.status !== 'Completed' ? 'text-red-400 font-medium' : 'text-slate-400'}`}>
                        {m.status === 'Completed' ? 'Achieved' : isPast ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days remaining`}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Create Milestone */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Flag className="w-4 h-4 text-indigo-400" /> Create Project Milestone
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateMilestone} className="p-5 space-y-4">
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
                  <label className="block text-xs font-medium text-slate-300 mb-1">Milestone Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Phase 1 Core Risk Telemetry Release"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Criteria for milestone achievement..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Target Date *</label>
                    <input
                      type="date"
                      required
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Delayed">Delayed</option>
                    </select>
                  </div>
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
                    {submitting ? 'Adding...' : 'Add Milestone'}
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
