'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/contexts/SidebarContext';

interface MainLayoutProps {
  children: ReactNode;
  className?: string;
}

export function MainLayout({ children, className }: MainLayoutProps) {
  const { isCollapsed } = useSidebar();

  return (
    <main 
      className={cn(
        "min-h-screen transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:pl-16" : "lg:pl-64",
        className
      )}
    >
      {children}
    </main>
  );
}
