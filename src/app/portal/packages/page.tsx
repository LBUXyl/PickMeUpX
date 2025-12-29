'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Package, CheckCircle, Info, AlertTriangle, Building2, MapPin, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface PackageItem {
  id: string;
  itemName: string;
  quantity: string;
}

interface Club {
  id: string;
  name: string;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
}

type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
type PackageTypeMode = 'days_per_week' | 'package_days';

interface PackageDay {
  id: string;
  date: string;
  description?: string;
}

interface PackageType {
  id: string;
  name: string;
  price: number;
  description: string;
  yearId: string;
  clubId: string;
  locationId: string;
  items: PackageItem[];
  isFlexible: boolean;
  availableDays: DayOfWeek[];
  maxDays: number;
  packageType?: PackageTypeMode;
  specificDates?: PackageDay[];
}

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  yearId: string;
}

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
}

export default function PackagesPage() {
  const router = useRouter();
  const { currentYear } = useYear();
  const [packages, setPackages] = useState<PackageType[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PackageType | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [notifyMe, setNotifyMe] = useState(false);
  const [selectedClubId, setSelectedClubId] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([]);
  const [selectedSpecificDates, setSelectedSpecificDates] = useState<string[]>([]);

  useEffect(() => {
    loadPackages();
    loadClubs();
    loadLocations();
    loadStudents();
    loadGuardians();
  }, [currentYear]);

  const loadPackages = () => {
    const stored = localStorage.getItem('packages');
    if (stored) {
      const allPackages = JSON.parse(stored);
      const filtered = currentYear
        ? allPackages.filter((p: PackageType) => p.yearId === currentYear.id)
        : allPackages;
      setPackages(filtered);
    }
  };

  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      setClubs(JSON.parse(stored));
    }
  };

  const loadLocations = () => {
    const stored = localStorage.getItem('locations');
    if (stored) {
      setLocations(JSON.parse(stored));
    }
  };

  const loadStudents = () => {
    const stored = localStorage.getItem('students');
    if (stored) {
      const allStudents = JSON.parse(stored);
      const filtered = currentYear
        ? allStudents.filter((s: Student) => s.yearId === currentYear.id)
        : allStudents;
      setStudents(filtered);
    }
  };

  const loadGuardians = () => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      setGuardians(JSON.parse(stored));
    }
  };

  const getClubName = (clubId: string) => {
    return clubs.find(c => c.id === clubId)?.name || 'Unknown';
  };

  const getLocationName = (locationId: string) => {
    return locations.find(l => l.id === locationId)?.name || 'Unknown';
  };

  const canPurchase = students.length > 0 && guardians.length > 0;

  const filteredLocations = selectedClubId 
    ? locations.filter(l => l.clubId === selectedClubId)
    : [];

  const filteredPackages = packages.filter(pkg => {
    if (selectedClubId && pkg.clubId !== selectedClubId) return false;
    if (selectedLocationId && pkg.locationId !== selectedLocationId) return false;
    return true;
  });

  const handlePurchaseClick = (pkg: PackageType) => {
    if (!canPurchase) {
      toast.error('Please enroll at least one student and add a guardian before purchasing packages.');
      return;
    }
    setSelectedPackage(pkg);
    setSelectedStudentId('');
    setSelectedDays(pkg.isFlexible ? [] : [...(pkg.availableDays || [])]);
    setSelectedSpecificDates([]);
    setIsDialogOpen(true);
  };

  const toggleSelectedDay = (day: DayOfWeek) => {
    if (!selectedPackage) return;
    
    const maxDays = selectedPackage.maxDays || 5;
    
    if (selectedDays.includes(day)) {
      setSelectedDays(prev => prev.filter(d => d !== day));
    } else {
      if (selectedDays.length < maxDays) {
        setSelectedDays(prev => [...prev, day]);
      } else {
        toast.error(`Maximum ${maxDays} days allowed for this package`);
      }
    }
  };

  const toggleSelectedSpecificDate = (dateId: string) => {
    if (!selectedPackage) return;
    
    if (selectedSpecificDates.includes(dateId)) {
      setSelectedSpecificDates(prev => prev.filter(d => d !== dateId));
    } else {
      setSelectedSpecificDates(prev => [...prev, dateId]);
    }
  };

  const handleNotifyMe = () => {
    setNotifyMe(true);
    toast.success('We\'ll notify you when payment processing is available!');
  };

  const handleMockPurchase = () => {
    if (!selectedPackage) return;
    if (!selectedStudentId) {
      toast.error('Please select a student for this package');
      return;
    }
    
    const packageTypeMode = selectedPackage.packageType || 'days_per_week';
    
    if (packageTypeMode === 'days_per_week') {
      const maxDays = selectedPackage.maxDays || 5;
      if (selectedDays.length === 0) {
        toast.error('Please select the days for attendance');
        return;
      }
      if (selectedDays.length !== maxDays) {
        toast.error(`Please select exactly ${maxDays} day(s) for this ${maxDays}-day package`);
        return;
      }
    } else {
      // package_days mode
      const totalDates = selectedPackage.specificDates?.length || 0;
      if (selectedSpecificDates.length === 0) {
        toast.error('Please select at least one date for attendance');
        return;
      }
      if (selectedSpecificDates.length !== totalDates) {
        toast.error(`This package includes ${totalDates} date(s). Please confirm all dates.`);
        return;
      }
    }

    const student = students.find(s => s.id === selectedStudentId);
    
    const purchase = {
      id: Date.now().toString(),
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      studentId: selectedStudentId,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
      clubId: selectedPackage.clubId,
      locationId: selectedPackage.locationId,
      amount: selectedPackage.price,
      purchaseDate: new Date().toISOString(),
      yearId: currentYear?.id,
      selectedDays: packageTypeMode === 'days_per_week' ? selectedDays : [],
      selectedSpecificDates: packageTypeMode === 'package_days' ? selectedSpecificDates : [],
      packageType: packageTypeMode
    };

    const stored = localStorage.getItem('purchasedPackages');
    const purchases = stored ? JSON.parse(stored) : [];
    purchases.push(purchase);
    localStorage.setItem('purchasedPackages', JSON.stringify(purchases));

    toast.success(`Package purchased for ${student?.firstName}!`);
    setIsDialogOpen(false);
    setSelectedPackage(null);
    setSelectedStudentId('');
    setSelectedDays([]);
    setSelectedSpecificDates([]);
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">Childcare Packages</h1>
              <p className="text-muted-foreground">
                Browse and purchase packages for {currentYear?.name}
              </p>
            </div>

            {/* Validation Warning */}
            {!canPurchase && (
              <Alert variant="destructive" className="mb-6">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Action Required</AlertTitle>
                <AlertDescription>
                  {students.length === 0 && guardians.length === 0 && (
                    <>You must enroll at least one student and add a guardian before purchasing packages.</>
                  )}
                  {students.length === 0 && guardians.length > 0 && (
                    <>You must enroll at least one student before purchasing packages.</>
                  )}
                  {students.length > 0 && guardians.length === 0 && (
                    <>You must add at least one guardian before purchasing packages.</>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Filters */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-bricolage">Filter Packages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Club</Label>
                    <Select value={selectedClubId || "all"} onValueChange={(v) => { setSelectedClubId(v === "all" ? "" : v); setSelectedLocationId(''); }}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Clubs" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Clubs</SelectItem>
                        {clubs.map((club) => (
                          <SelectItem key={club.id} value={club.id}>
                            {club.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Select 
                      value={selectedLocationId || "all"} 
                      onValueChange={(v) => setSelectedLocationId(v === "all" ? "" : v)}
                      disabled={!selectedClubId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={selectedClubId ? "All Locations" : "Select a club first"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {filteredLocations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {filteredPackages.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Packages Available</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    No packages have been created for the current year yet. Please check back later.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPackages.map((pkg) => (
                  <Card key={pkg.id} className="flex flex-col hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Package className="w-6 h-6 text-primary" />
                        </div>
                        <Badge className="bg-primary text-primary-foreground">
                          €{pkg.price}
                        </Badge>
                      </div>
                      <CardTitle className="font-bricolage">{pkg.name}</CardTitle>
                      <CardDescription>{pkg.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {getClubName(pkg.clubId)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {getLocationName(pkg.locationId)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm font-semibold mb-3">Includes:</p>
                        {pkg.items.map((item) => (
                          <div key={item.id} className="flex items-start text-sm">
                            <CheckCircle className="w-4 h-4 text-success mr-2 mt-0.5 flex-shrink-0" />
                            <span>{item.quantity} {item.itemName}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className="w-full rounded-full"
                        onClick={() => handlePurchaseClick(pkg)}
                        disabled={!canPurchase}
                      >
                        {canPurchase ? 'Purchase Package' : 'Complete Setup First'}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Modal */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle className="font-bricolage">Purchase Package</DialogTitle>
                <DialogDescription>
                  Review package details and complete your purchase
                </DialogDescription>
              </DialogHeader>

              {selectedPackage && (
                <div className="space-y-6 py-4">
                  {/* Student Selection */}
                  <div className="space-y-2">
                    <Label>Select Student for this Package</Label>
                    <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a student" />
                      </SelectTrigger>
                      <SelectContent>
                        {students.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.firstName} {student.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Days Selection - Only for days_per_week package type */}
                  {(!selectedPackage.packageType || selectedPackage.packageType === 'days_per_week') && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Select Attendance Days</Label>
                        <span className="text-xs text-muted-foreground">
                          {selectedDays.length}/{selectedPackage.maxDays || 5} days required
                        </span>
                      </div>
                      {selectedPackage.isFlexible ? (
                        <p className="text-xs text-muted-foreground mb-2">
                          This is a flexible package. Select exactly {selectedPackage.maxDays || 5} day(s) when your child will attend.
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mb-2">
                          Available days for this package are pre-set. Please select exactly {selectedPackage.maxDays || 5} day(s).
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        {(selectedPackage.isFlexible ? DAYS_OF_WEEK : (selectedPackage.availableDays || [])).map((day) => (
                          <Button
                            key={day}
                            type="button"
                            variant={selectedDays.includes(day) ? "default" : "outline"}
                            size="sm"
                            className="rounded-full"
                            onClick={() => toggleSelectedDay(day)}
                          >
                            <Calendar className="w-3 h-3 mr-1" />
                            {day}
                          </Button>
                        ))}
                      </div>
                      {selectedDays.length !== (selectedPackage.maxDays || 5) && (
                        <p className="text-xs text-destructive">
                          Please select exactly {selectedPackage.maxDays || 5} day(s). Currently selected: {selectedDays.length}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Specific Dates Selection - Only for package_days type */}
                  {selectedPackage.packageType === 'package_days' && selectedPackage.specificDates && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Confirm Attendance Dates</Label>
                        <span className="text-xs text-muted-foreground">
                          {selectedSpecificDates.length}/{selectedPackage.specificDates.length} dates confirmed
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        This package includes specific dates. Please confirm all dates below.
                      </p>
                      <div className="border rounded-lg divide-y max-h-48 overflow-y-auto">
                        {selectedPackage.specificDates.map((date) => (
                          <div 
                            key={date.id} 
                            className={`flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50 ${
                              selectedSpecificDates.includes(date.id) ? 'bg-primary/10' : ''
                            }`}
                            onClick={() => toggleSelectedSpecificDate(date.id)}
                          >
                            <div>
                              <span className="font-medium">
                                {new Date(date.date).toLocaleDateString('en-GB', { 
                                  weekday: 'short', 
                                  day: 'numeric', 
                                  month: 'short', 
                                  year: 'numeric' 
                                })}
                              </span>
                              {date.description && (
                                <span className="text-muted-foreground text-sm ml-2">
                                  - {date.description}
                                </span>
                              )}
                            </div>
                            <Checkbox 
                              checked={selectedSpecificDates.includes(date.id)}
                              onCheckedChange={() => toggleSelectedSpecificDate(date.id)}
                            />
                          </div>
                        ))}
                      </div>
                      {selectedSpecificDates.length !== selectedPackage.specificDates.length && (
                        <p className="text-xs text-destructive">
                          Please confirm all {selectedPackage.specificDates.length} dates to proceed.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-3">{selectedPackage.name}</h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {getClubName(selectedPackage.clubId)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {getLocationName(selectedPackage.locationId)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">
                        {selectedPackage.description}
                      </p>
                      <div className="space-y-2">
                        {selectedPackage.items.map((item) => (
                          <div key={item.id} className="flex items-start text-sm">
                            <CheckCircle className="w-4 h-4 text-success mr-2 mt-0.5" />
                            <span>{item.quantity} {item.itemName}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-muted/50 rounded-lg p-4">
                      <h4 className="font-semibold mb-4">Price Breakdown</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Package Price</span>
                          <span>€{selectedPackage.price}</span>
                        </div>
                        <div className="border-t border-border pt-2 mt-2">
                          <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>€{selectedPackage.price}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Payment integration is coming soon. For now, you can mock the purchase to test the workflow.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              <DialogFooter className="flex-col sm:flex-row gap-2">
                {!notifyMe ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={handleNotifyMe}
                      className="rounded-full"
                    >
                      Notify Me When Available
                    </Button>
                    <Button
                      onClick={handleMockPurchase}
                      className="rounded-full"
                    >
                      Mock Purchase (Test)
                    </Button>
                  </>
                ) : (
                  <div className="text-center w-full py-2">
                    <CheckCircle className="w-12 h-12 text-success mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      We'll email you when payment processing is live!
                    </p>
                  </div>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
