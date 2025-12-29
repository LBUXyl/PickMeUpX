'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useYear } from './YearContext';

export interface Company {
  id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  createdAt: string;
  isActive: boolean;
}

interface CompanyContextType {
  companies: Company[];
  currentCompany: Company | null;
  setCurrentCompany: (company: Company) => void;
  addCompany: (company: Omit<Company, 'id' | 'createdAt'>) => void;
  updateCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

// Default company for initial setup
const defaultCompanies: Company[] = [
  {
    id: 'default-company',
    name: 'Default Childcare Center',
    description: 'Main childcare center',
    createdAt: new Date().toISOString(),
    isActive: true,
  }
];

export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const { setCurrentCompanyId } = useYear();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompany, setCurrentCompanyState] = useState<Company | null>(null);

  useEffect(() => {
    // Load companies from localStorage
    const stored = localStorage.getItem('companies');
    if (stored) {
      const parsedCompanies = JSON.parse(stored);
      setCompanies(parsedCompanies);
      
      // Set current company from stored preference or first active
      const storedCurrentId = localStorage.getItem('currentCompanyId');
      const currentCo = storedCurrentId 
        ? parsedCompanies.find((c: Company) => c.id === storedCurrentId)
        : parsedCompanies.find((c: Company) => c.isActive) || parsedCompanies[0];
      setCurrentCompanyState(currentCo || null);
      if (currentCo) {
        setCurrentCompanyId(currentCo.id);
      }
    } else {
      // Initialize with default company
      localStorage.setItem('companies', JSON.stringify(defaultCompanies));
      setCompanies(defaultCompanies);
      setCurrentCompanyState(defaultCompanies[0]);
      setCurrentCompanyId('default-company');
    }
  }, [setCurrentCompanyId]);

  const setCurrentCompany = (company: Company) => {
    setCurrentCompanyState(company);
    localStorage.setItem('currentCompanyId', company.id);
    setCurrentCompanyId(company.id);
  };

  const addCompany = (company: Omit<Company, 'id' | 'createdAt'>) => {
    const newCompany: Company = {
      ...company,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const updatedCompanies = [...companies, newCompany];
    setCompanies(updatedCompanies);
    localStorage.setItem('companies', JSON.stringify(updatedCompanies));
  };

  const updateCompany = (id: string, updates: Partial<Company>) => {
    const updatedCompanies = companies.map(c => 
      c.id === id ? { ...c, ...updates } : c
    );
    setCompanies(updatedCompanies);
    localStorage.setItem('companies', JSON.stringify(updatedCompanies));
    
    // Update current company if it was the one being updated
    if (currentCompany?.id === id) {
      setCurrentCompanyState({ ...currentCompany, ...updates });
    }
  };

  const deleteCompany = (id: string) => {
    const updatedCompanies = companies.filter(c => c.id !== id);
    setCompanies(updatedCompanies);
    localStorage.setItem('companies', JSON.stringify(updatedCompanies));
    
    if (currentCompany?.id === id) {
      const newCurrent = updatedCompanies[0] || null;
      setCurrentCompanyState(newCurrent);
      if (newCurrent) {
        localStorage.setItem('currentCompanyId', newCurrent.id);
      } else {
        localStorage.removeItem('currentCompanyId');
      }
    }
  };

  return (
    <CompanyContext.Provider value={{ 
      companies, 
      currentCompany, 
      setCurrentCompany, 
      addCompany, 
      updateCompany, 
      deleteCompany 
    }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (context === undefined) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
}
