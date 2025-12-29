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
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Building2, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import { useYear } from '@/contexts/YearContext';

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

export default function ClubsPage() {
  const { currentCompany } = useCompany();
  const { currentYear, showAllYears } = useYear();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<Club | null>(null);

  useEffect(() => {
    loadClubs();
  }, [currentCompany, currentYear, showAllYears]);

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentCompany) {
      toast.error('Please select a company first');
      return;
    }
    
    const formData = new FormData(e.currentTarget);

    const club: Club = {
      id: editingClub?.id || Date.now().toString(),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      companyId: currentCompany.id,
      yearId: currentYear?.id || '',
      createdAt: editingClub?.createdAt || new Date().toISOString(),
      startDate: formData.get('startDate') as string || undefined,
      endDate: formData.get('endDate') as string || undefined,
      isActive: editingClub?.isActive ?? true,
    };

    const stored = localStorage.getItem('clubs');
    const allClubs: Club[] = stored ? JSON.parse(stored) : [];

    if (editingClub) {
      const updated = allClubs.map(c => c.id === club.id ? club : c);
      localStorage.setItem('clubs', JSON.stringify(updated));
      toast.success('Club updated successfully');
    } else {
      allClubs.push(club);
      localStorage.setItem('clubs', JSON.stringify(allClubs));
      toast.success('Club created successfully');
    }

    loadClubs();
    setIsDialogOpen(false);
    setEditingClub(null);
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      const allClubs = JSON.parse(stored);
      const filtered = allClubs.filter((c: Club) => c.id !== id);
      localStorage.setItem('clubs', JSON.stringify(filtered));
      loadClubs();
      toast.success('Club deleted');
    }
  };

  const openEditDialog = (club: Club) => {
    setEditingClub(club);
    setIsDialogOpen(true);
  };

  const toggleClubActive = (club: Club) => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      const allClubs: Club[] = JSON.parse(stored);
      const updated = allClubs.map(c => {
        if (c.id === club.id) {
          return { ...c, isActive: !c.isActive };
        }
        return c;
      });
      localStorage.setItem('clubs', JSON.stringify(updated));
      loadClubs();
      toast.success(`Club ${club.isActive ? 'deactivated' : 'activated'}`);
    }
  };

  const openAddDialog = () => {
    setEditingClub(null);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Clubs</h1>
                <p className="text-muted-foreground">
                  Manage clubs and their configurations
                </p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Club
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingClub ? 'Edit Club' : 'Add New Club'}
                      </DialogTitle>
                      <DialogDescription>
                        Enter club details
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary">Basic Information</h4>
                        <div className="space-y-2">
                          <Label htmlFor="name">Club Name</Label>
                          <Input
                            id="name"
                            name="name"
                            defaultValue={editingClub?.name}
                            placeholder="e.g., Rainbow Kids Club"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            name="description"
                            defaultValue={editingClub?.description}
                            placeholder="Describe the club..."
                            rows={3}
                          />
                        </div>
                      </div>

                      <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                        <h4 className="font-medium text-sm text-primary flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Roster Dates
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Define the date range during which rosters will be active for this club.
                          {currentYear && (
                            <span className="block mt-1">
                              Year range: {new Date(currentYear.startDate).toLocaleDateString('en-GB')} - {new Date(currentYear.endDate).toLocaleDateString('en-GB')}
                            </span>
                          )}
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date</Label>
                            <Input
                              id="startDate"
                              name="startDate"
                              type="date"
                              defaultValue={editingClub?.startDate}
                              min={currentYear?.startDate}
                              max={currentYear?.endDate}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="endDate">End Date</Label>
                            <Input
                              id="endDate"
                              name="endDate"
                              type="date"
                              defaultValue={editingClub?.endDate}
                              min={currentYear?.startDate}
                              max={currentYear?.endDate}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        {editingClub ? 'Update' : 'Create'} Club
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
                    <Building2 className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Clubs Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-4">
                    Create your first club to start organizing locations and packages.
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Club
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>All Clubs</CardTitle>
                  <CardDescription>
                    {clubs.length} club{clubs.length !== 1 ? 's' : ''} configured
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Roster Dates</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Active</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clubs.map((club) => (
                        <TableRow key={club.id} className={!club.isActive ? 'opacity-60' : ''}>
                          <TableCell className="font-medium">{club.name}</TableCell>
                          <TableCell className="max-w-xs truncate">{club.description}</TableCell>
                          <TableCell>
                            {club.startDate && club.endDate ? (
                              <div className="text-sm">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(club.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - {new Date(club.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">Not set</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {club.isActive !== false ? (
                              <Badge variant="outline" className="bg-success/10 text-success border-success">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-muted text-muted-foreground">
                                <XCircle className="w-3 h-3 mr-1" />
                                Inactive
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={club.isActive !== false}
                              onCheckedChange={() => toggleClubActive(club)}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(club)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(club.id)}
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
