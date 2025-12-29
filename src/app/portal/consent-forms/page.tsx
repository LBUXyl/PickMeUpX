'use client';

import { useState, useEffect, useRef } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { FileText, CheckCircle, Clock, AlertTriangle, Pen } from 'lucide-react';
import { toast } from 'sonner';
import { useYear } from '@/contexts/YearContext';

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
  isActive: boolean;
  isRequired: boolean;
  linkedPackages: string[];
  fields: ConsentFormField[];
  requiresSignature: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SignedForm {
  id: string;
  formId: string;
  signedAt: string;
  signatureData: string;
  fieldResponses: { [key: string]: string | boolean };
  studentId?: string;
}

interface Purchase {
  id: string;
  packageId: string;
  packageName: string;
  studentId: string;
  studentName: string;
  yearId: string;
}

export default function ParentConsentFormsPage() {
  const { currentYear } = useYear();
  const [consentForms, setConsentForms] = useState<ConsentForm[]>([]);
  const [signedForms, setSignedForms] = useState<SignedForm[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [selectedForm, setSelectedForm] = useState<ConsentForm | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [fieldResponses, setFieldResponses] = useState<{ [key: string]: string | boolean }>({});
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    loadConsentForms();
    loadSignedForms();
    loadPurchases();
  }, [currentYear]);

  const loadConsentForms = () => {
    const stored = localStorage.getItem('consentForms');
    if (stored) {
      const allForms: ConsentForm[] = JSON.parse(stored);
      const filtered = currentYear
        ? allForms.filter((f) => f.yearId === currentYear.id && f.isActive)
        : [];
      setConsentForms(filtered);
    }
  };

  const loadSignedForms = () => {
    const stored = localStorage.getItem('signedConsentForms');
    if (stored) {
      setSignedForms(JSON.parse(stored));
    }
  };

  const loadPurchases = () => {
    const stored = localStorage.getItem('purchasedPackages');
    if (stored) {
      const allPurchases = JSON.parse(stored);
      const filtered = currentYear
        ? allPurchases.filter((p: Purchase) => p.yearId === currentYear.id)
        : [];
      setPurchases(filtered);
    }
  };

  const isFormSigned = (formId: string) => {
    return signedForms.some(sf => sf.formId === formId);
  };

  const getSignedFormData = (formId: string) => {
    return signedForms.find(sf => sf.formId === formId);
  };

  // Get forms that are linked to purchased packages
  const getRelevantForms = () => {
    const purchasedPackageIds = purchases.map(p => p.packageId);
    
    return consentForms.filter(form => {
      // If form has no linked packages, it's available to all
      if (!form.linkedPackages || form.linkedPackages.length === 0) {
        return form.isRequired;
      }
      // If form is linked to packages, check if user purchased any of them
      return form.linkedPackages.some(pkgId => purchasedPackageIds.includes(pkgId));
    });
  };

  const relevantForms = getRelevantForms();
  const signedCount = relevantForms.filter(f => isFormSigned(f.id)).length;
  const pendingCount = relevantForms.length - signedCount;

  const openSignDialog = (form: ConsentForm) => {
    setSelectedForm(form);
    setFieldResponses({});
    setIsDialogOpen(true);
    
    // Initialize canvas after dialog opens
    setTimeout(() => {
      initCanvas();
    }, 100);
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    initCanvas();
  };

  const handleSubmit = () => {
    if (!selectedForm) return;

    // Validate required fields
    const missingFields = selectedForm.fields?.filter(
      field => field.required && !fieldResponses[field.id]
    );

    if (missingFields && missingFields.length > 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Get signature data
    const canvas = canvasRef.current;
    let signatureData = '';
    
    if (selectedForm.requiresSignature) {
      if (!canvas) {
        toast.error('Please provide your signature');
        return;
      }
      signatureData = canvas.toDataURL();
      
      // Check if canvas is empty (only white)
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let isEmpty = true;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] !== 255 || data[i+1] !== 255 || data[i+2] !== 255) {
            isEmpty = false;
            break;
          }
        }
        if (isEmpty) {
          toast.error('Please provide your signature');
          return;
        }
      }
    }

    const signedForm: SignedForm = {
      id: Date.now().toString(),
      formId: selectedForm.id,
      signedAt: new Date().toISOString(),
      signatureData,
      fieldResponses,
    };

    const stored = localStorage.getItem('signedConsentForms');
    const allSigned: SignedForm[] = stored ? JSON.parse(stored) : [];
    allSigned.push(signedForm);
    localStorage.setItem('signedConsentForms', JSON.stringify(allSigned));

    loadSignedForms();
    setIsDialogOpen(false);
    setSelectedForm(null);
    toast.success('Consent form signed successfully!');
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />

        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8 animate-fade-in-down">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">Consent Forms</h1>
              <p className="text-muted-foreground">
                Review and sign required consent forms for {currentYear?.name}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Forms</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{relevantForms.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-success" />
                    <CardDescription>Signed</CardDescription>
                  </div>
                  <CardTitle className="text-3xl font-bricolage text-success">{signedCount}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[120px] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <CardDescription>Pending</CardDescription>
                  </div>
                  <CardTitle className="text-3xl font-bricolage text-amber-500">{pendingCount}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {pendingCount > 0 && (
              <Alert className="mb-6 animate-fade-in">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Action Required</AlertTitle>
                <AlertDescription>
                  You have {pendingCount} consent form{pendingCount > 1 ? 's' : ''} pending your signature.
                </AlertDescription>
              </Alert>
            )}

            {relevantForms.length === 0 ? (
              <Card className="border-dashed animate-fade-in-up">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Consent Forms</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    {purchases.length === 0
                      ? 'Purchase a package to see required consent forms.'
                      : 'No consent forms are required at this time.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                {relevantForms.map((form, index) => {
                  const signed = isFormSigned(form.id);
                  const signedData = signed ? getSignedFormData(form.id) : null;

                  return (
                    <Card 
                      key={form.id} 
                      className={`h-[280px] flex flex-col hover:shadow-lg transition-all duration-300 ${
                        signed ? 'border-success/50 bg-success/5' : ''
                      }`}
                    >
                      <CardHeader className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <FileText className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex gap-2">
                            {form.isRequired && (
                              <Badge variant="destructive">Required</Badge>
                            )}
                            {signed ? (
                              <Badge className="bg-success">Signed</Badge>
                            ) : (
                              <Badge variant="outline">Pending</Badge>
                            )}
                          </div>
                        </div>
                        <CardTitle className="font-bricolage">{form.title}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {form.description || 'No description provided'}
                        </CardDescription>
                        {signed && signedData && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Signed on {new Date(signedData.signedAt).toLocaleDateString()}
                          </p>
                        )}
                      </CardHeader>
                      <CardFooter className="pt-0">
                        {signed ? (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => openSignDialog(form)}
                          >
                            View Form
                          </Button>
                        ) : (
                          <Button
                            className="w-full rounded-full gap-2"
                            onClick={() => openSignDialog(form)}
                          >
                            <Pen className="w-4 h-4" />
                            Sign Form
                          </Button>
                        )}
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Sign/View Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-bricolage">{selectedForm?.title}</DialogTitle>
                  <DialogDescription>{selectedForm?.description}</DialogDescription>
                </DialogHeader>

                {selectedForm && (
                  <div className="space-y-6 py-4">
                    {/* Form Content */}
                    <div className="bg-muted/50 rounded-lg p-6 whitespace-pre-wrap text-sm">
                      {selectedForm.content}
                    </div>

                    {/* Custom Fields */}
                    {selectedForm.fields && selectedForm.fields.length > 0 && (
                      <div className="space-y-4">
                        <Label className="text-base font-semibold">Please complete the following:</Label>
                        {selectedForm.fields.map((field) => (
                          <div key={field.id} className="space-y-2">
                            <Label className="text-sm">
                              {field.label} {field.required && <span className="text-destructive">*</span>}
                            </Label>
                            {field.type === 'text' && (
                              <Input
                                value={(fieldResponses[field.id] as string) || ''}
                                onChange={(e) => setFieldResponses({
                                  ...fieldResponses,
                                  [field.id]: e.target.value
                                })}
                                placeholder={field.placeholder || 'Enter text...'}
                                disabled={isFormSigned(selectedForm.id)}
                              />
                            )}
                            {field.type === 'paragraph' && (
                              <Textarea
                                value={(fieldResponses[field.id] as string) || ''}
                                onChange={(e) => setFieldResponses({
                                  ...fieldResponses,
                                  [field.id]: e.target.value
                                })}
                                placeholder={field.placeholder || 'Enter text...'}
                                rows={3}
                                disabled={isFormSigned(selectedForm.id)}
                              />
                            )}
                            {field.type === 'checkbox' && (
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  checked={(fieldResponses[field.id] as boolean) || false}
                                  onCheckedChange={(checked) => setFieldResponses({
                                    ...fieldResponses,
                                    [field.id]: checked
                                  })}
                                  disabled={isFormSigned(selectedForm.id)}
                                />
                                <span className="text-sm text-muted-foreground">I agree</span>
                              </div>
                            )}
                            {field.type === 'date' && (
                              <Input
                                type="date"
                                value={(fieldResponses[field.id] as string) || ''}
                                onChange={(e) => setFieldResponses({
                                  ...fieldResponses,
                                  [field.id]: e.target.value
                                })}
                                disabled={isFormSigned(selectedForm.id)}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Signature Section */}
                    {selectedForm.requiresSignature && (
                      <div className="space-y-3 border-t pt-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-base font-semibold">
                            Parent/Guardian Signature <span className="text-destructive">*</span>
                          </Label>
                          {!isFormSigned(selectedForm.id) && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={clearSignature}
                            >
                              Clear
                            </Button>
                          )}
                        </div>
                        
                        {isFormSigned(selectedForm.id) ? (
                          <div className="border rounded-lg overflow-hidden">
                            <img 
                              src={getSignedFormData(selectedForm.id)?.signatureData} 
                              alt="Signature"
                              className="w-full h-24 object-contain bg-white"
                            />
                          </div>
                        ) : (
                          <canvas
                            ref={canvasRef}
                            width={600}
                            height={100}
                            className="border-2 border-dashed rounded-lg cursor-crosshair bg-white w-full"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                          />
                        )}
                        
                        <p className="text-xs text-muted-foreground">
                          By signing above, I acknowledge that I have read and agree to the terms of this consent form.
                        </p>
                      </div>
                    )}

                    {/* Agreement Checkbox */}
                    {!isFormSigned(selectedForm.id) && (
                      <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
                        <Checkbox
                          id="agreement"
                          checked={(fieldResponses['_agreement'] as boolean) || false}
                          onCheckedChange={(checked) => setFieldResponses({
                            ...fieldResponses,
                            ['_agreement']: checked
                          })}
                        />
                        <label htmlFor="agreement" className="text-sm leading-relaxed cursor-pointer">
                          I have read and understood the above consent form, and I agree to the terms stated therein.
                        </label>
                      </div>
                    )}
                  </div>
                )}

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    {isFormSigned(selectedForm?.id || '') ? 'Close' : 'Cancel'}
                  </Button>
                  {selectedForm && !isFormSigned(selectedForm.id) && (
                    <Button
                      onClick={handleSubmit}
                      className="rounded-full"
                      disabled={!fieldResponses['_agreement']}
                    >
                      Sign & Submit
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
