'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Package, Calendar, FileText, ClipboardList, Building2, MapPin, GraduationCap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { currentYear } = useYear();
  const [stats, setStats] = useState({
    totalStudents: 0,
    activePackages: 0,
    totalGuardians: 0,
    purchasedPackages: 0
  });

  useEffect(() => {
    loadStats();
  }, [currentYear]);

  const loadStats = () => {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const packages = JSON.parse(localStorage.getItem('packages') || '[]');
    const guardians = JSON.parse(localStorage.getItem('guardians') || '[]');
    const purchases = JSON.parse(localStorage.getItem('purchasedPackages') || '[]');

    const filteredStudents = currentYear
      ? students.filter((s: any) => s.yearId === currentYear.id)
      : students;
    
    const filteredPackages = currentYear
      ? packages.filter((p: any) => p.yearId === currentYear.id)
      : packages;

    const filteredPurchases = currentYear
      ? purchases.filter((p: any) => p.yearId === currentYear.id)
      : purchases;

    setStats({
      totalStudents: filteredStudents.length,
      activePackages: filteredPackages.length,
      totalGuardians: guardians.length,
      purchasedPackages: filteredPurchases.length
    });
  };

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8 animate-fade-in-down">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Manage childcare operations for {currentYear?.name}
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 mb-12">
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Students
                  </CardTitle>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bricolage font-extrabold">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enrolled this year
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Active Packages
                  </CardTitle>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bricolage font-extrabold">{stats.activePackages}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Available for purchase
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Purchases
                  </CardTitle>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bricolage font-extrabold">{stats.purchasedPackages}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Packages sold
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Guardians
                  </CardTitle>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bricolage font-extrabold">{stats.totalGuardians}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Registered contacts
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <h2 className="text-2xl font-bricolage font-extrabold mb-6">Quick Actions</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/packages')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Manage Packages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Create, edit, and manage childcare packages
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/years')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <Calendar className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Manage Years</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Configure academic years and active periods
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/students')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">View Students</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Review student enrollments and details
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/clubs')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Manage Clubs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Create and manage club organizations
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/consent-forms')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Consent Forms</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Create and manage consent forms for parents
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/attendance')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <ClipboardList className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Attendance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Track and manage daily student attendance
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/classes')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Manage Classes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Create and organize classes by age group
                    </p>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group" onClick={() => router.push('/admin/locations')}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="font-bricolage">Manage Locations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Configure physical locations within clubs
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
