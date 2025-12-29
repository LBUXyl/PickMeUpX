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
import { Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';

interface Club {
  id: string;
  name: string;
  companyId: string;
}

interface Location {
  id: string;
  name: string;
  address: string;
  clubId: string;
  companyId: string;
  createdAt: string;
}

export default function LocationsPage() {
  const { currentCompany } = useCompany();
  const [locations, setLocations] = useState<Location[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [selectedClubId, setSelectedClubId] = useState('');

  useEffect(() => {
    loadLocations();
    loadClubs();
  }, [currentCompany]);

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

  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      const allClubs: Club[] = JSON.parse(stored);
      const filtered = currentCompany 
        ? allClubs.filter(c => c.companyId === currentCompany.id)
        : [];
      setClubs(filtered);
    }
  };

  const getClubName = (clubId: string) => {
    const club = clubs.find(c => c.id === clubId);
    return club?.name || 'Unknown Club';
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentCompany) {
      toast.error('Please select a company first');
      return;
    }
    
    const formData = new FormData(e.currentTarget);

    if (!selectedClubId) {
      toast.error('Please select a club');
      return;
    }

    const location: Location = {
      id: editingLocation?.id || Date.now().toString(),
      name: formData.get('name') as string,
      address: formData.get('address') as string,
      clubId: selectedClubId,
      companyId: currentCompany.id,
      createdAt: editingLocation?.createdAt || new Date().toISOString(),
    };

    const stored = localStorage.getItem('locations');
    const allLocations: Location[] = stored ? JSON.parse(stored) : [];

    if (editingLocation) {
      const updated = allLocations.map(l => l.id === location.id ? location : l);
      localStorage.setItem('locations', JSON.stringify(updated));
      toast.success('Location updated successfully');
    } else {
      allLocations.push(location);
      localStorage.setItem('locations', JSON.stringify(allLocations));
      toast.success('Location created successfully');
    }

    loadLocations();
    setIsDialogOpen(false);
    setEditingLocation(null);
    setSelectedClubId('');
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('locations');
    if (stored) {
      const allLocations = JSON.parse(stored);
      const filtered = allLocations.filter((l: Location) => l.id !== id);
      localStorage.setItem('locations', JSON.stringify(filtered));
      loadLocations();
      toast.success('Location deleted');
    }
  };

  const openEditDialog = (location: Location) => {
    setEditingLocation(location);
    setSelectedClubId(location.clubId);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingLocation(null);
    setSelectedClubId('');
    setIsDialogOpen(true);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Locations</h1>
                <p className="text-muted-foreground">
                  Manage locations within clubs
                </p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full" disabled={clubs.length === 0}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Location
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingLocation ? 'Edit Location' : 'Add New Location'}
                      </DialogTitle>
                      <DialogDescription>
                        Enter location details
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="club">Club</Label>
                        <Select value={selectedClubId} onValueChange={setSelectedClubId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a club" />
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
                        <Label htmlFor="name">Location Name</Label>
                        <Input
                          id="name"
                          name="name"
                          defaultValue={editingLocation?.name}
                          placeholder="e.g., Main Building"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Textarea
                          id="address"
                          name="address"
                          defaultValue={editingLocation?.address}
                          placeholder="Full address..."
                          rows={3}
                        />
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        {editingLocation ? 'Update' : 'Create'} Location
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {clubs.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <MapPin className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">Create a Club First</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    You need to create at least one club before adding locations.
                  </p>
                </CardContent>
              </Card>
            ) : locations.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <MapPin className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Locations Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-4">
                    Create your first location to start organizing packages.
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Location
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>All Locations</CardTitle>
                  <CardDescription>
                    {locations.length} location{locations.length !== 1 ? 's' : ''} configured
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Club</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {locations.map((location) => (
                        <TableRow key={location.id}>
                          <TableCell className="font-medium">{location.name}</TableCell>
                          <TableCell>{getClubName(location.clubId)}</TableCell>
                          <TableCell className="max-w-xs truncate">{location.address}</TableCell>
                          <TableCell>{new Date(location.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(location)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(location.id)}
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
