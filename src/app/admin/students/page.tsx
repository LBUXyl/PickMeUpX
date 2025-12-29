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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Users, Plus, Edit, Trash2, Eye, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  allergies: string;
  yearId: string;
  companyId?: string;
  classId?: string;
  createdAt: string;
}

interface Class {
  id: string;
  name: string;
  locationId: string;
  yearId: string;
  companyId: string;
}

interface Guardian {
  id: string;
  firstName: string;
  lastName: string;
}

export default function AdminStudentsPage() {
  const router = useRouter();
  const { years, currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedGuardianIds, setSelectedGuardianIds] = useState<string[]>([]);
  const [guardianSearchQuery, setGuardianSearchQuery] = useState('');

  useEffect(() => {
    loadStudents();
    loadClasses();
    loadGuardians();
  }, [currentYear, currentCompany, showAllYears]);

  const loadStudents = () => {
    const stored = localStorage.getItem('students');
    if (stored) {
      const allStudents = JSON.parse(stored);
      const filtered = allStudents.filter((s: Student) => 
        (showAllYears ? true : (currentYear ? s.yearId === currentYear.id : true)) &&
        (currentCompany ? (s.companyId === currentCompany.id || !s.companyId) : true)
      );
      setStudents(filtered);
    }
  };

  const loadClasses = () => {
    const stored = localStorage.getItem('classes');
    if (stored) {
      const allClasses = JSON.parse(stored);
      const filtered = allClasses.filter((c: Class) => 
        (currentYear ? c.yearId === currentYear.id : true) &&
        (currentCompany ? c.companyId === currentCompany.id : true)
      );
      setClasses(filtered);
    }
  };

  const loadGuardians = () => {
    const stored = localStorage.getItem('guardians');
    if (stored) {
      setGuardians(JSON.parse(stored));
    }
  };

  const filteredStudents = students.filter((student) => {
    const searchLower = searchQuery.toLowerCase();
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return fullName.includes(searchLower);
  });

  const getYearName = (yearId: string) => {
    const year = years.find(y => y.id === yearId);
    return year?.name || 'Unknown';
  };

  const getClassName = (classId?: string) => {
    if (!classId) return null;
    const classItem = classes.find(c => c.id === classId);
    return classItem?.name || null;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!currentYear) {
      toast.error('Please select a year first');
      return;
    }

    const student: Student = {
      id: editingStudent?.id || Date.now().toString(),
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      dateOfBirth: formData.get('dateOfBirth') as string,
      allergies: formData.get('allergies') as string,
      yearId: currentYear.id,
      companyId: currentCompany?.id,
      classId: selectedClassId && selectedClassId !== 'none' ? selectedClassId : undefined,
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

    // Update guardian associations
    const studentGuardiansStored = localStorage.getItem('studentGuardians');
    const allAssociations = studentGuardiansStored ? JSON.parse(studentGuardiansStored) : [];
    
    // Remove old associations for this student
    const filteredAssociations = allAssociations.filter((sg: any) => sg.studentId !== student.id);
    
    // Add new associations
    const newAssociations = selectedGuardianIds.map(guardianId => ({
      studentId: student.id,
      guardianId: guardianId,
      createdAt: new Date().toISOString()
    }));
    
    localStorage.setItem('studentGuardians', JSON.stringify([...filteredAssociations, ...newAssociations]));
    
    // Legacy: Update guardian's studentIds array for backward compatibility
    if (selectedGuardianIds.length > 0) {
      const storedGuardians = localStorage.getItem('guardians');
      if (storedGuardians) {
        const allGuardians = JSON.parse(storedGuardians);
        const updatedGuardians = allGuardians.map((g: any) => {
          if (selectedGuardianIds.includes(g.id)) {
            const existingIds = g.studentIds || [];
            if (!existingIds.includes(student.id)) {
              return { ...g, studentIds: [...existingIds, student.id] };
            }
          }
          return g;
        });
        localStorage.setItem('guardians', JSON.stringify(updatedGuardians));
      }
    }

    loadStudents();
    setIsDialogOpen(false);
    setEditingStudent(null);
    setSelectedClassId('');
    setSelectedGuardianIds([]);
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
    setSelectedClassId(student.classId || '');
    setGuardianSearchQuery('');
    
    // Load associated guardians
    const studentGuardiansStored = localStorage.getItem('studentGuardians');
    if (studentGuardiansStored) {
      const allAssociations = JSON.parse(studentGuardiansStored);
      const studentAssociations = allAssociations.filter((sg: any) => sg.studentId === student.id);
      setSelectedGuardianIds(studentAssociations.map((sg: any) => sg.guardianId));
    }
    
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingStudent(null);
    setSelectedClassId('');
    setSelectedGuardianIds([]);
    setGuardianSearchQuery('');
    setSelectedGuardianIds([]);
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
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Student Enrollments</h1>
                <p className="text-muted-foreground">
                  View all student enrollments for {currentYear?.name}
                </p>
              </div>
              <Button onClick={openAddDialog} className="rounded-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-bricolage">Enrolled Students</CardTitle>
                    <CardDescription>
                      {filteredStudents.length} {filteredStudents.length === 1 ? 'student' : 'students'} enrolled
                    </CardDescription>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 rounded-full"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredStudents.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {searchQuery ? 'No students found matching your search' : 'No students enrolled yet'}
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Date of Birth</TableHead>
                        <TableHead>Year</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Allergies</TableHead>
                        <TableHead>Enrolled</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">
                            {student.firstName} {student.lastName}
                          </TableCell>
                          <TableCell>
                            {new Date(student.dateOfBirth).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-jetbrains">
                              {getYearName(student.yearId)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {getClassName(student.classId) || (
                              <span className="text-muted-foreground text-xs">Not assigned</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {student.allergies || (
                              <span className="text-muted-foreground">None</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(student.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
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
                                className="text-destructive hover:text-destructive"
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
                )}
              </CardContent>
            </Card>

            {/* Add/Edit Student Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle className="font-bricolage">
                      {editingStudent ? 'Edit Student' : 'Add New Student'}
                    </DialogTitle>
                    <DialogDescription>
                      Enter student information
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
                      <Label htmlFor="classId">Assign to Class (Optional)</Label>
                      <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a class" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No class assigned</SelectItem>
                          {classes.map((classItem) => (
                            <SelectItem key={classItem.id} value={classItem.id}>
                              {classItem.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="guardians">Associate Guardians (Optional)</Label>
                      <div className="relative mb-2">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          placeholder="Search guardians by name or email..."
                          value={guardianSearchQuery}
                          onChange={(e) => setGuardianSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <div className="border rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto bg-white">
                        {guardians.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-2">
                            No guardians available
                          </p>
                        ) : (() => {
                          const filteredGuardians = guardians.filter(guardian => {
                            const searchLower = guardianSearchQuery.toLowerCase();
                            const fullName = `${guardian.firstName} ${guardian.lastName}`.toLowerCase();
                            const email = guardian.email.toLowerCase();
                            return fullName.includes(searchLower) || email.includes(searchLower);
                          });

                          return filteredGuardians.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-2">
                              No guardians match your search
                            </p>
                          ) : (
                            filteredGuardians.map((guardian) => (
                              <div
                                key={guardian.id}
                                className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-all duration-200 ${
                                  selectedGuardianIds.includes(guardian.id)
                                    ? 'bg-leafy-green/10 border border-leafy-green/30'
                                    : 'hover:bg-lemonade/50 border border-transparent'
                                }`}
                                onClick={() => {
                                  if (selectedGuardianIds.includes(guardian.id)) {
                                    setSelectedGuardianIds(selectedGuardianIds.filter(id => id !== guardian.id));
                                  } else {
                                    setSelectedGuardianIds([...selectedGuardianIds, guardian.id]);
                                  }
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  <UserPlus className={`w-4 h-4 ${
                                    selectedGuardianIds.includes(guardian.id) 
                                      ? 'text-leafy-green' 
                                      : 'text-muted-foreground'
                                  }`} />
                                  <div>
                                    <p className="text-sm font-medium">
                                      {guardian.firstName} {guardian.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {guardian.email}
                                    </p>
                                  </div>
                                </div>
                                {selectedGuardianIds.includes(guardian.id) && (
                                  <Badge variant="secondary" className="bg-leafy-green/20 text-leafy-green">
                                    Selected
                                  </Badge>
                                )}
                              </div>
                            ))
                          );
                        })()}
                      </div>
                      {selectedGuardianIds.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {selectedGuardianIds.length} guardian(s) selected
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="allergies">Allergies / Medical Notes</Label>
                      <Textarea
                        id="allergies"
                        name="allergies"
                        defaultValue={editingStudent?.allergies}
                        placeholder="List any allergies or medical conditions..."
                        rows={3}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="rounded-full">
                      {editingStudent ? 'Update Student' : 'Add Student'}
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
