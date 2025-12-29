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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, FileText, Eye, Copy, GripVertical, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface ConsentFormField {
  id: string;
  type: 'text' | 'checkbox' | 'signature' | 'date' | 'paragraph';
  label: string;
  required: boolean;
  placeholder?: string;
}

interface ConsentForm {
  id: string;
  title: string;
  description: string;
  content: string;
  yearId: string;
  companyId: string;
  isActive: boolean;
  isRequired: boolean;
  linkedPackages: string[];
  fields: ConsentFormField[];
  requiresSignature: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PackageType {
  id: string;
  name: string;
  companyId: string;
}

export default function ConsentFormsPage() {
  const { currentYear, years } = useYear();
  const { currentCompany } = useCompany();
  const [consentForms, setConsentForms] = useState<ConsentForm[]>([]);
  const [packages, setPackages] = useState<PackageType[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<ConsentForm | null>(null);
  const [previewForm, setPreviewForm] = useState<ConsentForm | null>(null);
  const [formFields, setFormFields] = useState<ConsentFormField[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    isRequired: true,
    isActive: true,
    requiresSignature: true,
    linkedPackages: [] as string[],
  });

  useEffect(() => {
    loadConsentForms();
    loadPackages();
  }, [currentYear, currentCompany]);

  const loadConsentForms = () => {
    const stored = localStorage.getItem('consentForms');
    if (stored) {
      const allForms = JSON.parse(stored);
      const filtered = allForms.filter((f: ConsentForm) => 
        (currentYear ? f.yearId === currentYear.id : true) &&
        (currentCompany ? f.companyId === currentCompany.id : true)
      );
      setConsentForms(filtered);
    }
  };

  const loadPackages = () => {
    const stored = localStorage.getItem('packages');
    if (stored) {
      const allPackages = JSON.parse(stored);
      const filtered = allPackages.filter((p: PackageType & { yearId: string }) => 
        (currentYear ? p.yearId === currentYear.id : true) &&
        (currentCompany ? p.companyId === currentCompany.id : true)
      );
      setPackages(filtered);
    }
  };

  const resetFormData = () => {
    setFormData({
      title: '',
      description: '',
      content: '',
      isRequired: true,
      isActive: true,
      requiresSignature: true,
      linkedPackages: [],
    });
    setFormFields([]);
    setEditingForm(null);
  };

  const openAddDialog = () => {
    resetFormData();
    setIsDialogOpen(true);
  };

  const openEditDialog = (form: ConsentForm) => {
    setEditingForm(form);
    setFormData({
      title: form.title,
      description: form.description,
      content: form.content,
      isRequired: form.isRequired,
      isActive: form.isActive,
      requiresSignature: form.requiresSignature || true,
      linkedPackages: form.linkedPackages || [],
    });
    setFormFields(form.fields || []);
    setIsDialogOpen(true);
  };

  const addField = (type: ConsentFormField['type']) => {
    const newField: ConsentFormField = {
      id: Date.now().toString(),
      type,
      label: type === 'signature' ? 'Parent/Guardian Signature' : '',
      required: true,
      placeholder: '',
    };
    setFormFields([...formFields, newField]);
  };

  const updateField = (id: string, updates: Partial<ConsentFormField>) => {
    setFormFields(formFields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id: string) => {
    setFormFields(formFields.filter(f => f.id !== id));
  };

  const togglePackageLink = (packageId: string) => {
    const current = formData.linkedPackages;
    if (current.includes(packageId)) {
      setFormData({ ...formData, linkedPackages: current.filter(id => id !== packageId) });
    } else {
      setFormData({ ...formData, linkedPackages: [...current, packageId] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.content) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!currentCompany) {
      toast.error('Please select a company first');
      return;
    }

    const form: ConsentForm = {
      id: editingForm?.id || Date.now().toString(),
      title: formData.title,
      description: formData.description,
      content: formData.content,
      yearId: currentYear?.id || '',
      companyId: currentCompany.id,
      isActive: formData.isActive,
      isRequired: formData.isRequired,
      requiresSignature: formData.requiresSignature,
      linkedPackages: formData.linkedPackages,
      fields: formFields,
      createdAt: editingForm?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const stored = localStorage.getItem('consentForms');
    const allForms: ConsentForm[] = stored ? JSON.parse(stored) : [];

    if (editingForm) {
      const updated = allForms.map(f => f.id === form.id ? form : f);
      localStorage.setItem('consentForms', JSON.stringify(updated));
      toast.success('Consent form updated successfully');
    } else {
      allForms.push(form);
      localStorage.setItem('consentForms', JSON.stringify(allForms));
      toast.success('Consent form created successfully');
    }

    loadConsentForms();
    setIsDialogOpen(false);
    resetFormData();
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('consentForms');
    if (stored) {
      const allForms = JSON.parse(stored);
      const filtered = allForms.filter((f: ConsentForm) => f.id !== id);
      localStorage.setItem('consentForms', JSON.stringify(filtered));
      loadConsentForms();
      toast.success('Consent form deleted');
    }
  };

  const toggleActive = (form: ConsentForm) => {
    const stored = localStorage.getItem('consentForms');
    if (stored) {
      const allForms: ConsentForm[] = JSON.parse(stored);
      const updated = allForms.map(f => 
        f.id === form.id ? { ...f, isActive: !f.isActive, updatedAt: new Date().toISOString() } : f
      );
      localStorage.setItem('consentForms', JSON.stringify(updated));
      loadConsentForms();
      toast.success(`Consent form ${form.isActive ? 'deactivated' : 'activated'}`);
    }
  };

  const duplicateForm = (form: ConsentForm) => {
    const newForm: ConsentForm = {
      ...form,
      id: Date.now().toString(),
      title: `${form.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const stored = localStorage.getItem('consentForms');
    const allForms: ConsentForm[] = stored ? JSON.parse(stored) : [];
    allForms.push(newForm);
    localStorage.setItem('consentForms', JSON.stringify(allForms));
    loadConsentForms();
    toast.success('Consent form duplicated');
  };

  const openPreview = (form: ConsentForm) => {
    setPreviewForm(form);
    setIsPreviewOpen(true);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Consent Forms</h1>
                <p className="text-muted-foreground">
                  Manage consent forms for {currentYear?.name}
                </p>
              </div>

              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Form
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingForm ? 'Edit Consent Form' : 'Create New Consent Form'}
                      </DialogTitle>
                      <DialogDescription>
                        {editingForm ? 'Update the consent form details' : 'Create a consent form for parents to sign'}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Form Title *</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="e.g., Photo Release Consent"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Short Description</Label>
                        <Input
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Brief description of the form"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="content">Form Content *</Label>
                        <Textarea
                          id="content"
                          value={formData.content}
                          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                          placeholder="Enter the full consent form text..."
                          rows={8}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Use clear language. This will be presented to parents for consent.
                        </p>
                      </div>

                      {/* Custom Fields Section */}
                      <div className="space-y-3 border-t pt-4">
                        <div className="flex items-center justify-between">
                          <Label>Custom Form Fields</Label>
                          <div className="flex gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => addField('text')}>
                              + Text
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => addField('checkbox')}>
                              + Checkbox
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => addField('date')}>
                              + Date
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => addField('paragraph')}>
                              + Paragraph
                            </Button>
                          </div>
                        </div>
                        
                        {formFields.length > 0 && (
                          <div className="space-y-2 bg-muted/30 rounded-lg p-3">
                            {formFields.map((field, index) => (
                              <div key={field.id} className="flex items-center gap-2 bg-white p-2 rounded-lg border">
                                <GripVertical className="w-4 h-4 text-muted-foreground" />
                                <Badge variant="outline" className="text-xs">
                                  {field.type}
                                </Badge>
                                <Input
                                  value={field.label}
                                  onChange={(e) => updateField(field.id, { label: e.target.value })}
                                  placeholder="Field label"
                                  className="flex-1 h-8"
                                />
                                <div className="flex items-center gap-1">
                                  <Switch
                                    checked={field.required}
                                    onCheckedChange={(checked) => updateField(field.id, { required: checked })}
                                  />
                                  <span className="text-xs text-muted-foreground">Req</span>
                                </div>
                                <Button 
                                  type="button" 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => removeField(field.id)}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Signature Section */}
                      <div className="flex items-center justify-between p-4 border rounded-lg bg-primary/5">
                        <div>
                          <Label htmlFor="requiresSignature">Requires Signature</Label>
                          <p className="text-xs text-muted-foreground">
                            Parent must provide a digital signature
                          </p>
                        </div>
                        <Switch
                          id="requiresSignature"
                          checked={formData.requiresSignature}
                          onCheckedChange={(checked) => setFormData({ ...formData, requiresSignature: checked })}
                        />
                      </div>

                      {/* Link to Packages */}
                      {packages.length > 0 && (
                        <div className="space-y-3 border-t pt-4">
                          <Label>Link to Packages (Optional)</Label>
                          <p className="text-xs text-muted-foreground mb-2">
                            Select packages that require this consent form. Parents will see this form when purchasing these packages.
                          </p>
                          <div className="grid grid-cols-2 gap-2 max-h-[150px] overflow-y-auto">
                            {packages.map((pkg) => (
                              <div
                                key={pkg.id}
                                className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                                  formData.linkedPackages.includes(pkg.id) 
                                    ? 'bg-primary/10 border-primary' 
                                    : 'hover:bg-muted/50'
                                }`}
                                onClick={() => togglePackageLink(pkg.id)}
                              >
                                {formData.linkedPackages.includes(pkg.id) && (
                                  <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                                )}
                                <span className="text-sm truncate">{pkg.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 border-t pt-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label htmlFor="isRequired">Required Form</Label>
                            <p className="text-xs text-muted-foreground">
                              Parents must complete this form
                            </p>
                          </div>
                          <Switch
                            id="isRequired"
                            checked={formData.isRequired}
                            onCheckedChange={(checked) => setFormData({ ...formData, isRequired: checked })}
                          />
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label htmlFor="isActive">Active</Label>
                            <p className="text-xs text-muted-foreground">
                              Form is visible to parents
                            </p>
                          </div>
                          <Switch
                            id="isActive"
                            checked={formData.isActive}
                            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                          />
                        </div>
                      </div>
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="rounded-full">
                        {editingForm ? 'Update' : 'Create'} Form
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Forms</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{consentForms.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Active Forms</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {consentForms.filter(f => f.isActive).length}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Required Forms</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {consentForms.filter(f => f.isRequired && f.isActive).length}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>With Signature</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">
                    {consentForms.filter(f => f.requiresSignature).length}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {consentForms.length === 0 ? (
              <Card className="border-dashed animate-fade-in-up">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Consent Forms Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-4">
                    Create your first consent form for parents to sign during enrollment.
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Form
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader>
                  <CardTitle>All Consent Forms</CardTitle>
                  <CardDescription>
                    {consentForms.length} form{consentForms.length !== 1 ? 's' : ''} for {currentYear?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Linked Packages</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Signature</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {consentForms.map((form) => (
                        <TableRow key={form.id}>
                          <TableCell className="font-medium">
                            <div>
                              {form.title}
                              {form.isRequired && (
                                <Badge variant="destructive" className="ml-2 text-xs">Required</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-muted-foreground">
                            {form.description || 'No description'}
                          </TableCell>
                          <TableCell>
                            {form.linkedPackages && form.linkedPackages.length > 0 ? (
                              <Badge variant="secondary">
                                {form.linkedPackages.length} package{form.linkedPackages.length > 1 ? 's' : ''}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">All packages</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={form.isActive ? 'default' : 'secondary'}
                              className={form.isActive ? 'bg-success' : ''}
                            >
                              {form.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {form.requiresSignature ? (
                              <Badge variant="outline" className="gap-1">
                                <FileText className="w-3 h-3" /> Yes
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">No</span>
                            )}
                          </TableCell>
                          <TableCell className="font-jetbrains text-sm">
                            {new Date(form.updatedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openPreview(form)}
                                title="Preview"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => duplicateForm(form)}
                                title="Duplicate"
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(form)}
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(form.id)}
                                title="Delete"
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

            {/* Preview Dialog */}
            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-bricolage">{previewForm?.title}</DialogTitle>
                  <DialogDescription>{previewForm?.description}</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant={previewForm?.isActive ? 'default' : 'secondary'}>
                      {previewForm?.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant={previewForm?.isRequired ? 'destructive' : 'outline'}>
                      {previewForm?.isRequired ? 'Required' : 'Optional'}
                    </Badge>
                    {previewForm?.requiresSignature && (
                      <Badge variant="outline" className="gap-1">
                        <FileText className="w-3 h-3" /> Requires Signature
                      </Badge>
                    )}
                    {previewForm?.linkedPackages && previewForm.linkedPackages.length > 0 && (
                      <Badge variant="secondary">
                        Linked to {previewForm.linkedPackages.length} package(s)
                      </Badge>
                    )}
                  </div>
                  
                  {/* Form Content */}
                  <div className="bg-muted/50 rounded-lg p-6 whitespace-pre-wrap text-sm mb-4">
                    {previewForm?.content}
                  </div>

                  {/* Custom Fields Preview */}
                  {previewForm?.fields && previewForm.fields.length > 0 && (
                    <div className="space-y-4 border-t pt-4">
                      <Label>Form Fields:</Label>
                      {previewForm.fields.map((field) => (
                        <div key={field.id} className="space-y-1">
                          <Label className="text-sm">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                          </Label>
                          {field.type === 'text' && (
                            <Input placeholder={field.placeholder || 'Enter text...'} disabled />
                          )}
                          {field.type === 'paragraph' && (
                            <Textarea placeholder={field.placeholder || 'Enter text...'} disabled rows={3} />
                          )}
                          {field.type === 'checkbox' && (
                            <div className="flex items-center gap-2">
                              <input type="checkbox" disabled className="w-4 h-4" />
                              <span className="text-sm text-muted-foreground">Check to agree</span>
                            </div>
                          )}
                          {field.type === 'date' && (
                            <Input type="date" disabled />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Signature Preview */}
                  {previewForm?.requiresSignature && (
                    <div className="space-y-2 border-t pt-4 mt-4">
                      <Label>Parent/Guardian Signature <span className="text-destructive">*</span></Label>
                      <div className="border-2 border-dashed rounded-lg h-24 flex items-center justify-center bg-white">
                        <span className="text-muted-foreground text-sm">Signature will appear here</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        By signing, I acknowledge that I have read and agree to the terms above.
                      </p>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
                    Close Preview
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
