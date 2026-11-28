'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayoutWrapper } from '@/components/app-layout/AppLayoutWrapper';
import { AppHeader } from '@/components/app-layout/AppHeader';
import { FileText, Printer, FolderKanban, ShieldAlert, RefreshCw, AlertTriangle } from 'lucide-react';

export default function ReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/reports');
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }
      const data = await res.json();
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'Unable to generate report output');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <AppLayoutWrapper>
      <AppHeader 
        title="Project Risk & Health Summary Reports" 
        subtitle="Executive project status export and risk assessment report"
        actionLabel="Print / Export PDF"
        actionIcon={Printer}
        onActionClick={handlePrint}
      />

      <div className="p-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 space-y-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-mono">Compiling executive portfolio report...</p>
          </div>
        ) : error || !report ? (
          <div className="p-8 max-w-md mx-auto my-16 text-center bg-slate-900/60 border border-slate-800 rounded-xl space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h2 className="text-base font-semibold text-white">Report Generation Unavailable</h2>
            <p className="text-xs text-slate-400">{error || 'Unable to compile report telemetry at this time.'}</p>
            <div className="pt-2">
              <button
                onClick={fetchReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry Report
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-8 space-y-8 print:bg-white print:text-black print:border-none print:shadow-none">
            {/* Report Header */}
            <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:border-slate-300">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight print:text-black">ProjectPulse Executive Portfolio Audit</h2>
                <p className="text-xs text-slate-400 mt-1 print:text-slate-600">Generated: {new Date(report.generatedAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded border border-slate-700 print:border-slate-300 print:bg-slate-100 print:text-slate-800 font-medium">
                  CPSC 8820 Academic Release
                </span>
              </div>
            </div>

            {/* Overall Metrics Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 text-center print:bg-slate-50 print:border-slate-200">
                <div className="text-xs text-slate-400 print:text-slate-600">Total Projects</div>
                <div className="text-2xl font-bold font-mono text-white mt-1 print:text-black">{report.projectCount}</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 text-center print:bg-slate-50 print:border-slate-200">
                <div className="text-xs text-slate-400 print:text-slate-600">Average Health</div>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1 print:text-emerald-700">{report.overallMetrics?.averageProjectHealth}%</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 text-center print:bg-slate-50 print:border-slate-200">
                <div className="text-xs text-slate-400 print:text-slate-600">Logged Risks</div>
                <div className="text-2xl font-bold font-mono text-amber-400 mt-1 print:text-amber-700">{report.overallMetrics?.totalRisks}</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-4 text-center print:bg-slate-50 print:border-slate-200">
                <div className="text-xs text-slate-400 print:text-slate-600">Critical Risks</div>
                <div className="text-2xl font-bold font-mono text-red-400 mt-1 print:text-red-700">{report.overallMetrics?.criticalRisks}</div>
              </div>
            </div>

            {/* Per-Project Detailed Table */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2 print:text-black">
                <FolderKanban className="w-4 h-4 text-indigo-400 print:text-black" /> Portfolio Breakdown
              </h3>

              <div className="overflow-x-auto border border-slate-800 rounded-lg print:border-slate-300">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 print:bg-slate-100 print:text-slate-700 print:border-slate-300">
                    <tr>
                      <th className="p-3">Project</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Health</th>
                      <th className="p-3">Tasks (Comp/Total)</th>
                      <th className="p-3">Risks (Crit/Total)</th>
                      <th className="p-3">Top Risk Vector</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 print:divide-slate-200 print:text-slate-800">
                    {report.projects?.map((p: any) => (
                      <tr key={p.id} className="hover:bg-slate-950/50 print:hover:bg-transparent">
                        <td className="p-3 font-medium text-white print:text-black">{p.name}</td>
                        <td className="p-3 font-mono text-slate-400 print:text-slate-600">{p.status}</td>
                        <td className="p-3 font-mono font-semibold text-emerald-400 print:text-emerald-700">{p.healthScore}% ({p.healthStatus})</td>
                        <td className="p-3 font-mono">{p.completedTasks} / {p.totalTasks}</td>
                        <td className="p-3 font-mono text-amber-400 print:text-amber-700">{p.criticalRisks} / {p.totalRisks}</td>
                        <td className="p-3 text-slate-300 print:text-slate-700">
                          {p.topRisks?.[0]?.title || 'None registered'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Document Signature Footer */}
            <div className="pt-6 border-t border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row justify-between gap-2 print:border-slate-300 print:text-slate-600">
              <div>ProjectPulse Risk Register Report • Fall 2026 Academic Deliverable</div>
              <div>Authors: Ghouse Mohiuddin Mohammed & Muzammil Ullah Hussaini Syed</div>
            </div>
          </div>
        )}
      </div>
    </AppLayoutWrapper>
  );
}
