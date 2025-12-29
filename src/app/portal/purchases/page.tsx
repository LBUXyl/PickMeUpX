'use client';

import { useState, useEffect, useRef } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Package, Building2, MapPin, Download, Clock, Receipt } from 'lucide-react';
import { useYear } from '@/contexts/YearContext';
import { toast } from 'sonner';

interface Purchase {
  id: string;
  packageId: string;
  packageName: string;
  studentId: string;
  studentName: string;
  clubId: string;
  locationId: string;
  amount: number;
  purchaseDate: string;
  yearId: string;
  type?: string;
  hours?: number;
}

interface Club {
  id: string;
  name: string;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
}

export default function PurchasesPage() {
  const { currentYear } = useYear();
  const [packagePurchases, setPackagePurchases] = useState<Purchase[]>([]);
  const [hoursPurchases, setHoursPurchases] = useState<Purchase[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    loadPurchases();
    loadHoursPurchases();
    loadClubs();
    loadLocations();
  }, [currentYear]);

  const loadPurchases = () => {
    const stored = localStorage.getItem('purchasedPackages');
    if (stored) {
      const allPurchases = JSON.parse(stored);
      const filtered = currentYear
        ? allPurchases.filter((p: Purchase) => p.yearId === currentYear.id)
        : allPurchases;
      setPackagePurchases(filtered);
    }
  };

  const loadHoursPurchases = () => {
    const stored = localStorage.getItem('extraHoursPurchases');
    if (stored) {
      const allPurchases = JSON.parse(stored);
      const filtered = currentYear
        ? allPurchases.filter((p: Purchase) => p.yearId === currentYear.id)
        : allPurchases;
      setHoursPurchases(filtered);
    }
  };

  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      setClubs(JSON.parse(stored));
    }
  };

  const loadLocations = () => {
    const stored = localStorage.getItem('locations');
    if (stored) {
      setLocations(JSON.parse(stored));
    }
  };

  const getClubName = (clubId: string) => {
    return clubs.find(c => c.id === clubId)?.name || 'N/A';
  };

  const getLocationName = (locationId: string) => {
    return locations.find(l => l.id === locationId)?.name || 'N/A';
  };

  const totalPackagesSpent = packagePurchases.reduce((sum, p) => sum + p.amount, 0);
  const totalHoursSpent = hoursPurchases.reduce((sum, p) => sum + p.amount, 0);
  const totalSpent = totalPackagesSpent + totalHoursSpent;

  const generateReceipt = (purchase: Purchase, type: 'package' | 'hours') => {
    const receiptContent = `
╔════════════════════════════════════════════════════════════╗
║                     CHILDCARE PORTAL                        ║
║                       RECEIPT                               ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  Receipt No: ${purchase.id.padEnd(38)}║
║  Date: ${new Date(purchase.purchaseDate).toLocaleDateString().padEnd(43)}║
║                                                            ║
╠════════════════════════════════════════════════════════════╣
║  PURCHASE DETAILS                                          ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  Type: ${type === 'package' ? 'Package Purchase'.padEnd(43) : 'Extra Hours'.padEnd(43)}║
║  Item: ${purchase.packageName.padEnd(43)}║
║  Student: ${purchase.studentName.padEnd(40)}║
${type === 'package' ? `║  Club: ${getClubName(purchase.clubId).padEnd(42)}║\n║  Location: ${getLocationName(purchase.locationId).padEnd(38)}║` : `║  Hours: ${(purchase.hours || 0).toString().padEnd(42)}║`}
║                                                            ║
╠════════════════════════════════════════════════════════════╣
║  PAYMENT SUMMARY                                           ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  Subtotal:                               €${purchase.amount.toFixed(2).padStart(8)}    ║
║  Tax (0%):                               €0.00        ║
║  ─────────────────────────────────────────────────         ║
║  TOTAL PAID:                             €${purchase.amount.toFixed(2).padStart(8)}    ║
║                                                            ║
╠════════════════════════════════════════════════════════════╣
║  Payment Status: PAID                                      ║
║  Year: ${(currentYear?.name || 'N/A').padEnd(43)}║
║                                                            ║
╠════════════════════════════════════════════════════════════╣
║           Thank you for choosing our services!             ║
║                                                            ║
║  Questions? Contact support@childcareportal.com            ║
╚════════════════════════════════════════════════════════════╝
    `.trim();

    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${purchase.id}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Receipt downloaded successfully!');
  };

  const generateInvoice = (purchase: Purchase, type: 'package' | 'hours') => {
    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <title>Invoice - ${purchase.id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; padding: 40px; background: #f5f5f5; }
    .invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #0D7C7A; padding-bottom: 20px; }
    .logo { font-size: 24px; font-weight: bold; color: #0D7C7A; }
    .invoice-title { font-size: 32px; color: #333; }
    .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .info-block h3 { color: #666; font-size: 12px; text-transform: uppercase; margin-bottom: 5px; }
    .info-block p { color: #333; font-size: 14px; line-height: 1.6; }
    .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
    .items-table th { background: #0D7C7A; color: white; padding: 12px; text-align: left; }
    .items-table td { padding: 12px; border-bottom: 1px solid #eee; }
    .total-section { text-align: right; }
    .total-row { display: flex; justify-content: flex-end; margin-bottom: 8px; }
    .total-label { width: 150px; text-align: right; padding-right: 20px; color: #666; }
    .total-value { width: 100px; text-align: right; font-weight: bold; }
    .grand-total { font-size: 20px; color: #0D7C7A; border-top: 2px solid #0D7C7A; padding-top: 10px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 12px; }
    .status { display: inline-block; padding: 5px 15px; background: #4ade80; color: white; border-radius: 20px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="invoice">
    <div class="header">
      <div class="logo">Childcare Portal</div>
      <div class="invoice-title">INVOICE</div>
    </div>
    
    <div class="info-section">
      <div class="info-block">
        <h3>Invoice To</h3>
        <p>Parent/Guardian<br>${purchase.studentName}'s Family</p>
      </div>
      <div class="info-block">
        <h3>Invoice Details</h3>
        <p>Invoice #: ${purchase.id}<br>Date: ${new Date(purchase.purchaseDate).toLocaleDateString()}<br>Year: ${currentYear?.name || 'N/A'}</p>
      </div>
      <div class="info-block">
        <h3>Status</h3>
        <span class="status">PAID</span>
      </div>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th>Description</th>
          <th>Student</th>
          <th>${type === 'package' ? 'Club/Location' : 'Hours'}</th>
          <th style="text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${purchase.packageName}</td>
          <td>${purchase.studentName}</td>
          <td>${type === 'package' ? `${getClubName(purchase.clubId)} / ${getLocationName(purchase.locationId)}` : `${purchase.hours || 0} hours`}</td>
          <td style="text-align: right;">€${purchase.amount.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <div class="total-section">
      <div class="total-row">
        <span class="total-label">Subtotal:</span>
        <span class="total-value">€${purchase.amount.toFixed(2)}</span>
      </div>
      <div class="total-row">
        <span class="total-label">Tax (0%):</span>
        <span class="total-value">€0.00</span>
      </div>
      <div class="total-row grand-total">
        <span class="total-label">Total:</span>
        <span class="total-value">€${purchase.amount.toFixed(2)}</span>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for your business!</p>
      <p>Questions? Contact support@childcareportal.com</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${purchase.id}-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Invoice downloaded successfully!');
  };

  return (
    <ProtectedRoute allowedRole="Parent">
      <div className="min-h-screen bg-lemonade">
        <Navbar />
        <Sidebar />

        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="mb-8 animate-fade-in-down">
              <h1 className="text-4xl font-bricolage font-extrabold mb-2">My Purchases</h1>
              <p className="text-muted-foreground">
                View your purchased packages and extra hours for {currentYear?.name}
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="h-[140px] flex flex-col justify-between animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Packages</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{packagePurchases.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[140px] flex flex-col justify-between animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Extra Hours Purchases</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{hoursPurchases.length}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[140px] flex flex-col justify-between animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Total Spent</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">€{totalSpent.toFixed(2)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[140px] flex flex-col justify-between animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader className="pb-2">
                  <CardDescription>Year</CardDescription>
                  <CardTitle className="text-3xl font-bricolage">{currentYear?.name}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Tabs for different purchase types */}
            <Tabs defaultValue="packages" className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <TabsList className="mb-4">
                <TabsTrigger value="packages" className="gap-2">
                  <Package className="w-4 h-4" />
                  Packages ({packagePurchases.length})
                </TabsTrigger>
                <TabsTrigger value="hours" className="gap-2">
                  <Clock className="w-4 h-4" />
                  Extra Hours ({hoursPurchases.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="packages">
                {packagePurchases.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-bricolage font-bold mb-2">No Package Purchases Yet</h3>
                      <p className="text-muted-foreground text-center max-w-md">
                        You haven't purchased any packages for the current year. Browse available packages to get started.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage">Package Purchase History</CardTitle>
                      <CardDescription>
                        All packages purchased for {currentYear?.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Package</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead>Club</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {packagePurchases.map((purchase) => (
                            <TableRow key={purchase.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Package className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{purchase.packageName}</span>
                                </div>
                              </TableCell>
                              <TableCell>{purchase.studentName}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Building2 className="w-3 h-3" />
                                  {getClubName(purchase.clubId)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <MapPin className="w-3 h-3" />
                                  {getLocationName(purchase.locationId)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge className="bg-primary text-primary-foreground">
                                  ${purchase.amount}
                                </Badge>
                              </TableCell>
                              <TableCell className="font-jetbrains text-sm">
                                {new Date(purchase.purchaseDate).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => generateReceipt(purchase, 'package')}
                                    className="gap-1"
                                  >
                                    <Receipt className="w-4 h-4" />
                                    Receipt
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => generateInvoice(purchase, 'package')}
                                    className="gap-1"
                                  >
                                    <Download className="w-4 h-4" />
                                    Invoice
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
              </TabsContent>

              <TabsContent value="hours">
                {hoursPurchases.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <Clock className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-bricolage font-bold mb-2">No Extra Hours Purchased Yet</h3>
                      <p className="text-muted-foreground text-center max-w-md">
                        You haven't purchased any extra hours for the current year.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage">Extra Hours Purchase History</CardTitle>
                      <CardDescription>
                        All extra hours purchased for {currentYear?.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Package</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead>Hours</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {hoursPurchases.map((purchase) => (
                            <TableRow key={purchase.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-primary" />
                                  <span className="font-medium">{purchase.packageName}</span>
                                </div>
                              </TableCell>
                              <TableCell>{purchase.studentName}</TableCell>
                              <TableCell>
                                <Badge variant="secondary">
                                  {purchase.hours} hours
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge className="bg-primary text-primary-foreground">
                                  ${purchase.amount}
                                </Badge>
                              </TableCell>
                              <TableCell className="font-jetbrains text-sm">
                                {new Date(purchase.purchaseDate).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => generateReceipt(purchase, 'hours')}
                                    className="gap-1"
                                  >
                                    <Receipt className="w-4 h-4" />
                                    Receipt
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => generateInvoice(purchase, 'hours')}
                                    className="gap-1"
                                  >
                                    <Download className="w-4 h-4" />
                                    Invoice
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
              </TabsContent>
            </Tabs>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
