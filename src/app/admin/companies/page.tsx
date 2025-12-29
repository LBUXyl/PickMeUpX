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
import { Plus, Edit, Trash2, Building, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useCompany, Company } from '@/contexts/CompanyContext';

export default function CompaniesPage() {
  const { companies, currentCompany, setCurrentCompany, addCompany, updateCompany, deleteCompany } = useCompany();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    email: '',
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: '',
      phone: '',
      email: '',
      isActive: true,
    });
    setEditingCompany(null);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (company: Company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name,
      description: company.description || '',
      address: company.address || '',
      phone: company.phone || '',
      email: company.email || '',
      isActive: company.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter a company name');
      return;
    }

    if (editingCompany) {
      updateCompany(editingCompany.id, formData);
      toast.success('Company updated successfully');
    } else {
      addCompany(formData);
      toast.success('Company created successfully');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (companies.length <= 1) {
      toast.error('Cannot delete the last company');
      return;
    }
    deleteCompany(id);
    toast.success('Company deleted');
  };

  const handleSetActive = (company: Company) => {
    setCurrentCompany(company);
    toast.success(`Switched to ${company.name}`);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Companies</h1>
                <p className="text-muted-foreground">
                  Manage childcare companies and organizations
                </p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Company
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingCompany ? 'Edit Company' : 'Add New Company'}
                      </DialogTitle>
                      <DialogDescription>
                        {editingCompany ? 'Update company details' : 'Create a new childcare company'}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Company Name *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g., Sunshine Childcare Center"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Brief description of the company"
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="123 Main Street, City, State"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="(555) 123-4567"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="contact@company.com"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <Label htmlFor="isActive">Active</Label>
                          <p className="text-xs text-muted-foreground">
                            Company is operational
                          </p>
                        </div>
                        <Switch
                          id="isActive"
                          checked={formData.isActive}
                          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                        />
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="rounded-full">
                        {editingCompany ? 'Update' : 'Create'} Company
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
                  <CardDescription>Total Companies</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{companies.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Active Companies</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {companies.filter(c => c.isActive).length}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Current Company</CardDescription>
                  <CardTitle className="text-xl font-bricolage truncate">
                    {currentCompany?.name || 'None'}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {companies.length === 0 ? (
              <Card className="border-dashed animate-fade-in-up">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Building className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Companies Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-4">
                    Create your first company to get started with the childcare management system.
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Company
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader>
                  <CardTitle className="font-bricolage">All Companies</CardTitle>
                  <CardDescription>
                    {companies.length} company{companies.length !== 1 ? 'ies' : 'y'} registered
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Company Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {companies.map((company) => (
                        <TableRow key={company.id} className={currentCompany?.id === company.id ? 'bg-primary/5' : ''}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {company.name}
                              {currentCompany?.id === company.id && (
                                <Badge variant="default" className="bg-primary">Current</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-muted-foreground">
                            {company.description || 'No description'}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {company.email && <div>{company.email}</div>}
                              {company.phone && <div className="text-muted-foreground">{company.phone}</div>}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={company.isActive ? 'default' : 'secondary'} className={company.isActive ? 'bg-success' : ''}>
                              {company.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {currentCompany?.id !== company.id && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSetActive(company)}
                                  className="gap-1"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Switch
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(company)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(company.id)}
                                disabled={companies.length <= 1}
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
