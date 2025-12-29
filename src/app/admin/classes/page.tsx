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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, GraduationCap, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface Location {
  id: string;
  name: string;
  clubId: string;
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
  createdAt: string;
}

export default function ClassesPage() {
  const { currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [classes, setClasses] = useState<Class[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState('');

  useEffect(() => {
    loadClasses();
    loadLocations();
  }, [currentYear, currentCompany, showAllYears]);

  const loadClasses = () => {
    const stored = localStorage.getItem('classes');
    if (stored) {
      const allClasses = JSON.parse(stored);
      const filtered = allClasses.filter((c: Class) => 
        (showAllYears ? true : (currentYear ? c.yearId === currentYear.id : true)) &&
        (currentCompany ? c.companyId === currentCompany.id : true)
      );
      setClasses(filtered);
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

  const getLocationName = (locationId: string) => {
    return locations.find(l => l.id === locationId)?.name || 'Unknown';
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!currentCompany) {
      toast.error('Please select a company first');
      return;
    }
    
    const formData = new FormData(e.currentTarget);

    if (!selectedLocationId) {
      toast.error('Please select a location');
      return;
    }

    const classData: Class = {
      id: editingClass?.id || Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      locationId: selectedLocationId,
      yearId: currentYear?.id || '',
      companyId: currentCompany.id,
      ageGroup: formData.get('ageGroup') as string,
      capacity: parseInt(formData.get('capacity') as string) || 20,
      createdAt: editingClass?.createdAt || new Date().toISOString(),
    };

    const stored = localStorage.getItem('classes');
    const allClasses: Class[] = stored ? JSON.parse(stored) : [];

    if (editingClass) {
      const updated = allClasses.map(c => c.id === classData.id ? classData : c);
      localStorage.setItem('classes', JSON.stringify(updated));
      toast.success('Class updated successfully');
    } else {
      allClasses.push(classData);
      localStorage.setItem('classes', JSON.stringify(allClasses));
      toast.success('Class created successfully');
    }

    loadClasses();
    setIsDialogOpen(false);
    setEditingClass(null);
    setSelectedLocationId('');
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('classes');
    if (stored) {
      const allClasses = JSON.parse(stored);
      const filtered = allClasses.filter((c: Class) => c.id !== id);
      localStorage.setItem('classes', JSON.stringify(filtered));
      loadClasses();
      toast.success('Class deleted');
    }
  };

  const openEditDialog = (classItem: Class) => {
    setEditingClass(classItem);
    setSelectedLocationId(classItem.locationId);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingClass(null);
    setSelectedLocationId('');
    setIsDialogOpen(true);
  };

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />

        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="flex items-center justify-between mb-8 animate-fade-in-down">
              <div>
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Classes</h1>
                <p className="text-muted-foreground">
                  Manage classes for {currentYear?.name}
                </p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full" disabled={locations.length === 0}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Class
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingClass ? 'Edit Class' : 'Add New Class'}
                      </DialogTitle>
                      <DialogDescription>
                        Enter class details
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Select 
                          value={selectedLocationId} 
                          onValueChange={setSelectedLocationId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a location" />
                          </SelectTrigger>
                          <SelectContent>
                            {locations.map((location) => (
                              <SelectItem key={location.id} value={location.id}>
                                {location.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="name">Class Name</Label>
                        <Input
                          id="name"
                          name="name"
                          defaultValue={editingClass?.name}
                          placeholder="e.g., Toddlers Room A"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ageGroup">Age Group</Label>
                        <Select name="ageGroup" defaultValue={editingClass?.ageGroup || 'toddler'}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select age group" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="infant">Infant (0-1 years)</SelectItem>
                            <SelectItem value="toddler">Toddler (1-3 years)</SelectItem>
                            <SelectItem value="preschool">Preschool (3-5 years)</SelectItem>
                            <SelectItem value="school-age">School Age (5+ years)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="capacity">Capacity</Label>
                        <Input
                          id="capacity"
                          name="capacity"
                          type="number"
                          defaultValue={editingClass?.capacity || 20}
                          placeholder="Maximum students"
                          min={1}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          name="description"
                          defaultValue={editingClass?.description}
                          placeholder="Class description..."
                          rows={3}
                        />
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        {editingClass ? 'Update' : 'Create'} Class
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Classes</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{classes.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Capacity</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {classes.reduce((sum, c) => sum + c.capacity, 0)}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Locations Used</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {new Set(classes.map(c => c.locationId)).size}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {locations.length === 0 ? (
              <Card className="border-dashed animate-fade-in-up">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <GraduationCap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">Setup Required</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    You need to create at least one location before adding classes.
                  </p>
                </CardContent>
              </Card>
            ) : classes.length === 0 ? (
              <Card className="border-dashed animate-fade-in-up">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <GraduationCap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Classes Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-4">
                    Create your first class to organize students by age group.
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Class
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader>
                  <CardTitle>All Classes</CardTitle>
                  <CardDescription>
                    {classes.length} class{classes.length !== 1 ? 'es' : ''} for {currentYear?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Age Group</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classes.map((classItem) => (
                        <TableRow key={classItem.id}>
                          <TableCell className="font-medium">{classItem.name}</TableCell>
                          <TableCell>{getLocationName(classItem.locationId)}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">
                              {classItem.ageGroup.replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              {classItem.capacity}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(classItem)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(classItem.id)}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
