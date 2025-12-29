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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CalendarIcon, 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  TableIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  yearId: string;
  companyId?: string;
}

interface Club {
  id: string;
  name: string;
  companyId: string;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
  companyId: string;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  checkInTime?: string;
  checkOutTime?: string;
  clubId?: string;
  locationId?: string;
  companyId?: string;
  notes?: string;
}

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

const statusColors: Record<AttendanceStatus, string> = {
  present: 'bg-success text-success-foreground',
  absent: 'bg-destructive text-destructive-foreground',
  late: 'bg-amber-500 text-white',
  excused: 'bg-blue-500 text-white',
};

const statusIcons: Record<AttendanceStatus, React.ComponentType<{ className?: string }>> = {
  present: CheckCircle,
  absent: XCircle,
  late: Clock,
  excused: AlertCircle,
};

export default function AttendancePage() {
  const { currentYear } = useYear();
  const { currentCompany } = useCompany();
  const [students, setStudents] = useState<Student[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedClubId, setSelectedClubId] = useState<string>('');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);

  useEffect(() => {
    loadStudents();
    loadClubs();
    loadLocations();
    loadAttendance();
  }, [currentYear, currentCompany, selectedDate]);

  useEffect(() => {
    if (selectedClubId) {
      setFilteredLocations(locations.filter(l => l.clubId === selectedClubId));
    } else {
      setFilteredLocations(locations);
    }
  }, [selectedClubId, locations]);

  const loadStudents = () => {
    const stored = localStorage.getItem('students');
    if (stored) {
      const allStudents = JSON.parse(stored);
      const filtered = allStudents.filter((s: Student) => 
        (currentYear ? s.yearId === currentYear.id : true) &&
        (currentCompany ? (s.companyId === currentCompany.id || !s.companyId) : true)
      );
      setStudents(filtered);
    }
  };

  const loadClubs = () => {
    const stored = localStorage.getItem('clubs');
    if (stored) {
      const allClubs: Club[] = JSON.parse(stored);
      const filtered = currentCompany 
        ? allClubs.filter(c => c.companyId === currentCompany.id)
        : [];
      setClubs(filtered);
    }
  };

  const loadLocations = () => {
    const stored = localStorage.getItem('locations');
    if (stored) {
      const allLocations: Location[] = JSON.parse(stored);
      const filtered = currentCompany 
        ? allLocations.filter(l => l.companyId === currentCompany.id)
        : [];
      setLocations(filtered);
    }
  };

  const loadAttendance = () => {
    const stored = localStorage.getItem('attendance');
    if (stored) {
      const allRecords = JSON.parse(stored);
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const filtered = allRecords.filter((r: AttendanceRecord) => 
        r.date === dateStr &&
        (currentCompany ? (r.companyId === currentCompany.id || !r.companyId) : true)
      );
      setAttendance(filtered);
    }
  };

  const getStudentAttendance = (studentId: string): AttendanceRecord | undefined => {
    return attendance.find(a => a.studentId === studentId);
  };

  const updateAttendance = (studentId: string, status: AttendanceStatus) => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const record: AttendanceRecord = {
      id: `${studentId}-${dateStr}`,
      studentId,
      date: dateStr,
      status,
      checkInTime: status === 'present' || status === 'late' ? now : undefined,
      clubId: selectedClubId || undefined,
      locationId: selectedLocationId || undefined,
      companyId: currentCompany?.id,
    };

    const stored = localStorage.getItem('attendance');
    const allRecords: AttendanceRecord[] = stored ? JSON.parse(stored) : [];
    
    const existingIndex = allRecords.findIndex(r => r.id === record.id);
    if (existingIndex >= 0) {
      allRecords[existingIndex] = record;
    } else {
      allRecords.push(record);
    }

    localStorage.setItem('attendance', JSON.stringify(allRecords));
    loadAttendance();
    
    const student = students.find(s => s.id === studentId);
    toast.success(`${student?.firstName} marked as ${status}`);
  };

  const filteredStudents = students.filter(student => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  const stats = {
    total: filteredStudents.length,
    present: attendance.filter(a => a.status === 'present').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    late: attendance.filter(a => a.status === 'late').length,
    excused: attendance.filter(a => a.status === 'excused').length,
    notMarked: filteredStudents.length - attendance.length,
  };

  const goToPreviousDay = () => {
    setSelectedDate(prev => new Date(prev.getTime() - 24 * 60 * 60 * 1000));
  };

  const goToNextDay = () => {
    setSelectedDate(prev => new Date(prev.getTime() + 24 * 60 * 60 * 1000));
  };

  const exportAttendance = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const csvContent = [
      ['Student Name', 'Status', 'Check In', 'Check Out', 'Notes'].join(','),
      ...filteredStudents.map(student => {
        const record = getStudentAttendance(student.id);
        return [
          `"${student.firstName} ${student.lastName}"`,
          record?.status || 'Not Marked',
          record?.checkInTime || '',
          record?.checkOutTime || '',
          record?.notes || '',
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${dateStr}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Attendance exported successfully');
  };

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />

        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-in-down">
              <div>
                <h1 className="text-4xl font-bricolage font-extrabold mb-2">Attendance</h1>
                <p className="text-muted-foreground">
                  Track student attendance for {currentYear?.name}
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={exportAttendance} className="gap-2">
                  <Download className="w-4 h-4" />
                  Export CSV
                </Button>
              </div>
            </div>

            {/* Attendance Rate Overview */}
            <Card className="mb-6 animate-fade-in-up">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bricolage">Attendance Rate for {format(selectedDate, 'MMMM d, yyyy')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                    <div 
                      className="h-full bg-success transition-all duration-500"
                      style={{ width: `${stats.total > 0 ? ((stats.present + stats.late) / stats.total * 100) : 0}%` }}
                    />
                  </div>
                  <span className="text-2xl font-bricolage font-bold text-success">
                    {stats.total > 0 ? Math.round((stats.present + stats.late) / stats.total * 100) : 0}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {stats.present + stats.late} of {stats.total} students present (including late arrivals)
                </p>
              </CardContent>
            </Card>

            {/* Date Navigation & Filters */}
            <Card className="mb-6 animate-fade-in-up">
              <CardContent className="pt-6">
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                  {/* Date Picker */}
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={goToPreviousDay}>
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-[240px] justify-start text-left font-normal",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => date && setSelectedDate(date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Button variant="outline" size="icon" onClick={goToNextDay}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Filters */}
                  <div className="flex flex-wrap gap-4">
                    <Select value={selectedClubId || "all"} onValueChange={(v) => { setSelectedClubId(v === "all" ? "" : v); setSelectedLocationId(''); }}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="All Clubs" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Clubs</SelectItem>
                        {clubs.map((club) => (
                          <SelectItem key={club.id} value={club.id}>
                            {club.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={selectedLocationId || "all"} onValueChange={(v) => setSelectedLocationId(v === "all" ? "" : v)}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="All Locations" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Locations</SelectItem>
                        {filteredLocations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-[200px]"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '0ms' }}>
                <CardHeader className="p-4 pb-2">
                  <CardDescription className="text-xs">Total Students</CardDescription>
                  <CardTitle className="text-2xl font-bricolage">{stats.total}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-success" />
                    <CardDescription className="text-xs">Present</CardDescription>
                  </div>
                  <CardTitle className="text-2xl font-bricolage text-success">{stats.present}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-destructive" />
                    <CardDescription className="text-xs">Absent</CardDescription>
                  </div>
                  <CardTitle className="text-2xl font-bricolage text-destructive">{stats.absent}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <CardDescription className="text-xs">Late</CardDescription>
                  </div>
                  <CardTitle className="text-2xl font-bricolage text-amber-500">{stats.late}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-500" />
                    <CardDescription className="text-xs">Excused</CardDescription>
                  </div>
                  <CardTitle className="text-2xl font-bricolage text-blue-500">{stats.excused}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="h-[100px] animate-fade-in-up" style={{ animationDelay: '250ms' }}>
                <CardHeader className="p-4 pb-2">
                  <CardDescription className="text-xs">Not Marked</CardDescription>
                  <CardTitle className="text-2xl font-bricolage text-muted-foreground">{stats.notMarked}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Attendance Views */}
            {filteredStudents.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bricolage font-bold mb-2">No Students Found</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    {students.length === 0 
                      ? 'No students are enrolled for the current year.'
                      : 'No students match your search criteria.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Tabs defaultValue="grid" className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <TabsList className="mb-4">
                  <TabsTrigger value="grid" className="gap-2">
                    <LayoutGrid className="w-4 h-4" />
                    Grid View
                  </TabsTrigger>
                  <TabsTrigger value="table" className="gap-2">
                    <TableIcon className="w-4 h-4" />
                    Table View
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="grid">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredStudents.map((student, index) => {
                      const record = getStudentAttendance(student.id);
                      const StatusIcon = record ? statusIcons[record.status] : null;

                      return (
                        <Card 
                          key={student.id} 
                          className="hover:shadow-lg transition-all duration-300 h-[200px] flex flex-col"
                        >
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg font-bricolage">
                                  {student.firstName} {student.lastName}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                  {record?.checkInTime && `Checked in: ${record.checkInTime}`}
                                </CardDescription>
                              </div>
                              {record && StatusIcon && (
                                <Badge className={statusColors[record.status]}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                </Badge>
                              )}
                              {!record && (
                                <Badge variant="outline">Not Marked</Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="flex-1 flex items-end pb-4">
                            <div className="grid grid-cols-4 gap-2 w-full">
                              <Button
                                size="sm"
                                variant={record?.status === 'present' ? 'default' : 'outline'}
                                className={cn(
                                  'flex-col h-auto py-2',
                                  record?.status === 'present' && 'bg-success hover:bg-success/90'
                                )}
                                onClick={() => updateAttendance(student.id, 'present')}
                              >
                                <CheckCircle className="w-4 h-4 mb-1" />
                                <span className="text-xs">Present</span>
                              </Button>
                              <Button
                                size="sm"
                                variant={record?.status === 'absent' ? 'default' : 'outline'}
                                className={cn(
                                  'flex-col h-auto py-2',
                                  record?.status === 'absent' && 'bg-destructive hover:bg-destructive/90'
                                )}
                                onClick={() => updateAttendance(student.id, 'absent')}
                              >
                                <XCircle className="w-4 h-4 mb-1" />
                                <span className="text-xs">Absent</span>
                              </Button>
                              <Button
                                size="sm"
                                variant={record?.status === 'late' ? 'default' : 'outline'}
                                className={cn(
                                  'flex-col h-auto py-2',
                                  record?.status === 'late' && 'bg-amber-500 hover:bg-amber-600'
                                )}
                                onClick={() => updateAttendance(student.id, 'late')}
                              >
                                <Clock className="w-4 h-4 mb-1" />
                                <span className="text-xs">Late</span>
                              </Button>
                              <Button
                                size="sm"
                                variant={record?.status === 'excused' ? 'default' : 'outline'}
                                className={cn(
                                  'flex-col h-auto py-2',
                                  record?.status === 'excused' && 'bg-blue-500 hover:bg-blue-600'
                                )}
                                onClick={() => updateAttendance(student.id, 'excused')}
                              >
                                <AlertCircle className="w-4 h-4 mb-1" />
                                <span className="text-xs">Excused</span>
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>

                <TabsContent value="table">
                  <Card>
                    <CardHeader>
                      <CardTitle className="font-bricolage">Attendance Report</CardTitle>
                      <CardDescription>
                        Detailed attendance for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Check In Time</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredStudents.map((student) => {
                            const record = getStudentAttendance(student.id);
                            const StatusIcon = record ? statusIcons[record.status] : null;

                            return (
                              <TableRow key={student.id}>
                                <TableCell className="font-medium">
                                  {student.firstName} {student.lastName}
                                </TableCell>
                                <TableCell>
                                  {record && StatusIcon ? (
                                    <Badge className={statusColors[record.status]}>
                                      <StatusIcon className="w-3 h-3 mr-1" />
                                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">Not Marked</Badge>
                                  )}
                                </TableCell>
                                <TableCell className="font-jetbrains text-sm">
                                  {record?.checkInTime || '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1">
                                    <Button
                                      size="sm"
                                      variant={record?.status === 'present' ? 'default' : 'ghost'}
                                      className={cn(
                                        'h-8 w-8 p-0',
                                        record?.status === 'present' && 'bg-success hover:bg-success/90'
                                      )}
                                      onClick={() => updateAttendance(student.id, 'present')}
                                      title="Present"
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant={record?.status === 'absent' ? 'default' : 'ghost'}
                                      className={cn(
                                        'h-8 w-8 p-0',
                                        record?.status === 'absent' && 'bg-destructive hover:bg-destructive/90'
                                      )}
                                      onClick={() => updateAttendance(student.id, 'absent')}
                                      title="Absent"
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant={record?.status === 'late' ? 'default' : 'ghost'}
                                      className={cn(
                                        'h-8 w-8 p-0',
                                        record?.status === 'late' && 'bg-amber-500 hover:bg-amber-600'
                                      )}
                                      onClick={() => updateAttendance(student.id, 'late')}
                                      title="Late"
                                    >
                                      <Clock className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant={record?.status === 'excused' ? 'default' : 'ghost'}
                                      className={cn(
                                        'h-8 w-8 p-0',
                                        record?.status === 'excused' && 'bg-blue-500 hover:bg-blue-600'
                                      )}
                                      onClick={() => updateAttendance(student.id, 'excused')}
                                      title="Excused"
                                    >
                                      <AlertCircle className="w-4 h-4" />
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
                </TabsContent>
              </Tabs>
            )}
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
