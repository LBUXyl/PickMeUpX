'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SidebarContextType {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  toggleCollapse: () => void;
  openMenuItems: string[];
  setOpenMenuItems: (items: string[]) => void;
  toggleMenuItem: (title: string) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openMenuItems, setOpenMenuItems] = useState<string[]>([]);

  // Load persisted state on mount
  useEffect(() => {
    const storedCollapsed = localStorage.getItem('sidebarCollapsed');
    const storedOpenItems = localStorage.getItem('sidebarOpenItems');
    
    if (storedCollapsed !== null) {
      setIsCollapsed(storedCollapsed === 'true');
    }
    if (storedOpenItems) {
      setOpenMenuItems(JSON.parse(storedOpenItems));
    }
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const newValue = !prev;
      localStorage.setItem('sidebarCollapsed', String(newValue));
      return newValue;
    });
  };

  const toggleMenuItem = (title: string) => {
    setOpenMenuItems(prev => {
      const newItems = prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title];
      localStorage.setItem('sidebarOpenItems', JSON.stringify(newItems));
      return newItems;
    });
  };

  return (
    <SidebarContext.Provider value={{ 
      isCollapsed, 
      setIsCollapsed, 
      toggleCollapse,
      openMenuItems,
      setOpenMenuItems,
      toggleMenuItem
    }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}
