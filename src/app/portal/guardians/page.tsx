'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  relationship: string;
  createdAt: string;
}

export default function GuardiansPage() {
  const router = useRouter();
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState<Guardian | null>(null);

  useEffect(() => {
    loadGuardians();
  }, []);

  const loadGuardians = () => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      setGuardians(JSON.parse(stored));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const guardian: Guardian = {
      id: editingGuardian?.id || Date.now().toString(),
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      relationship: formData.get('relationship') as string,
      createdAt: editingGuardian?.createdAt || new Date().toISOString(),
    };

    const stored = localStorage.getItem('guardians');
    const allGuardians: Guardian[] = stored ? JSON.parse(stored) : [];

    if (editingGuardian) {
      const updated = allGuardians.map(g => g.id === guardian.id ? guardian : g);
      localStorage.setItem('guardians', JSON.stringify(updated));
      toast.success('Guardian updated successfully');
    } else {
      allGuardians.push(guardian);
      localStorage.setItem('guardians', JSON.stringify(allGuardians));
      toast.success('Guardian added successfully');
    }

    loadGuardians();
    setIsDialogOpen(false);
    setEditingGuardian(null);
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      const allGuardians = JSON.parse(stored);
      const filtered = allGuardians.filter((g: Guardian) => g.id !== id);
      localStorage.setItem('guardians', JSON.stringify(filtered));
      loadGuardians();
      toast.success('Guardian removed');
    }
  };

  const openEditDialog = (guardian: Guardian) => {
    setEditingGuardian(guardian);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingGuardian(null);
    setIsDialogOpen(true);
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Guardians</h1>
                <p className="text-muted-foreground">
                  Manage authorized guardians and emergency contacts
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Guardian
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingGuardian ? 'Edit Guardian' : 'Add New Guardian'}
                      </DialogTitle>
                      <DialogDescription>
                        Enter guardian contact information
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            name="firstName"
                            defaultValue={editingGuardian?.firstName}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            defaultValue={editingGuardian?.lastName}
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="relationship">Relationship</Label>
                        <Select name="relationship" defaultValue={editingGuardian?.relationship || 'parent'}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent">Parent</SelectItem>
                            <SelectItem value="grandparent">Grandparent</SelectItem>
                            <SelectItem value="sibling">Sibling</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          defaultValue={editingGuardian?.phone}
                          placeholder="+356 1234567"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          defaultValue={editingGuardian?.email}
                          placeholder="guardian@example.com"
                          required
                        />
                      </div>
                    </div>
                    
                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        {editingGuardian ? 'Update' : 'Add'} Guardian
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {guardians.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Guardians Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-6">
                    Add authorized guardians who can pick up students and serve as emergency contacts
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Guardian
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-bricolage">Authorized Guardians</CardTitle>
                  <CardDescription>
                    {guardians.length} {guardians.length === 1 ? 'guardian' : 'guardians'} registered
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Relationship</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {guardians.map((guardian) => (
                        <TableRow key={guardian.id}>
                          <TableCell className="font-medium">
                            {guardian.firstName} {guardian.lastName}
                          </TableCell>
                          <TableCell className="capitalize">{guardian.relationship}</TableCell>
                          <TableCell>{guardian.phone}</TableCell>
                          <TableCell>{guardian.email}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditDialog(guardian)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(guardian.id)}
                              >
                                <Trash2 className="w-4 h-4" />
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
