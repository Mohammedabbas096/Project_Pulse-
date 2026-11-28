'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  ShieldAlert, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw,
  FolderKanban
} from 'lucide-react';

export default function SingleRiskDetailPage() {
  const params = useParams();
  const riskId = params?.id as string;

  const [risk, setRisk] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRisk = useCallback(async () => {
    if (!riskId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/risks/${riskId}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }
      const data = await res.json();
      setRisk(data);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve risk entry');
    } finally {
      setLoading(false);
    }
  }, [riskId]);

  useEffect(() => {
    fetchRisk();
  }, [fetchRisk]);

  if (loading) {
    return (
      <AppLayoutWrapper>
        <div className="flex flex-col items-center justify-center h-80 space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-mono">Loading risk vector telemetry...</p>
        </div>
      </AppLayoutWrapper>
    );
  }

  if (error || !risk || risk.error) {
    return (
      <AppLayoutWrapper>
        <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
          <h2 className="text-base font-semibold text-white">Risk Record Not Found</h2>
          <p className="text-xs text-slate-400">{error || 'The requested risk entry could not be retrieved from the register.'}</p>
          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              onClick={fetchRisk}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
            <Link
              href="/risks"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              Return to Register
            </Link>
          </div>
        </div>
      </AppLayoutWrapper>
    );
  }

  const isCritical = risk.severityTier === 'Critical';
  const isHigh = risk.severityTier === 'High';
  const tierColor = isCritical ? 'text-red-400' : isHigh ? 'text-amber-400' : 'text-slate-300';
  const tierBadge = isCritical 
    ? 'bg-red-950 text-red-400 border border-red-800' 
    : isHigh 
    ? 'bg-amber-950 text-amber-400 border border-amber-800' 
    : 'bg-slate-800 text-slate-300 border border-slate-700';

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="Risk Severity Detail & Protocols" 
        subtitle={`ID: ${risk.id.slice(0, 8)}... • Project: ${risk.project?.name || 'Unassigned'}`} 
      />

      <div className="p-6 space-y-6">
        <Link href="/risks" className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Risk Register
        </Link>

        {/* Risk Banner Header */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono bg-slate-800 text-slate-200 px-2 py-0.5 rounded border border-slate-700">
                  {risk.project?.name}
                </span>
                <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                  {risk.category}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded font-mono bg-slate-800 text-slate-300 border border-slate-700">
                  Status: {risk.status}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white tracking-tight">{risk.title}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{risk.description || 'No detailed risk description recorded.'}</p>
            </div>

            {/* Score Display Card */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 text-center shrink-0 flex flex-col items-center justify-center min-w-[180px]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Calculated Severity Score</div>
              <div className={`text-3xl font-bold font-mono mt-1 ${tierColor}`}>
                {risk.severityScore} <span className="text-xs text-slate-500 font-sans">/ 100</span>
              </div>
              <div className={`text-[10px] font-medium uppercase mt-1.5 px-2 py-0.5 rounded ${tierBadge}`}>
                {risk.severityTier} Tier (P: {risk.probability}, I: {risk.impact})
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Strategies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Preventative Mitigation Strategy
            </h3>
            <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-lg border border-slate-800/80 min-h-[90px]">
              {risk.mitigationStrategy || 'No preventative mitigation steps recorded for this risk.'}
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Emergency Contingency Protocol
            </h3>
            <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-lg border border-slate-800/80 min-h-[90px]">
              {risk.contingencyPlan || 'No emergency contingency plan recorded for this risk.'}
            </div>
          </div>
        </div>
      </div>
    </AppLayoutWrapper>
  );
}
