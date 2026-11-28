'use client';

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { UserButton } from '@clerk/nextjs';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onActionClick?: () => void;
  actionLabel?: string;
  actionIcon?: React.ElementType;
}

export function AppHeader({ title, subtitle, onActionClick, actionLabel, actionIcon: ActionIcon }: AppHeaderProps) {
  const [activeUser, setActiveUser] = useState<string>('Ghouse Mohiuddin Mohammed');

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.name) setActiveUser(data.name);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="h-16 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-400 font-medium">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Telemetry Status Indicator (restrained, no pulsing dot) */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Risk Telemetry Active</span>
        </div>

        {/* Dynamic Action Button */}
        {actionLabel && onActionClick && (
          <button
            onClick={onActionClick}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 transition-colors shadow-sm"
          >
            {ActionIcon ? <ActionIcon className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{actionLabel}</span>
          </button>
        )}

        {/* User Session Profile Badge */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
          {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
            <UserButton afterSignOutUrl="/" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-200">
              {activeUser.charAt(0)}
            </div>
          )}
          <div className="hidden md:block text-left">
            <div className="text-xs font-medium text-slate-200 leading-tight">{activeUser}</div>
            <div className="text-[10px] text-slate-400 font-normal">Project Lead</div>
          </div>
        </div>
      </div>
    </header>
  );
}
