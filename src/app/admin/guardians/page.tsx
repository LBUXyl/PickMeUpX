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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { 
  Search, 
  Mail, 
  Send, 
  Users, 
  Eye, 
  MessageSquare,
  UserPlus,
  Phone,
  Bell,
  CheckCircle2,
  X,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  relationship: string;
  companyId?: string;
  createdAt: string;
  firstLoginNotified?: boolean;
  newsletterSubscribed?: boolean;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  guardianIds?: string[];
}

export default function AdminGuardiansPage() {
  const { currentCompany } = useCompany();
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState<Guardian | null>(null);
  const [selectedGuardians, setSelectedGuardians] = useState<string[]>([]);
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedGuardian, setSelectedGuardian] = useState<Guardian | null>(null);
  const [messageSubject, setMessageSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sendOnFirstLogin, setSendOnFirstLogin] = useState(false);

  useEffect(() => {
    loadGuardians();
    loadStudents();
  }, [currentCompany]);

  const loadGuardians = () => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      const allGuardians = JSON.parse(stored);
      // Load all guardians - include those without companyId (created by parents) 
      // and those assigned to current company
      const filtered = currentCompany 
        ? allGuardians.filter((g: Guardian) => !g.companyId || g.companyId === currentCompany.id)
        : allGuardians;
      setGuardians(filtered);
    }
  };

  const loadStudents = () => {
    const stored = localStorage.getItem('students');
    if (stored) {
      setStudents(JSON.parse(stored));
    }
  };

  const filteredGuardians = guardians.filter(guardian => {
    const query = searchQuery.toLowerCase();
    return (
      guardian.firstName.toLowerCase().includes(query) ||
      guardian.lastName.toLowerCase().includes(query) ||
      guardian.email.toLowerCase().includes(query) ||
      guardian.phone?.includes(query)
    );
  });

  const getStudentsForGuardian = (guardianId: string) => {
    return students.filter(s => s.guardianIds?.includes(guardianId));
  };

  const toggleSelectGuardian = (id: string) => {
    setSelectedGuardians(prev => 
      prev.includes(id) 
        ? prev.filter(gId => gId !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedGuardians.length === filteredGuardians.length) {
      setSelectedGuardians([]);
    } else {
      setSelectedGuardians(filteredGuardians.map(g => g.id));
    }
  };

  const handleViewGuardian = (guardian: Guardian) => {
    setSelectedGuardian(guardian);
    setIsViewDialogOpen(true);
  };

  const openMessageDialog = () => {
    if (selectedGuardians.length === 0) {
      toast.error('Please select at least one guardian');
      return;
    }
    setMessageSubject('');
    setMessageBody('');
    setSendOnFirstLogin(false);
    setIsMessageDialogOpen(true);
  };

  const handleSendMessage = () => {
    if (!messageSubject || !messageBody) {
      toast.error('Please fill in subject and message');
      return;
    }

    // In production, this would send actual emails
    // For now, we'll just simulate and store the broadcast
    const broadcast = {
      id: Date.now().toString(),
      subject: messageSubject,
      body: messageBody,
      recipientIds: selectedGuardians,
      recipientCount: selectedGuardians.length,
      sendOnFirstLogin: sendOnFirstLogin,
      sentAt: new Date().toISOString(),
      companyId: currentCompany?.id
    };

    const storedBroadcasts = localStorage.getItem('broadcasts');
    const broadcasts = storedBroadcasts ? JSON.parse(storedBroadcasts) : [];
    broadcasts.push(broadcast);
    localStorage.setItem('broadcasts', JSON.stringify(broadcasts));

    // Mark guardians for first login notification if needed
    if (sendOnFirstLogin) {
      const updatedGuardians = guardians.map(g => {
        if (selectedGuardians.includes(g.id)) {
          return { ...g, pendingFirstLoginMessage: broadcast.id };
        }
        return g;
      });
      localStorage.setItem('guardians', JSON.stringify(updatedGuardians));
      loadGuardians();
    }

    toast.success(`Message ${sendOnFirstLogin ? 'scheduled for first login' : 'sent'} to ${selectedGuardians.length} guardian(s)`);
    setIsMessageDialogOpen(false);
    setSelectedGuardians([]);
  };

  const toggleNewsletterSubscription = (guardian: Guardian) => {
    const updatedGuardians = guardians.map(g => {
      if (g.id === guardian.id) {
        return { ...g, newsletterSubscribed: !g.newsletterSubscribed };
      }
      return g;
    });
    
    const allGuardians = JSON.parse(localStorage.getItem('guardians') || '[]');
    const updated = allGuardians.map((g: Guardian) => {
      const found = updatedGuardians.find(ug => ug.id === g.id);
      return found || g;
    });
    
    localStorage.setItem('guardians', JSON.stringify(updated));
    setGuardians(updatedGuardians);
    toast.success(`Newsletter subscription ${guardian.newsletterSubscribed ? 'disabled' : 'enabled'}`);
  };

  const handleSubmitGuardian = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const guardian: Guardian = {
      id: editingGuardian?.id || Date.now().toString(),
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      relationship: formData.get('relationship') as string,
      companyId: currentCompany?.id,
      createdAt: editingGuardian?.createdAt || new Date().toISOString(),
      newsletterSubscribed: editingGuardian?.newsletterSubscribed || false,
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
    setIsAddDialogOpen(false);
    setEditingGuardian(null);
  };

  const handleDeleteGuardian = (id: string) => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      const allGuardians = JSON.parse(stored);
      const filtered = allGuardians.filter((g: Guardian) => g.id !== id);
      localStorage.setItem('guardians', JSON.stringify(filtered));
      loadGuardians();
      toast.success('Guardian removed');
    }
  };

  const openEditGuardianDialog = (guardian: Guardian) => {
    setEditingGuardian(guardian);
    setIsAddDialogOpen(true);
  };

  const openAddGuardianDialog = () => {
    setEditingGuardian(null);
    setIsAddDialogOpen(true);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Manage Guardians</h1>
                <p className="text-muted-foreground">
                  View all guardians and send newsletters or broadcasts
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={openAddGuardianDialog} className="rounded-full" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Guardian
                </Button>
                {selectedGuardians.length > 0 && (
                  <Button onClick={openMessageDialog} className="rounded-full">
                    <Send className="w-4 h-4 mr-2" />
                    Message ({selectedGuardians.length})
                  </Button>
                )}
              </div>
            </div>

            {/* Search and Filters */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search by name, email, or phone..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {filteredGuardians.length} guardian(s) found
                  </div>
                </div>
              </CardContent>
            </Card>

            {guardians.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <UserPlus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Guardians Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    Guardians will appear here once parents register and add their guardian information.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-bricolage">All Guardians</CardTitle>
                  <CardDescription>
                    Select guardians to send newsletters or broadcast messages
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox 
                            checked={selectedGuardians.length === filteredGuardians.length && filteredGuardians.length > 0}
                            onCheckedChange={toggleSelectAll}
                          />
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Relationship</TableHead>
                        <TableHead>Students</TableHead>
                        <TableHead>Newsletter</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredGuardians.map((guardian) => {
                        const guardianStudents = getStudentsForGuardian(guardian.id);
                        return (
                          <TableRow key={guardian.id}>
                            <TableCell>
                              <Checkbox 
                                checked={selectedGuardians.includes(guardian.id)}
                                onCheckedChange={() => toggleSelectGuardian(guardian.id)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">
                              {guardian.firstName} {guardian.lastName}
                            </TableCell>
                            <TableCell>
                              <a href={`mailto:${guardian.email}`} className="text-primary hover:underline flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {guardian.email}
                              </a>
                            </TableCell>
                            <TableCell>
                              {guardian.phone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-muted-foreground" />
                                  {guardian.phone}
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{guardian.relationship || 'Parent'}</Badge>
                            </TableCell>
                            <TableCell>
                              {guardianStudents.length > 0 ? (
                                <div className="flex items-center gap-1">
                                  <Users className="w-3 h-3 text-muted-foreground" />
                                  {guardianStudents.length}
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-xs">None</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Switch
                                checked={guardian.newsletterSubscribed || false}
                                onCheckedChange={() => toggleNewsletterSubscription(guardian)}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewGuardian(guardian)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditGuardianDialog(guardian)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => handleDeleteGuardian(guardian.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* View Guardian Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="font-bricolage">Guardian Details</DialogTitle>
                </DialogHeader>
                
                {selectedGuardian && (
                  <div className="space-y-4 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                        {selectedGuardian.firstName.charAt(0)}{selectedGuardian.lastName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bricolage font-bold">
                          {selectedGuardian.firstName} {selectedGuardian.lastName}
                        </h3>
                        <p className="text-muted-foreground">{selectedGuardian.relationship || 'Parent'}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <a href={`mailto:${selectedGuardian.email}`} className="text-primary hover:underline">
                          {selectedGuardian.email}
                        </a>
                      </div>
                      {selectedGuardian.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span>{selectedGuardian.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <Bell className="w-4 h-4 text-muted-foreground" />
                        <span>
                          Newsletter: {selectedGuardian.newsletterSubscribed ? 'Subscribed' : 'Not subscribed'}
                        </span>
                      </div>
                    </div>

                    {getStudentsForGuardian(selectedGuardian.id).length > 0 && (
                      <div className="pt-4 border-t">
                        <h4 className="font-semibold mb-2">Associated Students</h4>
                        <div className="space-y-2">
                          {getStudentsForGuardian(selectedGuardian.id).map(student => (
                            <div key={student.id} className="flex items-center gap-2 text-sm">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              {student.firstName} {student.lastName}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>

            {/* Send Message Dialog */}
            <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle className="font-bricolage flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Send Message
                  </DialogTitle>
                  <DialogDescription>
                    Send a newsletter or broadcast to {selectedGuardians.length} selected guardian(s)
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="space-y-0.5">
                      <Label className="text-base">Send on First Login</Label>
                      <p className="text-sm text-muted-foreground">
                        The message will be shown when the guardian logs in for the first time
                      </p>
                    </div>
                    <Switch
                      checked={sendOnFirstLogin}
                      onCheckedChange={setSendOnFirstLogin}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={messageSubject}
                      onChange={(e) => setMessageSubject(e.target.value)}
                      placeholder="Enter message subject..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="body">Message</Label>
                    <Textarea
                      id="body"
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      placeholder="Write your message here..."
                      rows={6}
                    />
                  </div>

                  <div className="p-3 bg-primary/5 rounded-lg text-sm">
                    <div className="flex items-center gap-2 text-primary font-medium mb-1">
                      <Users className="w-4 h-4" />
                      Recipients ({selectedGuardians.length})
                    </div>
                    <div className="text-muted-foreground">
                      {guardians
                        .filter(g => selectedGuardians.includes(g.id))
                        .map(g => `${g.firstName} ${g.lastName}`)
                        .slice(0, 5)
                        .join(', ')}
                      {selectedGuardians.length > 5 && ` and ${selectedGuardians.length - 5} more...`}
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSendMessage} className="rounded-full">
                    <Send className="w-4 h-4 mr-2" />
                    {sendOnFirstLogin ? 'Schedule Message' : 'Send Now'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Add/Edit Guardian Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmitGuardian}>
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
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        defaultValue={editingGuardian?.email}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        defaultValue={editingGuardian?.phone}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="relationship">Relationship</Label>
                      <Select name="relationship" defaultValue={editingGuardian?.relationship || 'Parent'}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Parent">Parent</SelectItem>
                          <SelectItem value="Guardian">Guardian</SelectItem>
                          <SelectItem value="Grandparent">Grandparent</SelectItem>
                          <SelectItem value="Relative">Relative</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="rounded-full">
                      {editingGuardian ? 'Update Guardian' : 'Add Guardian'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
