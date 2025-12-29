'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, AlertTriangle, CheckCircle, Plus, Minus, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';
import { toast } from 'sonner';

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

interface HoursPackage {
  id: string;
  name: string;
  hours: number;
  price: number;
  description: string;
}

const hoursPackages: HoursPackage[] = [
  {
    id: 'pkg-1',
    name: 'Single Hour',
    hours: 1,
    price: 15,
    description: 'Perfect for occasional extra time needed',
  },
  {
    id: 'pkg-5',
    name: '5 Hour Bundle',
    hours: 5,
    price: 65,
    description: 'Save €10 with our small bundle',
  },
  {
    id: 'pkg-10',
    name: '10 Hour Bundle',
    hours: 10,
    price: 120,
    description: 'Save €30 - Most popular choice',
  },
  {
    id: 'pkg-20',
    name: '20 Hour Bundle',
    hours: 20,
    price: 220,
    description: 'Save €80 - Best value for regular use',
  },
];

export default function ExtraHoursPage() {
  const router = useRouter();
  const { currentYear } = useYear();
  const [students, setStudents] = useState<Student[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<HoursPackage | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hoursBalance, setHoursBalance] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    loadStudents();
    loadGuardians();
    loadHoursBalance();
  }, [currentYear]);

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

  const loadHoursBalance = () => {
    const stored = localStorage.getItem('extraHoursBalance');
    if (stored) {
      setHoursBalance(JSON.parse(stored));
    }
  };

  const canPurchase = students.length > 0 && guardians.length > 0;

  const handlePurchaseClick = (pkg: HoursPackage) => {
    if (!canPurchase) {
      toast.error('Please enroll at least one student and add a guardian before purchasing extra hours.');
      return;
    }
    setSelectedPackage(pkg);
    setSelectedStudentId('');
    setQuantity(1);
    setIsDialogOpen(true);
  };

  const handlePurchase = () => {
    if (!selectedPackage || !selectedStudentId) {
      toast.error('Please select a student');
      return;
    }

    const student = students.find(s => s.id === selectedStudentId);
    const totalHours = selectedPackage.hours * quantity;
    const totalPrice = selectedPackage.price * quantity;

    // Save purchase
    const purchase = {
      id: Date.now().toString(),
      type: 'extra-hours',
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      studentId: selectedStudentId,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
      hours: totalHours,
      amount: totalPrice,
      purchaseDate: new Date().toISOString(),
      yearId: currentYear?.id,
    };

    const stored = localStorage.getItem('extraHoursPurchases');
    const purchases = stored ? JSON.parse(stored) : [];
    purchases.push(purchase);
    localStorage.setItem('extraHoursPurchases', JSON.stringify(purchases));

    // Update balance
    const currentBalance = hoursBalance[selectedStudentId] || 0;
    const newBalance = { ...hoursBalance, [selectedStudentId]: currentBalance + totalHours };
    setHoursBalance(newBalance);
    localStorage.setItem('extraHoursBalance', JSON.stringify(newBalance));

    toast.success(`${totalHours} extra hours purchased for ${student?.firstName}!`);
    setIsDialogOpen(false);
    setSelectedPackage(null);
  };

  const getStudentBalance = (studentId: string) => {
    return hoursBalance[studentId] || 0;
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8 animate-fade-in-down">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">Extra Hours</h1>
              <p className="text-muted-foreground">
                Purchase additional childcare hours for {currentYear?.name}
              </p>
            </div>

            {/* Validation Warning */}
            {!canPurchase && (
              <Alert variant="destructive" className="mb-6 animate-fade-in">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Action Required</AlertTitle>
                <AlertDescription>
                  {students.length === 0 && guardians.length === 0 && (
                    <>You must enroll at least one student and add a guardian before purchasing extra hours.</>
                  )}
                  {students.length === 0 && guardians.length > 0 && (
                    <>You must enroll at least one student before purchasing extra hours.</>
                  )}
                  {students.length > 0 && guardians.length === 0 && (
                    <>You must add at least one guardian before purchasing extra hours.</>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Student Hours Balance */}
            {students.length > 0 && (
              <Card className="mb-8 animate-fade-in-up">
                <CardHeader>
                  <CardTitle className="font-bricolage text-lg">Hours Balance by Student</CardTitle>
                  <CardDescription>Track remaining extra hours for each enrolled student</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {students.map((student) => (
                      <div 
                        key={student.id} 
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors duration-200"
                      >
                        <div>
                          <p className="font-medium">{student.firstName} {student.lastName}</p>
                          <p className="text-xs text-muted-foreground">Available hours</p>
                        </div>
                        <Badge variant="secondary" className="text-lg px-4 py-1">
                          <Clock className="w-4 h-4 mr-2" />
                          {getStudentBalance(student.id)}h
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Hours Packages */}
            <h2 className="text-2xl font-bricolage font-extrabold mb-6">Purchase Extra Hours</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {hoursPackages.map((pkg, index) => (
                <Card 
                  key={pkg.id} 
                  className="flex flex-col h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Clock className="w-6 h-6 text-primary" />
                      </div>
                      {pkg.id === 'pkg-10' && (
                        <Badge className="bg-accent text-accent-foreground">Popular</Badge>
                      )}
                    </div>
                    <CardTitle className="font-bricolage">{pkg.name}</CardTitle>
                    <CardDescription className="min-h-[40px]">{pkg.description}</CardDescription>
                    <div className="mt-4">
                      <div className="text-3xl font-bricolage font-extrabold text-primary">
                        €{pkg.price}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {pkg.hours} hour{pkg.hours > 1 ? 's' : ''} • €{(pkg.price / pkg.hours).toFixed(2)}/hr
                      </p>
                    </div>
                  </CardHeader>
                  <CardFooter className="pt-0">
                    <Button
                      className="w-full rounded-full group-hover:shadow-md transition-all duration-300"
                      onClick={() => handlePurchaseClick(pkg)}
                      disabled={!canPurchase}
                    >
                      {canPurchase ? 'Purchase' : 'Complete Setup First'}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            {/* Purchase Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="font-bricolage">Purchase Extra Hours</DialogTitle>
                  <DialogDescription>
                    Complete your extra hours purchase
                  </DialogDescription>
                </DialogHeader>

                {selectedPackage && (
                  <div className="space-y-6 py-4">
                    {/* Student Selection */}
                    <div className="space-y-2">
                      <Label>Select Student</Label>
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

                    {/* Quantity Selection */}
                    <div className="space-y-2">
                      <Label>Quantity</Label>
                      <div className="flex items-center gap-4">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={quantity <= 1}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="text-2xl font-bricolage font-bold w-12 text-center">
                          {quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(quantity + 1)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="bg-muted/50 rounded-lg p-4">
                      <h4 className="font-semibold mb-4">Purchase Summary</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>{selectedPackage.name}</span>
                          <span>€{selectedPackage.price} x {quantity}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Total Hours</span>
                          <span>{selectedPackage.hours * quantity} hours</span>
                        </div>
                        <div className="border-t pt-2 mt-2">
                          <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>€{selectedPackage.price * quantity}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        Hours will be added to the selected student's balance immediately.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handlePurchase}
                    disabled={!selectedStudentId}
                    className="rounded-full"
                  >
                    Confirm Purchase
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
