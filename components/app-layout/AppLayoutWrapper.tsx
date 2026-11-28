'use client';

import React from 'react';
import { AppSidebar } from './AppSidebar';

interface AppLayoutWrapperProps {
  children: React.ReactNode;
}

export function AppLayoutWrapper({ children }: AppLayoutWrapperProps) {
  return (
    <div className="flex min-h-screen bg-[#030d18] text-white font-sans selection:bg-[#4cd7f6] selection:text-[#051424]">
      <AppSidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
