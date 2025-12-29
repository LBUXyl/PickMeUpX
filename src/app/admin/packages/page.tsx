'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, ArrowLeft, ArrowRight, X, Calendar, AlertTriangle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface Club {
  id: string;
  name: string;
  companyId: string;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
  companyId: string;
}

interface PackageItem {
  id: string;
  itemName: string;
  quantity: string;
}

type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
type PackageType = 'days_per_week' | 'package_days';

interface PackageDay {
  id: string;
  date: string;
  description?: string;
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
  items: PackageItem[];
  isFlexible: boolean;
  availableDays: DayOfWeek[];
  maxDays: number;
  packageType: PackageType;
  specificDates?: PackageDay[];
}

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function AdminPackagesPage() {
  const router = useRouter();
  const { years, currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [packages, setPackages] = useState<Package[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  
  // Form state
  const [packageName, setPackageName] = useState('');
  const [packagePrice, setPackagePrice] = useState('');
  const [packageDescription, setPackageDescription] = useState('');
  const [selectedYearId, setSelectedYearId] = useState('');
  const [selectedClubId, setSelectedClubId] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [items, setItems] = useState<PackageItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState('');
  const [isFlexible, setIsFlexible] = useState(false);
  const [availableDays, setAvailableDays] = useState<DayOfWeek[]>([]);
  const [maxDays, setMaxDays] = useState(5);
  const [packageType, setPackageType] = useState<PackageType>('days_per_week');
  const [specificDates, setSpecificDates] = useState<PackageDay[]>([]);
  const [newDateInput, setNewDateInput] = useState('');
  const [newDateDescription, setNewDateDescription] = useState('');
  const [showWeekendWarning, setShowWeekendWarning] = useState(false);

  useEffect(() => {
    loadPackages();
    loadClubs();
    loadLocations();
  }, [currentYear, currentCompany, showAllYears]);

  useEffect(() => {
    if (currentYear) {
      setSelectedYearId(currentYear.id);
    }
  }, [currentYear]);

  useEffect(() => {
    if (selectedClubId) {
      setFilteredLocations(locations.filter(l => l.clubId === selectedClubId));
      setSelectedLocationId('');
    } else {
      setFilteredLocations([]);
    }
  }, [selectedClubId, locations]);

  const loadPackages = () => {
    const stored = localStorage.getItem('packages');
    if (stored) {
      const allPackages = JSON.parse(stored);
      const filtered = allPackages.filter((p: Package) => {
        const matchesCompany = currentCompany ? p.companyId === currentCompany.id : true;
        
        // If showing all years, include all packages
        if (showAllYears) return matchesCompany;
        
        // If no current year, include all
        if (!currentYear) return matchesCompany;
        
        // Check if package's year matches current year
        const matchesYearId = p.yearId === currentYear.id;
        if (!matchesYearId) return false;
        
        // For package_days type, check if any specific dates fall within year range
        if (p.packageType === 'package_days' && p.specificDates && p.specificDates.length > 0) {
          const yearStart = new Date(currentYear.startDate);
          const yearEnd = new Date(currentYear.endDate);
          yearStart.setHours(0, 0, 0, 0);
          yearEnd.setHours(23, 59, 59, 999);
          
          const hasValidDates = p.specificDates.some((d: { date: string }) => {
            const pkgDate = new Date(d.date);
            return pkgDate >= yearStart && pkgDate <= yearEnd;
          });
          
          return matchesCompany && hasValidDates;
        }
        
        return matchesCompany && matchesYearId;
      });
      setPackages(filtered);
    }
  };

  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      const allClubs: Club[] = JSON.parse(stored);
      const filtered = allClubs.filter(c => {
        const matchesCompany = currentCompany ? c.companyId === currentCompany.id : true;
        
        // If showing all years, include all clubs
        if (showAllYears) return matchesCompany;
        
        // If no current year, include all
        if (!currentYear) return matchesCompany;
        
        // Check if club's year matches current year
        const matchesYearId = c.yearId === currentYear.id || !c.yearId;
        
        // Additionally check if club dates overlap with year dates
        if (c.startDate && c.endDate) {
          const clubStart = new Date(c.startDate);
          const clubEnd = new Date(c.endDate);
          const yearStart = new Date(currentYear.startDate);
          const yearEnd = new Date(currentYear.endDate);
          
          // Club dates must overlap with year dates
          const datesOverlap = clubStart <= yearEnd && clubEnd >= yearStart;
          return matchesCompany && matchesYearId && datesOverlap;
        }
        
        return matchesCompany && matchesYearId;
      });
      setClubs(filtered);
    }
  };

  const loadLocations = () => {
    const stored = localStorage.getItem('locations');
    if (stored) {
      const allLocations: Location[] = JSON.parse(stored);
      const filtered = currentCompany 
        ? allLocations.filter(l => l.companyId === currentCompany.id)
        : [];
      setLocations(filtered);
    }
  };

  const getClubName = (clubId: string) => {
    return clubs.find(c => c.id === clubId)?.name || 'Unknown';
  };

  const getLocationName = (locationId: string) => {
    return locations.find(l => l.id === locationId)?.name || 'Unknown';
  };

  const resetForm = () => {
    setPackageName('');
    setPackagePrice('');
    setPackageDescription('');
    setSelectedYearId(currentYear?.id || '');
    setSelectedClubId('');
    setSelectedLocationId('');
    setItems([]);
    setNewItemName('');
    setNewItemQuantity('');
    setIsFlexible(false);
    setAvailableDays([]);
    setMaxDays(5);
    setPackageType('days_per_week');
    setSpecificDates([]);
    setNewDateInput('');
    setNewDateDescription('');
    setStep(1);
    setEditingPackage(null);
  };

  const toggleDay = (day: DayOfWeek) => {
    setAvailableDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const isWeekend = (dateString: string): boolean => {
    const date = new Date(dateString);
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const addSpecificDate = () => {
    if (!newDateInput) {
      toast.error('Please select a date');
      return;
    }

    if (isWeekend(newDateInput)) {
      setShowWeekendWarning(true);
      return;
    }

    const newDate: PackageDay = {
      id: Date.now().toString(),
      date: newDateInput,
      description: newDateDescription || undefined
    };

    setSpecificDates(prev => [...prev, newDate]);
    setNewDateInput('');
    setNewDateDescription('');
  };

  const confirmWeekendDate = () => {
    const newDate: PackageDay = {
      id: Date.now().toString(),
      date: newDateInput,
      description: newDateDescription || undefined
    };

    setSpecificDates(prev => [...prev, newDate]);
    setNewDateInput('');
    setNewDateDescription('');
    setShowWeekendWarning(false);
  };

  const removeSpecificDate = (id: string) => {
    setSpecificDates(prev => prev.filter(d => d.id !== id));
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (pkg: Package) => {
    setEditingPackage(pkg);
    setPackageName(pkg.name);
    setPackagePrice(pkg.price.toString());
    setPackageDescription(pkg.description);
    setSelectedYearId(pkg.yearId);
    setSelectedClubId(pkg.clubId || '');
    setSelectedLocationId(pkg.locationId || '');
    setItems(pkg.items);
    setIsFlexible(pkg.isFlexible || false);
    setAvailableDays(pkg.availableDays || []);
    setMaxDays(pkg.maxDays || 5);
    setPackageType(pkg.packageType || 'days_per_week');
    setSpecificDates(pkg.specificDates || []);
    setStep(1);
    setIsDialogOpen(true);
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!packageName || !packagePrice || !packageDescription || !selectedYearId || !selectedClubId || !selectedLocationId) {
        toast.error('Please fill in all fields including club and location');
        return;
      }
      if (packageType === 'days_per_week' && !isFlexible && availableDays.length === 0) {
        toast.error('Please select at least one available day or mark the package as flexible');
        return;
      }
      if (packageType === 'package_days' && specificDates.length === 0) {
        toast.error('Please add at least one specific date for this package');
        return;
      }
      setStep(2);
    }
  };

  const handleAddItem = () => {
    if (!newItemName || !newItemQuantity) {
      toast.error('Please enter item name and quantity');
      return;
    }

    const newItem: PackageItem = {
      id: Date.now().toString(),
      itemName: newItemName,
      quantity: newItemQuantity,
    };

    setItems([...items, newItem]);
    setNewItemName('');
    setNewItemQuantity('');
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSave = () => {
    if (items.length === 0) {
      toast.error('Please add at least one package item');
      return;
    }

    if (!currentCompany) {
      toast.error('Please select a company first');
      return;
    }

    const pkg: Package = {
      id: editingPackage?.id || Date.now().toString(),
      name: packageName,
      price: parseFloat(packagePrice),
      description: packageDescription,
      yearId: selectedYearId,
      clubId: selectedClubId,
      locationId: selectedLocationId,
      companyId: currentCompany.id,
      items: items,
      isFlexible: isFlexible,
      availableDays: packageType === 'days_per_week' ? (isFlexible ? [] : availableDays) : [],
      maxDays: maxDays,
      packageType: packageType,
      specificDates: packageType === 'package_days' ? specificDates : [],
    };

    const stored = localStorage.getItem('packages');
    const allPackages: Package[] = stored ? JSON.parse(stored) : [];

    if (editingPackage) {
      const updated = allPackages.map(p => p.id === pkg.id ? pkg : p);
      localStorage.setItem('packages', JSON.stringify(updated));
      toast.success('Package updated successfully');
    } else {
      allPackages.push(pkg);
      localStorage.setItem('packages', JSON.stringify(allPackages));
      toast.success('Package created successfully');
    }

    loadPackages();
    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('packages');
    if (stored) {
      const allPackages = JSON.parse(stored);
      const filtered = allPackages.filter((p: Package) => p.id !== id);
      localStorage.setItem('packages', JSON.stringify(filtered));
      loadPackages();
      toast.success('Package deleted');
    }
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Manage Packages</h1>
                <p className="text-muted-foreground">
                  Create and manage childcare packages for {currentYear?.name}
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Package
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="font-bricolage text-xl">
                      {editingPackage ? 'Edit Package' : 'Create New Package'}
                    </DialogTitle>
                    <DialogDescription className="flex items-center gap-2">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${step === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>1</span>
                      <span className="text-xs">Details</span>
                      <span className="text-muted-foreground">→</span>
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${step === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>2</span>
                      <span className="text-xs">Items</span>
                    </DialogDescription>
                  </DialogHeader>

                  {step === 1 ? (
                    <div className="space-y-4 py-4">
                      {/* Basic Info Section */}
                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary">Basic Information</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Package Name</Label>
                            <Input
                              id="name"
                              value={packageName}
                              onChange={(e) => setPackageName(e.target.value)}
                              placeholder="e.g., Full Time Care Package"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="price">Price (€)</Label>
                            <Input
                              id="price"
                              type="number"
                              value={packagePrice}
                              onChange={(e) => setPackagePrice(e.target.value)}
                              placeholder="0.00"
                              step="0.01"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            value={packageDescription}
                            onChange={(e) => setPackageDescription(e.target.value)}
                            placeholder="Describe what's included in this package..."
                            rows={2}
                          />
                        </div>
                      </div>

                      {/* Location Section */}
                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary">Location & Year</h4>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="space-y-2">
                            <Label htmlFor="club">Club</Label>
                            <Select value={selectedClubId} onValueChange={setSelectedClubId}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select club" />
                              </SelectTrigger>
                              <SelectContent>
                                {clubs.map((club) => (
                                  <SelectItem key={club.id} value={club.id}>
                                    {club.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Select 
                              value={selectedLocationId} 
                              onValueChange={setSelectedLocationId}
                              disabled={!selectedClubId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={selectedClubId ? "Select" : "Select club first"} />
                              </SelectTrigger>
                              <SelectContent>
                                {filteredLocations.map((location) => (
                                  <SelectItem key={location.id} value={location.id}>
                                    {location.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="year">Year</Label>
                            <Select value={selectedYearId} onValueChange={setSelectedYearId}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select year" />
                              </SelectTrigger>
                              <SelectContent>
                                {years.map((year) => (
                                  <SelectItem key={year.id} value={year.id}>
                                    {year.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      {/* Schedule Section */}
                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary">Schedule Configuration</h4>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Package Type</Label>
                            <Select value={packageType} onValueChange={(v: PackageType) => setPackageType(v)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select package type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="days_per_week">Days Per Week</SelectItem>
                                <SelectItem value="package_days">Specific Dates</SelectItem>
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">
                              {packageType === 'days_per_week' 
                                ? 'Weekly recurring days'
                                : 'Specific calendar dates'}
                            </p>
                          </div>

                          {packageType === 'days_per_week' && (
                            <div className="space-y-2">
                              <Label htmlFor="maxDays">Max Days Per Week</Label>
                              <Select value={maxDays.toString()} onValueChange={(v) => setMaxDays(parseInt(v))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select max days" />
                                </SelectTrigger>
                                <SelectContent>
                                  {[1, 2, 3, 4, 5].map((num) => (
                                    <SelectItem key={num} value={num.toString()}>
                                      {num} {num === 1 ? 'day' : 'days'}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </div>

                        {packageType === 'days_per_week' && (
                          <>
                            <div className="flex items-center justify-between rounded-lg border bg-background p-3">
                              <div className="space-y-0.5">
                                <Label className="text-sm">Flexible Schedule</Label>
                                <p className="text-xs text-muted-foreground">
                                  Parents choose their own days
                                </p>
                              </div>
                              <Switch
                                checked={isFlexible}
                                onCheckedChange={setIsFlexible}
                              />
                            </div>

                            {!isFlexible && (
                              <div className="space-y-2">
                                <Label>Available Days</Label>
                                <div className="flex flex-wrap gap-2">
                                  {DAYS_OF_WEEK.map((day) => (
                                    <Button
                                      key={day}
                                      type="button"
                                      variant={availableDays.includes(day) ? "default" : "outline"}
                                      size="sm"
                                      className="rounded-full h-8 text-xs"
                                      onClick={() => toggleDay(day)}
                                    >
                                      {day.slice(0, 3)}
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </>
                        )}

                        {packageType === 'package_days' && (
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <Input
                                type="date"
                                value={newDateInput}
                                onChange={(e) => setNewDateInput(e.target.value)}
                                className="flex-1"
                              />
                              <Input
                                placeholder="Description (optional)"
                                value={newDateDescription}
                                onChange={(e) => setNewDateDescription(e.target.value)}
                                className="flex-1"
                              />
                              <Button type="button" onClick={addSpecificDate} size="sm">
                                Add
                              </Button>
                          </div>

                            {specificDates.length > 0 && (
                              <div className="border rounded-lg divide-y max-h-32 overflow-y-auto bg-background">
                                {specificDates.map((date) => (
                                  <div key={date.id} className="flex items-center justify-between p-2 text-sm">
                                    <div className="flex items-center gap-2">
                                      <Calendar className="w-3 h-3 text-muted-foreground" />
                                      <span className="font-medium">
                                        {new Date(date.date).toLocaleDateString('en-GB', { 
                                          weekday: 'short', 
                                          day: 'numeric', 
                                          month: 'short'
                                        })}
                                      </span>
                                      {date.description && (
                                        <span className="text-muted-foreground text-xs">
                                          {date.description}
                                        </span>
                                      )}
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-0"
                                      onClick={() => removeSpecificDate(date.id)}
                                    >
                                      <X className="w-3 h-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <p className="text-xs text-muted-foreground">
                              {specificDates.length} date(s) added
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end pt-2 border-t">
                        <Button onClick={handleNextStep} className="rounded-full">
                          Next: Add Items
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 py-4">
                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary">Package Items</h4>
                        <p className="text-xs text-muted-foreground">Add items included in this package (optional)</p>
                        
                        <div className="flex gap-2">
                          <Input
                            placeholder="Item name (e.g., Full Days)"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            className="flex-1"
                          />
                          <Input
                            placeholder="Qty"
                            value={newItemQuantity}
                            onChange={(e) => setNewItemQuantity(e.target.value)}
                            className="w-20"
                          />
                          <Button onClick={handleAddItem} variant="outline" size="icon">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        {items.length > 0 && (
                          <div className="border rounded-lg divide-y bg-background max-h-40 overflow-y-auto">
                            {items.map((item) => (
                              <div key={item.id} className="flex items-center justify-between p-2 text-sm">
                                <span>
                                  <span className="font-medium">{item.quantity}x</span> {item.itemName}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => handleRemoveItem(item.id)}
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {items.length === 0 && (
                          <p className="text-xs text-muted-foreground italic text-center py-4">No items added yet</p>
                        )}
                      </div>

                      <div className="flex justify-between pt-2 border-t">
                        <Button onClick={() => setStep(1)} variant="outline" className="rounded-full">
                          <ArrowLeft className="w-4 h-4 mr-2" />
                          Back
                        </Button>
                        <Button onClick={handleSave} className="rounded-full">
                          {editingPackage ? 'Update' : 'Create'} Package
                        </Button>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>

            {packages.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Packages Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-6">
                    Create your first package to make it available for parents to purchase
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Package
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-bricolage">Available Packages</CardTitle>
                  <CardDescription>
                    {packages.length} {packages.length === 1 ? 'package' : 'packages'} for {currentYear?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Package Name</TableHead>
                        <TableHead>Club</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead>Year</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {packages.map((pkg) => {
                        const year = years.find(y => y.id === pkg.yearId);
                        return (
                          <TableRow key={pkg.id}>
                            <TableCell className="font-medium">{pkg.name}</TableCell>
                            <TableCell>{getClubName(pkg.clubId)}</TableCell>
                            <TableCell>{getLocationName(pkg.locationId)}</TableCell>
                            <TableCell>
                              <Badge className="bg-primary text-primary-foreground">
                                €{pkg.price}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {pkg.isFlexible ? (
                                <Badge variant="secondary">Flexible ({pkg.maxDays || 5} days)</Badge>
                              ) : (
                                <span className="text-xs">{pkg.availableDays?.join(', ') || 'Not set'}</span>
                              )}
                            </TableCell>
                            <TableCell>{pkg.items.length} items</TableCell>
                            <TableCell className="font-jetbrains text-sm">
                              {year?.name}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditDialog(pkg)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(pkg.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
        </MainLayout>

        {/* Weekend Warning Dialog */}
        <AlertDialog open={showWeekendWarning} onOpenChange={setShowWeekendWarning}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                Weekend Date Selected
              </AlertDialogTitle>
              <AlertDialogDescription>
                The date you selected ({newDateInput ? new Date(newDateInput).toLocaleDateString('en-GB', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                }) : ''}) falls on a weekend. Are you sure you want to add this date?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowWeekendWarning(false)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmWeekendDate}>Yes, Add Date</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </ProtectedRoute>
  );
}
