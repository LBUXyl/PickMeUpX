'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Year {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  companyId: string;
}

interface YearContextType {
  years: Year[];
  currentYear: Year | null;
  showAllYears: boolean;
  currentCompanyId: string | null;
  setCurrentCompanyId: (id: string | null) => void;
  setCurrentYear: (year: Year | null) => void;
  setShowAllYears: (show: boolean) => void;
  addYear: (year: Omit<Year, 'id'>) => string;
  updateYear: (id: string, year: Partial<Year>) => void;
  deleteYear: (id: string) => void;
}

const YearContext = createContext<YearContextType | undefined>(undefined);

export function YearProvider({ children }: { children: React.ReactNode }) {
  const [currentCompanyId, setCurrentCompanyId] = useState<string | null>(null);
  const [allYears, setAllYears] = useState<Year[]>([]);
  const [years, setYears] = useState<Year[]>([]);
  const [currentYear, setCurrentYearState] = useState<Year | null>(null);
  const [showAllYears, setShowAllYearsState] = useState<boolean>(false);

  // Load all years from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('years');
    if (stored) {
      setAllYears(JSON.parse(stored));
    } else {
      // Initialize with default years for the default company
      const defaultYears: Year[] = [
        {
          id: '2024',
          name: 'Year 2024',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          isActive: false,
          companyId: 'default-company'
        },
        {
          id: '2025',
          name: 'Year 2025',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
          isActive: true,
          companyId: 'default-company'
        }
      ];
      localStorage.setItem('years', JSON.stringify(defaultYears));
      setAllYears(defaultYears);
    }
  }, []);

  // Load currentCompanyId from localStorage on mount
  useEffect(() => {
    const storedId = localStorage.getItem('currentCompanyId');
    if (storedId) {
      setCurrentCompanyId(storedId);
    } else {
      // Check if default company exists
      const companiesStored = localStorage.getItem('companies');
      if (companiesStored) {
        const companies = JSON.parse(companiesStored);
        if (companies.length > 0) {
          setCurrentCompanyId(companies[0].id);
        }
      } else {
        setCurrentCompanyId('default-company');
      }
    }
  }, []);

  // Filter years by current company
  useEffect(() => {
    if (currentCompanyId) {
      const companyYears = allYears.filter(y => y.companyId === currentCompanyId);
      setYears(companyYears);
      
      // Set current year for this company
      const activeYear = companyYears.find(y => y.isActive) || companyYears[0] || null;
      setCurrentYearState(activeYear);
    } else {
      setYears([]);
      setCurrentYearState(null);
    }
  }, [currentCompanyId, allYears]);

  const setCurrentYear = (year: Year | null) => {
    setCurrentYearState(year);
    if (year) {
      setShowAllYearsState(false);
    }
  };

  const setShowAllYears = (show: boolean) => {
    setShowAllYearsState(show);
    if (show) {
      setCurrentYearState(null);
    } else {
      // Restore to the active year when disabling "all years"
      const companyYears = allYears.filter(y => y.companyId === currentCompanyId);
      const activeYear = companyYears.find(y => y.isActive) || companyYears[0] || null;
      setCurrentYearState(activeYear);
    }
  };

  const addYear = (year: Omit<Year, 'id'>): string => {
    if (!currentCompanyId) return '';
    
    const newYearId = Date.now().toString();
    const newYear: Year = {
      ...year,
      id: newYearId,
      companyId: currentCompanyId
    };
    const updatedAllYears = [...allYears, newYear];
    setAllYears(updatedAllYears);
    localStorage.setItem('years', JSON.stringify(updatedAllYears));
    return newYearId;
  };

  const updateYear = (id: string, updates: Partial<Year>) => {
    const updatedAllYears = allYears.map(y => {
      if (y.id === id) {
        const updated = { ...y, ...updates };
        return updated;
      }
      // Deactivate other years in the same company if this one is being set to active
      if (updates.isActive && y.companyId === currentCompanyId) {
        return { ...y, isActive: false };
      }
      return y;
    });
    
    setAllYears(updatedAllYears);
    localStorage.setItem('years', JSON.stringify(updatedAllYears));
    
    // Update current year if the active year changed
    if (updates.isActive) {
      const updatedYear = allYears.find(y => y.id === id);
      if (updatedYear) {
        setCurrentYear({ ...updatedYear, ...updates });
      }
    }
  };

  const deleteYear = (id: string) => {
    const updatedAllYears = allYears.filter(y => y.id !== id);
    setAllYears(updatedAllYears);
    localStorage.setItem('years', JSON.stringify(updatedAllYears));
    
    if (currentYear?.id === id) {
      const companyYears = updatedAllYears.filter(y => y.companyId === currentCompanyId);
      setCurrentYearState(companyYears[0] || null);
    }
  };

  return (
    <YearContext.Provider value={{ years, currentYear, showAllYears, currentCompanyId, setCurrentCompanyId, setCurrentYear, setShowAllYears, addYear, updateYear, deleteYear }}>
      {children}
    </YearContext.Provider>
  );
}

export function useYear() {
  const context = useContext(YearContext);
  if (context === undefined) {
    throw new Error('useYear must be used within a YearProvider');
  }
  return context;
}
