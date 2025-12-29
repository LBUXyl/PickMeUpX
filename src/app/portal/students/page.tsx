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
import { Plus, Edit, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  allergies: string;
  yearId: string;
  createdAt: string;
}

export default function StudentsPage() {
  const router = useRouter();
  const { currentYear } = useYear();
  const [students, setStudents] = useState<Student[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  useEffect(() => {
    loadStudents();
  }, [currentYear]);

  const loadStudents = () => {
    const stored = localStorage.getItem('students');
    if (stored) {
      const allStudents = JSON.parse(stored);
      // Filter by current year
      const filteredStudents = currentYear
        ? allStudents.filter((s: Student) => s.yearId === currentYear.id)
        : allStudents;
      setStudents(filteredStudents);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const student: Student = {
      id: editingStudent?.id || Date.now().toString(),
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      dateOfBirth: formData.get('dateOfBirth') as string,
      allergies: formData.get('allergies') as string,
      yearId: currentYear?.id || '',
      createdAt: editingStudent?.createdAt || new Date().toISOString(),
    };

    const stored = localStorage.getItem('students');
    const allStudents: Student[] = stored ? JSON.parse(stored) : [];

    if (editingStudent) {
      const updated = allStudents.map(s => s.id === student.id ? student : s);
      localStorage.setItem('students', JSON.stringify(updated));
      toast.success('Student updated successfully');
    } else {
      allStudents.push(student);
      localStorage.setItem('students', JSON.stringify(allStudents));
      toast.success('Student added successfully');
    }

    loadStudents();
    setIsDialogOpen(false);
    setEditingStudent(null);
  };

  const handleDelete = (id: string) => {
    const stored = localStorage.getItem('students');
    if (stored) {
      const allStudents = JSON.parse(stored);
      const filtered = allStudents.filter((s: Student) => s.id !== id);
      localStorage.setItem('students', JSON.stringify(filtered));
      loadStudents();
      toast.success('Student removed');
    }
  };

  const openEditDialog = (student: Student) => {
    setEditingStudent(student);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingStudent(null);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Students</h1>
                <p className="text-muted-foreground">
                  Manage student enrollments for {currentYear?.name}
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <form onSubmit={handleSubmit}>
                    <DialogHeader>
                      <DialogTitle className="font-bricolage">
                        {editingStudent ? 'Edit Student' : 'Add New Student'}
                      </DialogTitle>
                      <DialogDescription>
                        Enter student information and enrollment details
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            name="firstName"
                            defaultValue={editingStudent?.firstName}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            defaultValue={editingStudent?.lastName}
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="dateOfBirth">Date of Birth</Label>
                        <Input
                          id="dateOfBirth"
                          name="dateOfBirth"
                          type="date"
                          defaultValue={editingStudent?.dateOfBirth}
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="allergies">Allergies & Special Notes</Label>
                        <Textarea
                          id="allergies"
                          name="allergies"
                          defaultValue={editingStudent?.allergies}
                          placeholder="List any allergies, dietary restrictions, or special care requirements..."
                          rows={4}
                        />
                      </div>
                    </div>
                    
                    <DialogFooter>
                      <Button type="submit" className="rounded-full">
                        {editingStudent ? 'Update' : 'Add'} Student
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {students.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Students Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md mb-6">
                    Start by adding your first student to begin the enrollment process
                  </p>
                  <Button onClick={openAddDialog} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Student
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-bricolage">Enrolled Students</CardTitle>
                  <CardDescription>
                    {students.length} {students.length === 1 ? 'student' : 'students'} enrolled this year
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Date of Birth</TableHead>
                        <TableHead>Allergies</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">
                            {student.firstName} {student.lastName}
                          </TableCell>
                          <TableCell>
                            {new Date(student.dateOfBirth).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {student.allergies || 'None'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditDialog(student)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(student.id)}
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
