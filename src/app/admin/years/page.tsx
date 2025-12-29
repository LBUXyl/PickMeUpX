'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Calendar as CalendarIcon, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useYear, Year } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface Club {
  id: string;
  name: string;
  description: string;
  companyId: string;
  yearId: string;
  createdAt: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
}

interface Package {
  id: string;
  name: string;
  price: number;
  description: string;
  yearId: string;
  clubId: string;
  locationId: string;
  companyId: string;
  items: { id: string; itemName: string; quantity: number }[];
  packageType: 'days_per_week' | 'package_days';
  isFlexible: boolean;
  availableDays: string[];
  maxDays: number;
  specificDates: { id: string; date: string; description: string }[];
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
  createdAt: string;
}

export default function AdminYearsPage() {
  const router = useRouter();
  const { years, currentCompanyId, addYear, updateYear, deleteYear } = useYear();
  const { currentCompany } = useCompany();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copyFromYearId, setCopyFromYearId] = useState<string>('none');
  const [copyClasses, setCopyClasses] = useState(false);
  const [copyClubs, setCopyClubs] = useState(false);
  const [copyPackages, setCopyPackages] = useState(false);

  const copyDataFromYear = (sourceYearId: string, newYearId: string, newYearStartDate: string, newYearEndDate: string) => {
    // Calculate date offset between years
    const sourceYear = years.find(y => y.id === sourceYearId);
    if (!sourceYear) return;
    
    const sourceStart = new Date(sourceYear.startDate);
    const newStart = new Date(newYearStartDate);
    const dayOffset = Math.floor((newStart.getTime() - sourceStart.getTime()) / (1000 * 60 * 60 * 24));
    
    // Helper to offset dates
    const offsetDate = (dateStr: string): string => {
      const date = new Date(dateStr);
      date.setDate(date.getDate() + dayOffset);
      return date.toISOString().split('T')[0];
    };

    // Copy clubs
    if (copyClubs) {
      const storedClubs = localStorage.getItem('clubs');
      if (storedClubs) {
        const allClubs: Club[] = JSON.parse(storedClubs);
        const sourceClubs = allClubs.filter(c => c.yearId === sourceYearId && c.companyId === currentCompanyId);
        
        const clubIdMap: Record<string, string> = {};
        
        sourceClubs.forEach(club => {
          const newClubId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
          clubIdMap[club.id] = newClubId;
          
          const newClub: Club = {
            ...club,
            id: newClubId,
            yearId: newYearId,
            createdAt: new Date().toISOString(),
            startDate: club.startDate ? offsetDate(club.startDate) : undefined,
            endDate: club.endDate ? offsetDate(club.endDate) : undefined,
          };
          allClubs.push(newClub);
        });
        
        localStorage.setItem('clubs', JSON.stringify(allClubs));
        
        // Also copy locations for copied clubs
        const storedLocations = localStorage.getItem('locations');
        if (storedLocations) {
          const allLocations = JSON.parse(storedLocations);
          const locationIdMap: Record<string, string> = {};
          
          Object.keys(clubIdMap).forEach(oldClubId => {
            const clubLocations = allLocations.filter((l: { clubId: string }) => l.clubId === oldClubId);
            clubLocations.forEach((loc: { id: string; name: string; address: string; companyId: string; clubId: string }) => {
              const newLocId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
              locationIdMap[loc.id] = newLocId;
              
              allLocations.push({
                ...loc,
                id: newLocId,
                clubId: clubIdMap[oldClubId],
              });
            });
          });
          
          localStorage.setItem('locations', JSON.stringify(allLocations));
          
          // Copy classes if selected
          if (copyClasses) {
            const storedClasses = localStorage.getItem('classes');
            if (storedClasses) {
              const allClasses: Class[] = JSON.parse(storedClasses);
              const sourceClasses = allClasses.filter(c => 
                c.yearId === sourceYearId && 
                c.companyId === currentCompanyId
              );
              
              sourceClasses.forEach(cls => {
                const newClassId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
                
                const newClass: Class = {
                  ...cls,
                  id: newClassId,
                  yearId: newYearId,
                  locationId: locationIdMap[cls.locationId] || cls.locationId,
                  createdAt: new Date().toISOString(),
                };
                allClasses.push(newClass);
              });
              
              localStorage.setItem('classes', JSON.stringify(allClasses));
            }
          }
          
          // Copy packages if selected
          if (copyPackages) {
            const storedPackages = localStorage.getItem('packages');
            if (storedPackages) {
              const allPackages: Package[] = JSON.parse(storedPackages);
              const sourcePackages = allPackages.filter(p => 
                p.yearId === sourceYearId && 
                p.companyId === currentCompanyId
              );
              
              sourcePackages.forEach(pkg => {
                const newPkgId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
                
                const newPackage: Package = {
                  ...pkg,
                  id: newPkgId,
                  yearId: newYearId,
                  clubId: clubIdMap[pkg.clubId] || pkg.clubId,
                  locationId: locationIdMap[pkg.locationId] || pkg.locationId,
                  items: pkg.items.map(item => ({
                    ...item,
                    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
                  })),
                  specificDates: pkg.specificDates ? pkg.specificDates.map(sd => ({
                    ...sd,
                    id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
                    date: offsetDate(sd.date),
                  })) : [],
                };
                allPackages.push(newPackage);
              });
              
              localStorage.setItem('packages', JSON.stringify(allPackages));
            }
          }
        }
      }
    } else if (copyPackages || copyClasses) {
      // If only copying packages/classes without clubs, just copy with same club/location IDs
      const storedLocations = localStorage.getItem('locations');
      const locationIdMap: Record<string, string> = {};
      
      if (copyClasses) {
        const storedClasses = localStorage.getItem('classes');
        if (storedClasses) {
          const allClasses: Class[] = JSON.parse(storedClasses);
          const sourceClasses = allClasses.filter(c => 
            c.yearId === sourceYearId && 
            c.companyId === currentCompanyId
          );
          
          sourceClasses.forEach(cls => {
            const newClassId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
            
            const newClass: Class = {
              ...cls,
              id: newClassId,
              yearId: newYearId,
              createdAt: new Date().toISOString(),
            };
            allClasses.push(newClass);
          });
          
          localStorage.setItem('classes', JSON.stringify(allClasses));
        }
      }
      
      if (copyPackages) {
        const storedPackages = localStorage.getItem('packages');
        if (storedPackages) {
          const allPackages: Package[] = JSON.parse(storedPackages);
          const sourcePackages = allPackages.filter(p => 
            p.yearId === sourceYearId && 
            p.companyId === currentCompanyId
          );
          
          sourcePackages.forEach(pkg => {
            const newPkgId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
            
            const newPackage: Package = {
              ...pkg,
              id: newPkgId,
              yearId: newYearId,
              items: pkg.items.map(item => ({
                ...item,
                id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
              })),
              specificDates: pkg.specificDates ? pkg.specificDates.map(sd => ({
                ...sd,
                id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
                date: offsetDate(sd.date),
              })) : [],
            };
            allPackages.push(newPackage);
          });
          
          localStorage.setItem('packages', JSON.stringify(allPackages));
        }
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!currentCompanyId) {
      toast.error('Please select a company first');
      return;
    }
    
    const formData = new FormData(e.currentTarget);
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    
    const year: Omit<Year, 'id'> = {
      name: formData.get('name') as string,
      startDate,
      endDate,
      isActive: false,
      companyId: currentCompanyId,
    };

    const newYearId = addYear(year);
    
    // Copy data from selected year if any
    if (copyFromYearId && copyFromYearId !== 'none' && (copyClubs || copyPackages || copyClasses)) {
      copyDataFromYear(copyFromYearId, newYearId, startDate, endDate);
      const copiedItems = [
        copyClubs ? 'clubs' : '',
        copyClasses ? 'classes' : '',
        copyPackages ? 'packages' : '',
      ].filter(Boolean).join(', ');
      toast.success(`Year created with ${copiedItems} copied`);
    } else {
      toast.success('Year created successfully');
    }
    
    // Reset form state
    setCopyFromYearId('none');
    setCopyClasses(false);
    setCopyClubs(false);
    setCopyPackages(false);
    setIsDialogOpen(false);
  };

  const handleToggleActive = (yearId: string, currentActive: boolean) => {
    updateYear(yearId, { isActive: !currentActive });
    toast.success(`Year ${!currentActive ? 'activated' : 'deactivated'}`);
  };

  const handleDelete = (yearId: string) => {
    deleteYear(yearId);
    toast.success('Year deleted');
  };

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Manage Years</h1>
                <p className="text-muted-foreground">
                  Configure academic years and set the active period
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Year
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">Create New Year</DialogTitle>
                      <DialogDescription>
                        Add a new academic year to the system
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Year Name</Label>
                        <Input
                          id="name"
                          name="name"
                          placeholder="e.g., Year 2025"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="startDate">Start Date</Label>
                          <Input
                            id="startDate"
                            name="startDate"
                            type="date"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="endDate">End Date</Label>
                          <Input
                            id="endDate"
                            name="endDate"
                            type="date"
                            required
                          />
                        </div>
                      </div>

                      {years.length > 0 && (
                        <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                          <h4 className="font-medium text-sm text-primary flex items-center gap-2">
                            <Copy className="w-4 h-4" />
                            Copy from Existing Year
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            Optionally copy clubs and packages from an existing year. Dates will be adjusted automatically.
                          </p>
                          
                          <div className="space-y-2">
                            <Label htmlFor="copyFromYear">Source Year</Label>
                            <Select value={copyFromYearId} onValueChange={setCopyFromYearId}>
                              <SelectTrigger>
                                <SelectValue placeholder="None" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">None</SelectItem>
                                {years.map((year) => (
                                  <SelectItem key={year.id} value={year.id}>
                                    {year.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {copyFromYearId && copyFromYearId !== 'none' && (
                            <div className="pt-2 flex items-center gap-6">
                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id="copyClasses" 
                                  checked={copyClasses}
                                  onCheckedChange={(checked) => setCopyClasses(checked === true)}
                                />
                                <Label htmlFor="copyClasses" className="text-sm cursor-pointer">
                                  Classes
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id="copyClubs" 
                                  checked={copyClubs}
                                  onCheckedChange={(checked) => setCopyClubs(checked === true)}
                                />
                                <Label htmlFor="copyClubs" className="text-sm cursor-pointer">
                                  Clubs
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox 
                                  id="copyPackages" 
                                  checked={copyPackages}
                                  onCheckedChange={(checked) => setCopyPackages(checked === true)}
                                />
                                <Label htmlFor="copyPackages" className="text-sm cursor-pointer">
                                  Packages
                                </Label>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        Create Year
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {years.map((year) => (
                <Card key={year.id} className={year.isActive ? 'border-primary border-2' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <CalendarIcon className="w-6 h-6 text-primary" />
                      </div>
                      {year.isActive && (
                        <Badge className="bg-success text-success-foreground">Active</Badge>
                      )}
                    </div>
                    <CardTitle className="font-bricolage">{year.name}</CardTitle>
                    <CardDescription className="font-jetbrains text-xs">
                      {new Date(year.startDate).toLocaleDateString()} - {new Date(year.endDate).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`active-${year.id}`}
                        checked={year.isActive}
                        onCheckedChange={() => handleToggleActive(year.id, year.isActive)}
                      />
                      <Label htmlFor={`active-${year.id}`} className="cursor-pointer">
                        Set as active year
                      </Label>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(year.id)}
                      disabled={year.isActive}
                      className="w-full"
                    >
                      Delete Year
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {years.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Years Configured</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-6">
                    Create your first academic year to begin managing the system
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
