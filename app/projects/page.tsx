'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import Link from 'next/link';
import { FolderKanban, Plus, Calendar, ShieldAlert, CheckSquare, Flag, ArrowRight, X, AlertTriangle, RefreshCw } from 'lucide-react';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Active');
  const [startDate, setStartDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [owner, setOwner] = useState('Ghouse Mohiuddin Mohammed');
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/projects');
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, status, startDate, targetDate, owner }),
      });

      if (res.ok) {
        setName('');
        setDescription('');
        setShowModal(false);
        fetchProjects();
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
        title="Project Management Portfolios" 
        subtitle="Manage software projects, dates, ownership, and health indicators"
        actionLabel="Create Project"
        onActionClick={() => setShowModal(true)}
      />

      <div className="p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">Loading project portfolios...</p>
          </div>
        ) : error ? (
          <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h2 className="text-base font-semibold text-white">Failed to Load Projects</h2>
            <p className="text-xs text-slate-400">{error}</p>
            <div className="pt-2">
              <button
                onClick={fetchProjects}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-3">
            <FolderKanban className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-white">No Active Projects Found</h3>
            <p className="text-xs text-slate-400 mb-4">Create your first software development project to begin risk telemetry tracking.</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Project Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <div key={p.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                      {p.status}
                    </span>
                    <span className="text-xs text-slate-400">Lead: {p.owner}</span>
                  </div>

                  <Link href={`/projects/${p.id}`} className="block">
                    <h3 className="text-base font-semibold text-white hover:text-indigo-300 transition-colors leading-snug">
                      {p.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {p.description || 'No project description recorded.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                    <div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <CheckSquare className="w-3 h-3 text-indigo-400" /> Tasks
                      </div>
                      <div className="text-xs font-bold font-mono text-white mt-0.5">{p.tasks?.length || 0}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <Flag className="w-3 h-3 text-slate-300" /> Milestones
                      </div>
                      <div className="text-xs font-bold font-mono text-white mt-0.5">{p.milestones?.length || 0}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-amber-400" /> Risks
                      </div>
                      <div className="text-xs font-bold font-mono text-amber-400 mt-0.5">{p.risks?.length || 0}</div>
                    </div>
                  </div>

                  <Link
                    href={`/projects/${p.id}`}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors"
                  >
                    <span>Inspect Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Create Project */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <FolderKanban className="w-4 h-4 text-indigo-400" /> Create Software Project
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Sprint 5 - Core Risk Pipeline"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                  <textarea
                    rows={3}
                    placeholder="Brief architectural overview and deliverable scope..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Target Date</label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Active">Active</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Completed">Completed</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Project Lead</label>
                    <input
                      type="text"
                      value={owner}
                      onChange={(e) => setOwner(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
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
                    {submitting ? 'Creating...' : 'Create Project'}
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
