'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Flag, 
  ShieldAlert, 
  Cpu, 
  FileText, 
  Globe, 
  Activity
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', href: '/projects', icon: FolderKanban },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Milestones', href: '/milestones', icon: Flag },
  { name: 'Risk Register', href: '/risks', icon: ShieldAlert },
  { name: 'AI Risk Assistant', href: '/ai-assistant', icon: Cpu, aiTag: true },
  { name: 'Health Reports', href: '/reports', icon: FileText },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-950/95 border-r border-slate-800/80 flex flex-col h-screen sticky top-0 shrink-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-white text-base tracking-tight leading-none flex items-center gap-2">
              ProjectPulse
              <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono border border-slate-700">v1.0</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">Risk & Portfolio Governance</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          Platform Workspace
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </div>
              {item.aiTag && (
                <span className="text-[10px] font-semibold bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800 font-mono">
                  AI
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          External & Info
        </div>
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-900/80 transition-colors"
        >
          <Globe className="w-4 h-4 text-slate-400" />
          <span>Landing Page</span>
        </Link>
      </nav>

      {/* Academic Project Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="text-xs font-semibold text-slate-300">CPSC 8820 Release</span>
        </div>
        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
          Ghouse Mohiuddin Mohammed & Muzammil Ullah Hussaini Syed
        </p>
      </div>
    </aside>
  );
}
