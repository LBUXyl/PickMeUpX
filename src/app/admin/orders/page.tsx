'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign, 
  Eye,
  AlertTriangle,
  CreditCard,
  Receipt,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

type OrderStatus = 'pending' | 'approved' | 'rejected';

interface Order {
  id: string;
  purchaseId: string;
  packageName: string;
  studentName: string;
  guardianName: string;
  guardianEmail: string;
  amount: number;
  status: OrderStatus;
  paymentDate: string;
  processedDate?: string;
  rejectionReason?: string;
  yearId: string;
  companyId?: string;
}

interface Purchase {
  id: string;
  packageId: string;
  packageName: string;
  studentId: string;
  studentName: string;
  amount: number;
  purchaseDate: string;
  yearId: string;
  selectedDays?: string[];
}

export default function AdminOrdersPage() {
  const { currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadOrders();
  }, [currentYear, currentCompany, showAllYears]);

  const loadOrders = () => {
    // Load existing orders
    const storedOrders = localStorage.getItem('orders');
    let allOrders: Order[] = storedOrders ? JSON.parse(storedOrders) : [];

    // Check for new purchases that don't have orders yet
    const storedPurchases = localStorage.getItem('purchasedPackages');
    if (storedPurchases) {
      const purchases: Purchase[] = JSON.parse(storedPurchases);
      const existingPurchaseIds = new Set(allOrders.map(o => o.purchaseId));
      
      purchases.forEach(purchase => {
        if (!existingPurchaseIds.has(purchase.id)) {
          // Create a new order for this purchase
          const newOrder: Order = {
            id: `order_${Date.now()}_${purchase.id}`,
            purchaseId: purchase.id,
            packageName: purchase.packageName,
            studentName: purchase.studentName,
            guardianName: 'Parent User', // In real app, would lookup from guardians
            guardianEmail: 'parent@example.com',
            amount: purchase.amount,
            status: 'pending',
            paymentDate: purchase.purchaseDate,
            yearId: purchase.yearId,
          };
          allOrders.push(newOrder);
        }
      });

      // Save updated orders
      localStorage.setItem('orders', JSON.stringify(allOrders));
    }

    // Filter by current year and company
    const filtered = allOrders.filter((o: Order) => 
      (showAllYears ? true : (currentYear ? o.yearId === currentYear.id : true)) &&
      (currentCompany ? (!o.companyId || o.companyId === currentCompany.id) : true)
    );

    setOrders(filtered);
  };

  const handleApprove = (order: Order) => {
    const updatedOrders = orders.map(o => {
      if (o.id === order.id) {
        return {
          ...o,
          status: 'approved' as OrderStatus,
          processedDate: new Date().toISOString()
        };
      }
      return o;
    });

    // Update all orders in storage
    const storedOrders = localStorage.getItem('orders');
    const allOrders: Order[] = storedOrders ? JSON.parse(storedOrders) : [];
    const updatedAllOrders = allOrders.map(o => {
      const found = updatedOrders.find(uo => uo.id === o.id);
      return found || o;
    });

    localStorage.setItem('orders', JSON.stringify(updatedAllOrders));
    setOrders(updatedOrders);
    toast.success(`Order approved! Payment of €${order.amount.toFixed(2)} has been processed.`);
    setIsDetailsDialogOpen(false);
  };

  const handleReject = () => {
    if (!selectedOrder) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    const updatedOrders = orders.map(o => {
      if (o.id === selectedOrder.id) {
        return {
          ...o,
          status: 'rejected' as OrderStatus,
          processedDate: new Date().toISOString(),
          rejectionReason: rejectionReason
        };
      }
      return o;
    });

    // Update all orders in storage
    const storedOrders = localStorage.getItem('orders');
    const allOrders: Order[] = storedOrders ? JSON.parse(storedOrders) : [];
    const updatedAllOrders = allOrders.map(o => {
      const found = updatedOrders.find(uo => uo.id === o.id);
      return found || o;
    });

    localStorage.setItem('orders', JSON.stringify(updatedAllOrders));
    setOrders(updatedOrders);
    toast.success(`Order rejected. €${selectedOrder.amount.toFixed(2)} will be refunded to the user.`);
    setIsRejectDialogOpen(false);
    setIsDetailsDialogOpen(false);
    setRejectionReason('');
  };

  const openRejectDialog = (order: Order) => {
    setSelectedOrder(order);
    setIsRejectDialogOpen(true);
  };

  const openDetailsDialog = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsDialogOpen(true);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.packageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.guardianName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const approvedCount = orders.filter(o => o.status === 'approved').length;
  const rejectedCount = orders.filter(o => o.status === 'rejected').length;
  const totalRevenue = orders.filter(o => o.status === 'approved').reduce((sum, o) => sum + o.amount, 0);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-warning/10 text-warning border-warning">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="outline" className="bg-success/10 text-success border-success">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Order Management</h1>
                <p className="text-muted-foreground">
                  Review and process payment orders from parents
                </p>
              </div>
              
              <Button variant="outline" onClick={loadOrders} className="rounded-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Pending Orders
                  </CardTitle>
                  <Clock className="w-5 h-5 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage text-warning">{pendingCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Approved Orders
                  </CardTitle>
                  <CheckCircle className="w-5 h-5 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage text-success">{approvedCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Processed successfully</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Rejected Orders
                  </CardTitle>
                  <XCircle className="w-5 h-5 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage text-destructive">{rejectedCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Refunds issued</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow bg-primary/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Revenue
                  </CardTitle>
                  <CreditCard className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-bricolage text-primary">€{totalRevenue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground mt-1">From approved orders</p>
                </CardContent>
              </Card>
            </div>

            {/* Orders Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-bricolage flex items-center gap-2">
                      <Receipt className="w-5 h-5" />
                      All Orders
                    </CardTitle>
                    <CardDescription>
                      {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                  <div className="flex gap-3">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Filter status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="relative w-64">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Search orders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No orders found</p>
                    <p className="text-sm mt-1">Orders will appear here when parents make purchases</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Package</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-mono text-xs">
                            {order.id.slice(0, 12)}...
                          </TableCell>
                          <TableCell className="font-medium">
                            {order.packageName}
                          </TableCell>
                          <TableCell>{order.studentName}</TableCell>
                          <TableCell className="font-medium">
                            €{order.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(order.paymentDate).toLocaleDateString('en-GB')}
                          </TableCell>
                          <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openDetailsDialog(order)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {order.status === 'pending' && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-success hover:text-success"
                                    onClick={() => handleApprove(order)}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => openRejectDialog(order)}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Order Details Dialog */}
            <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="font-bricolage">Order Details</DialogTitle>
                  <DialogDescription>
                    Review the order information below
                  </DialogDescription>
                </DialogHeader>
                
                {selectedOrder && (
                  <div className="space-y-4 py-4">
                    <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Order ID</span>
                        <span className="font-mono text-sm">{selectedOrder.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Status</span>
                        {getStatusBadge(selectedOrder.status)}
                      </div>
                    </div>

                    <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                      <h4 className="font-medium text-sm">Package Details</h4>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Package</span>
                        <span className="font-medium">{selectedOrder.packageName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Student</span>
                        <span>{selectedOrder.studentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Amount</span>
                        <span className="font-bold text-lg">€{selectedOrder.amount.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                      <h4 className="font-medium text-sm">Guardian Details</h4>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Name</span>
                        <span>{selectedOrder.guardianName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Email</span>
                        <span>{selectedOrder.guardianEmail}</span>
                      </div>
                    </div>

                    <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                      <h4 className="font-medium text-sm">Timeline</h4>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Payment Date</span>
                        <span>{new Date(selectedOrder.paymentDate).toLocaleString('en-GB')}</span>
                      </div>
                      {selectedOrder.processedDate && (
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Processed Date</span>
                          <span>{new Date(selectedOrder.processedDate).toLocaleString('en-GB')}</span>
                        </div>
                      )}
                    </div>

                    {selectedOrder.rejectionReason && (
                      <div className="bg-destructive/10 rounded-lg p-4 space-y-2">
                        <h4 className="font-medium text-sm text-destructive flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Rejection Reason
                        </h4>
                        <p className="text-sm">{selectedOrder.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                )}

                <DialogFooter>
                  {selectedOrder?.status === 'pending' && (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={() => openRejectDialog(selectedOrder)}
                        className="text-destructive border-destructive hover:bg-destructive/10"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                      <Button 
                        onClick={() => handleApprove(selectedOrder)}
                        className="bg-success hover:bg-success/90"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve Payment
                      </Button>
                    </>
                  )}
                  {selectedOrder?.status !== 'pending' && (
                    <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                      Close
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Reject Order Dialog */}
            <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
              <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                  <DialogTitle className="font-bricolage text-destructive flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Reject Order
                  </DialogTitle>
                  <DialogDescription>
                    The payment of €{selectedOrder?.amount.toFixed(2)} will be refunded to the user.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason">Rejection Reason</Label>
                    <Textarea
                      id="reason"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Please provide a reason for rejecting this order..."
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground">
                      This reason will be shared with the parent.
                    </p>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleReject}>
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject & Refund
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
