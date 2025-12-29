'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { TimelineProgress, TimelineStep } from '@/components/portal/TimelineProgress';
import { ActionCard } from '@/components/portal/ActionCard';
import { Users, UserPlus, Package, Clock, FileText } from 'lucide-react';

export default function ParentPortalPage() {
  const router = useRouter();
  const [students, setStudents] = useState<any[]>([]);
  const [guardians, setGuardians] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [extraHours, setExtraHours] = useState<any[]>([]);
  const [consentFormsStatus, setConsentFormsStatus] = useState<{ total: number; signed: number }>({ total: 0, signed: 0 });

  // Load data from localStorage
  useEffect(() => {
    const loadedStudents = JSON.parse(localStorage.getItem('students') || '[]');
    const loadedGuardians = JSON.parse(localStorage.getItem('guardians') || '[]');
    const loadedPackages = JSON.parse(localStorage.getItem('purchasedPackages') || '[]');
    const loadedHours = JSON.parse(localStorage.getItem('extraHours') || '[]');

    setStudents(loadedStudents);
    setGuardians(loadedGuardians);
    setPackages(loadedPackages);
    setExtraHours(loadedHours);

    // Load consent forms status
    const consentForms = JSON.parse(localStorage.getItem('consentForms') || '[]');
    const signedForms = JSON.parse(localStorage.getItem('signedConsentForms') || '[]');
    const purchasedPackageIds = loadedPackages.map((p: any) => p.packageId);
    
    const relevantForms = consentForms.filter((form: any) => {
      if (!form.isActive) return false;
      if (!form.linkedPackages || form.linkedPackages.length === 0) return form.isRequired;
      return form.linkedPackages.some((pkgId: string) => purchasedPackageIds.includes(pkgId));
    });
    
    const signedCount = relevantForms.filter((f: any) => 
      signedForms.some((sf: any) => sf.formId === f.id)
    ).length;
    
    setConsentFormsStatus({ total: relevantForms.length, signed: signedCount });
  }, []);

  const allConsentFormsSigned = consentFormsStatus.total === 0 || consentFormsStatus.signed === consentFormsStatus.total;

  const steps: TimelineStep[] = [
    {
      id: 'students',
      title: 'Enroll Students',
      description: 'Add student information',
      completed: students.length > 0,
    },
    {
      id: 'guardians',
      title: 'Add Guardians',
      description: 'Register guardian details',
      completed: guardians.length > 0,
    },
    {
      id: 'package',
      title: 'Purchase Package',
      description: 'Select care package',
      completed: packages.length > 0,
    },
    {
      id: 'consent',
      title: 'Consent Forms',
      description: 'Sign required forms',
      completed: allConsentFormsSigned && packages.length > 0,
    },
  ];

  const getStatus = (hasData: boolean, index: number): 'incomplete' | 'in-progress' | 'complete' => {
    if (hasData) return 'complete';
    const prevCompleted = index === 0 || steps[index - 1].completed;
    if (prevCompleted) return 'in-progress';
    return 'incomplete';
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="animate-fade-in-down">
              <TimelineProgress steps={steps} />
            </div>

            <div className="mt-16 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <h2 className="text-2xl font-bricolage font-extrabold mb-8">Quick Actions</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                <div className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                  <ActionCard
                    title="Manage Students"
                    description="Add or update student information, allergies, and enrollment details"
                    icon={Users}
                    status={getStatus(students.length > 0, 0)}
                    onClick={() => router.push('/portal/students')}
                  />
                </div>
                
                <div className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                  <ActionCard
                    title="Add Guardians"
                    description="Register authorized guardians and emergency contacts"
                    icon={UserPlus}
                    status={getStatus(guardians.length > 0, 1)}
                    onClick={() => router.push('/portal/guardians')}
                  />
                </div>
                
                <div className="animate-fade-in-up" style={{ animationDelay: '250ms' }}>
                  <ActionCard
                    title="View Packages"
                    description="Browse and purchase childcare packages for the current year"
                    icon={Package}
                    status={getStatus(packages.length > 0, 2)}
                    onClick={() => router.push('/portal/packages')}
                  />
                </div>
                
                <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                  <ActionCard
                    title="Extra Hours"
                    description="Purchase additional childcare hours as needed"
                    icon={Clock}
                    status={getStatus(extraHours.length > 0, 3)}
                    onClick={() => router.push('/portal/hours')}
                  />
                </div>

                <div className="animate-fade-in-up" style={{ animationDelay: '350ms' }}>
                  <ActionCard
                    title="Consent Forms"
                    description={consentFormsStatus.total > 0 
                      ? `${consentFormsStatus.signed}/${consentFormsStatus.total} forms signed`
                      : "Sign required consent forms"}
                    icon={FileText}
                    status={allConsentFormsSigned && packages.length > 0 ? 'complete' : packages.length > 0 && consentFormsStatus.total > 0 ? 'in-progress' : 'incomplete'}
                    onClick={() => router.push('/portal/consent-forms')}
                  />
                </div>
              </div>
            </div>

            {/* Welcome message for new users */}
            {students.length === 0 && (
              <div className="max-w-2xl mx-auto mt-16 text-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-border/50 hover:shadow-lg transition-shadow duration-300">
                  <h3 className="text-xl font-bricolage font-bold mb-4">
                    Welcome to Your Portal! 👋
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Get started by enrolling your first student. The timeline above will guide you through each step of the onboarding process.
                  </p>
                </div>
              </div>
            )}
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
