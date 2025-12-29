'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';
import { 
  Users, 
  Package, 
  DollarSign, 
  Calendar, 
  TrendingUp,
  Building2,
  MapPin,
  UserPlus,
  GraduationCap,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  yearId: string;
  companyId: string;
  classId?: string;
}

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyId: string;
}

interface Purchase {
  id: string;
  packageId: string;
  packageName: string;
  studentId: string;
  studentName: string;
  amount: number;
  purchaseDate: string;
  yearId: string;
  selectedDays?: string[];
}

interface Club {
  id: string;
  name: string;
  companyId: string;
}

interface Class {
  id: string;
  name: string;
  description: string;
  locationId: string;
  yearId: string;
  companyId: string;
  ageGroup: string;
  capacity: number;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
  companyId: string;
}

interface PackageType {
  id: string;
  name: string;
  price: number;
  yearId: string;
  companyId: string;
}

export default function AdminReportsPage() {
  const { currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [students, setStudents] = useState<Student[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [packages, setPackages] = useState<PackageType[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);

  useEffect(() => {
    loadData();
  }, [currentYear, currentCompany, showAllYears]);

  const loadData = () => {
    // Load students
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
      const allStudents = JSON.parse(storedStudents);
      setStudents(allStudents.filter((s: Student) => 
        (showAllYears || !currentYear || s.yearId === currentYear.id) &&
        (!currentCompany || s.companyId === currentCompany.id)
      ));
    }

    // Load guardians
    const storedGuardians = localStorage.getItem('guardians');
    if (storedGuardians) {
      const allGuardians = JSON.parse(storedGuardians);
      setGuardians(allGuardians.filter((g: Guardian) => 
        !currentCompany || g.companyId === currentCompany.id
      ));
    }

    // Load purchases
    const storedPurchases = localStorage.getItem('purchasedPackages');
    if (storedPurchases) {
      const allPurchases = JSON.parse(storedPurchases);
      setPurchases(allPurchases.filter((p: Purchase) => 
        showAllYears || !currentYear || p.yearId === currentYear.id
      ));
    }

    // Load clubs
    const storedClubs = localStorage.getItem('clubs');
    if (storedClubs) {
      const allClubs = JSON.parse(storedClubs);
      setClubs(allClubs.filter((c: Club) => 
        !currentCompany || c.companyId === currentCompany.id
      ));
    }

    // Load locations
    const storedLocations = localStorage.getItem('locations');
    if (storedLocations) {
      const allLocations = JSON.parse(storedLocations);
      setLocations(allLocations.filter((l: Location) => 
        !currentCompany || l.companyId === currentCompany.id
      ));
    }

    // Load classes
    const storedClasses = localStorage.getItem('classes');
    if (storedClasses) {
      const allClasses = JSON.parse(storedClasses);
      setClasses(allClasses.filter((c: Class) => 
        (showAllYears || !currentYear || c.yearId === currentYear.id) &&
        (!currentCompany || c.companyId === currentCompany.id)
      ));
    }

    // Load packages
    const storedPackages = localStorage.getItem('packages');
    if (storedPackages) {
      const allPackages = JSON.parse(storedPackages);
      setPackages(allPackages.filter((p: PackageType) => 
        (!currentYear || p.yearId === currentYear.id) &&
        (!currentCompany || p.companyId === currentCompany.id)
      ));
    }
  };

  // Calculate metrics
  const totalRevenue = purchases.reduce((sum, p) => sum + (p.amount || 0), 0);
  const avgPurchaseValue = purchases.length > 0 ? totalRevenue / purchases.length : 0;
  
  // Days distribution
  const daysDistribution = purchases.reduce((acc, p) => {
    if (p.selectedDays) {
      p.selectedDays.forEach(day => {
        acc[day] = (acc[day] || 0) + 1;
      });
    }
    return acc;
  }, {} as Record<string, number>);

  // Package popularity
  const packagePopularity = purchases.reduce((acc, p) => {
    acc[p.packageName] = (acc[p.packageName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedPackages = Object.entries(packagePopularity)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  // Monthly purchases
  const monthlyPurchases = purchases.reduce((acc, p) => {
    const month = new Date(p.purchaseDate).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">Reports & Analytics</h1>
              <p className="text-muted-foreground">
                Overview of key metrics for {currentYear?.name || 'all years'}
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Students
                  </CardTitle>
                  <GraduationCap className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage">{students.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">Enrolled this year</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Guardians
                  </CardTitle>
                  <UserPlus className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage">{guardians.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">Registered parents</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Revenue
                  </CardTitle>
                  <DollarSign className="w-5 h-5 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage">€{totalRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground mt-1">From {purchases.length} purchases</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Avg. Purchase
                  </CardTitle>
                  <TrendingUp className="w-5 h-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage">€{avgPurchaseValue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground mt-1">Per transaction</p>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5 max-w-2xl">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="classes">Classes</TabsTrigger>
                <TabsTrigger value="packages">Packages</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="organization">Organization</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Days Distribution Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Attendance by Day
                      </CardTitle>
                      <CardDescription>Most popular attendance days</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                          const count = daysDistribution[day] || 0;
                          const maxCount = Math.max(...Object.values(daysDistribution), 1);
                          const percentage = (count / maxCount) * 100;
                          
                          return (
                            <div key={day} className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>{day}</span>
                                <span className="font-medium">{count} students</span>
                              </div>
                              <div className="h-3 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-primary rounded-full transition-all duration-500"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Monthly Purchases */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage flex items-center gap-2">
                        <BarChart3 className="w-5 h-5" />
                        Monthly Purchases
                      </CardTitle>
                      <CardDescription>Purchase trends over time</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-end justify-between h-48 gap-2">
                        {Object.entries(monthlyPurchases).length > 0 ? (
                          Object.entries(monthlyPurchases).map(([month, count]) => {
                            const maxCount = Math.max(...Object.values(monthlyPurchases), 1);
                            const height = (count / maxCount) * 100;
                            
                            return (
                              <div key={month} className="flex flex-col items-center flex-1">
                                <div 
                                  className="w-full bg-primary/80 rounded-t-lg transition-all duration-500 hover:bg-primary"
                                  style={{ height: `${height}%`, minHeight: '20px' }}
                                />
                                <span className="text-xs mt-2 text-muted-foreground">{month}</span>
                                <span className="text-xs font-medium">{count}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="flex items-center justify-center w-full h-full text-muted-foreground">
                            No purchase data available
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="classes" className="space-y-6">
                {/* Class Monitoring Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Total Classes
                      </CardTitle>
                      <GraduationCap className="w-5 h-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage">{classes.length}</div>
                      <p className="text-xs text-muted-foreground mt-1">Active classes</p>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Over Capacity
                      </CardTitle>
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage text-destructive">
                        {classes.filter(c => {
                          const enrolledCount = students.filter(s => s.classId === c.id).length;
                          return enrolledCount > c.capacity;
                        }).length}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Classes exceeding capacity</p>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Available Spots
                      </CardTitle>
                      <CheckCircle className="w-5 h-5 text-success" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage text-success">
                        {classes.reduce((total, c) => {
                          const enrolledCount = students.filter(s => s.classId === c.id).length;
                          return total + Math.max(0, c.capacity - enrolledCount);
                        }, 0)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Total spots remaining</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Class Cards */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-bricolage flex items-center gap-2">
                      <GraduationCap className="w-5 h-5" />
                      Class Monitoring
                    </CardTitle>
                    <CardDescription>
                      Real-time enrollment status for each class
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {classes.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {classes.map((classItem) => {
                          const enrolledCount = students.filter(s => s.classId === classItem.id).length;
                          const isOverCapacity = enrolledCount > classItem.capacity;
                          const isFull = enrolledCount >= classItem.capacity;
                          const fillPercentage = Math.min((enrolledCount / classItem.capacity) * 100, 100);
                          const location = locations.find(l => l.id === classItem.locationId);
                          
                          return (
                            <Card 
                              key={classItem.id} 
                              className={`border-2 transition-all ${
                                isOverCapacity 
                                  ? 'border-destructive bg-destructive/5' 
                                  : isFull 
                                    ? 'border-warning bg-warning/5' 
                                    : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                  <CardTitle className="text-base font-bricolage">{classItem.name}</CardTitle>
                                  {isOverCapacity ? (
                                    <Badge variant="destructive" className="flex items-center gap-1">
                                      <AlertTriangle className="w-3 h-3" />
                                      Over Capacity
                                    </Badge>
                                  ) : isFull ? (
                                    <Badge variant="secondary" className="bg-warning text-warning-foreground">Full</Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-success border-success">Available</Badge>
                                  )}
                                </div>
                                {location && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {location.name}
                                  </p>
                                )}
                              </CardHeader>
                              <CardContent>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">Enrollment</span>
                                    <span className={`font-bold ${isOverCapacity ? 'text-destructive' : ''}`}>
                                      {enrolledCount} / {classItem.capacity}
                                    </span>
                                  </div>
                                  <Progress 
                                    value={fillPercentage} 
                                    className={`h-2 ${isOverCapacity ? '[&>div]:bg-destructive' : isFull ? '[&>div]:bg-warning' : ''}`}
                                  />
                                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{classItem.ageGroup || 'All ages'}</span>
                                    <span>
                                      {isOverCapacity 
                                        ? `${enrolledCount - classItem.capacity} over`
                                        : `${classItem.capacity - enrolledCount} spots left`
                                      }
                                    </span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground py-12">
                        <GraduationCap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No classes created yet</p>
                        <p className="text-sm mt-1">Create classes in the Organization menu to see monitoring data</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="packages" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Packages */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Popular Packages
                      </CardTitle>
                      <CardDescription>Most purchased packages</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {sortedPackages.length > 0 ? (
                          sortedPackages.map(([name, count], index) => (
                            <div key={name} className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">{name}</div>
                                <div className="text-sm text-muted-foreground">{count} purchases</div>
                              </div>
                              <div className="text-lg font-bold text-primary">{count}</div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center text-muted-foreground py-8">
                            No purchases yet
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Package Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Package Statistics
                      </CardTitle>
                      <CardDescription>Current package overview</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/50 rounded-lg text-center">
                          <div className="text-3xl font-bold font-bricolage text-primary">{packages.length}</div>
                          <div className="text-sm text-muted-foreground">Total Packages</div>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg text-center">
                          <div className="text-3xl font-bold font-bricolage text-primary">{purchases.length}</div>
                          <div className="text-sm text-muted-foreground">Total Sales</div>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg text-center col-span-2">
                          <div className="text-3xl font-bold font-bricolage text-success">€{totalRevenue.toFixed(2)}</div>
                          <div className="text-sm text-muted-foreground">Total Revenue</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="attendance" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                    const count = daysDistribution[day] || 0;
                    
                    return (
                      <Card key={day} className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-bricolage">{day}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                              <Users className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                              <div className="text-3xl font-bold">{count}</div>
                              <div className="text-sm text-muted-foreground">students</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="organization" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Clubs
                      </CardTitle>
                      <Building2 className="w-5 h-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage">{clubs.length}</div>
                      <p className="text-xs text-muted-foreground mt-1">Active clubs</p>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Locations
                      </CardTitle>
                      <MapPin className="w-5 h-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage">{locations.length}</div>
                      <p className="text-xs text-muted-foreground mt-1">Active locations</p>
                    </CardContent>
                  </Card>

                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Packages
                      </CardTitle>
                      <Package className="w-5 h-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold font-bricolage">{packages.length}</div>
                      <p className="text-xs text-muted-foreground mt-1">Available packages</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Clubs Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-bricolage">Clubs & Locations</CardTitle>
                    <CardDescription>Organization structure overview</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {clubs.length > 0 ? (
                        clubs.map((club) => {
                          const clubLocations = locations.filter(l => l.clubId === club.id);
                          return (
                            <div key={club.id} className="p-4 bg-muted/30 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Building2 className="w-5 h-5 text-primary" />
                                <span className="font-semibold">{club.name}</span>
                              </div>
                              <div className="ml-7 space-y-1">
                                {clubLocations.length > 0 ? (
                                  clubLocations.map((location) => (
                                    <div key={location.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                                      <MapPin className="w-3 h-3" />
                                      {location.name}
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-sm text-muted-foreground italic">No locations</div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          No clubs created yet
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
