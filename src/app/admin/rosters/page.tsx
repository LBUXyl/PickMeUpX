'use client';

import { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Users, Download, Printer, GraduationCap, Building2, AlertTriangle } from 'lucide-react';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';
import { toast } from 'sonner';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  yearId: string;
  companyId?: string;
  classId?: string;
}

interface Purchase {
  id: string;
  packageId: string;
  packageName: string;
  studentId: string;
  studentName: string;
  yearId: string;
  selectedDays?: string[];
  selectedSpecificDates?: string[];
  packageType?: string;
}

interface Class {
  id: string;
  name: string;
  locationId: string;
  yearId: string;
  companyId: string;
}

interface Location {
  id: string;
  name: string;
  clubId: string;
}

interface Club {
  id: string;
  name: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  companyId: string;
}

type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function AdminRostersPage() {
  const { currentYear, showAllYears } = useYear();
  const { currentCompany } = useCompany();
  const [students, setStudents] = useState<Student[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [selectedClubId, setSelectedClubId] = useState<string>('all');
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday start
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    monday.setHours(0, 0, 0, 0);
    return monday;
  });

  useEffect(() => {
    loadData();
  }, [currentYear, currentCompany, showAllYears]);

  const loadData = () => {
    // Load students
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
      const allStudents = JSON.parse(storedStudents);
      const filtered = allStudents.filter((s: Student) => 
        (showAllYears ? true : (currentYear ? s.yearId === currentYear.id : true)) &&
        (currentCompany ? (s.companyId === currentCompany.id || !s.companyId) : true)
      );
      setStudents(filtered);
    }

    // Load purchases
    const storedPurchases = localStorage.getItem('purchasedPackages');
    if (storedPurchases) {
      const allPurchases = JSON.parse(storedPurchases);
      const filtered = allPurchases.filter((p: Purchase) => 
        showAllYears ? true : (currentYear ? p.yearId === currentYear.id : true)
      );
      setPurchases(filtered);
    }

    // Load classes
    const storedClasses = localStorage.getItem('classes');
    if (storedClasses) {
      const allClasses = JSON.parse(storedClasses);
      const filtered = allClasses.filter((c: Class) => 
        (showAllYears ? true : (currentYear ? c.yearId === currentYear.id : true)) &&
        (currentCompany ? c.companyId === currentCompany.id : true)
      );
      setClasses(filtered);
    }

    // Load locations
    const storedLocations = localStorage.getItem('locations');
    if (storedLocations) {
      setLocations(JSON.parse(storedLocations));
    }

    // Load clubs (only active clubs)
    const storedClubs = localStorage.getItem('clubs');
    if (storedClubs) {
      const allClubs: Club[] = JSON.parse(storedClubs);
      const filtered = allClubs.filter((c: Club) => 
        c.isActive !== false &&
        (currentCompany ? c.companyId === currentCompany.id : true) &&
        (showAllYears ? true : (currentYear ? (c.yearId === currentYear.id || !c.yearId) : true))
      );
      setClubs(filtered);
    }
  };

  // Get selected club for date validation
  const selectedClub = selectedClubId !== 'all' ? clubs.find(c => c.id === selectedClubId) : null;

  // Check if a date is within the year's date range first, then club's roster dates
  const isDateWithinYearRange = (date: Date): boolean => {
    if (showAllYears || !currentYear) return true;
    const start = new Date(currentYear.startDate);
    const end = new Date(currentYear.endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return date >= start && date <= end;
  };

  // Check if a date is within the club's roster dates
  const isDateWithinClubRange = (date: Date): boolean => {
    // First check year range
    if (!isDateWithinYearRange(date)) return false;
    
    if (!selectedClub || !selectedClub.startDate || !selectedClub.endDate) {
      return true; // No restrictions if no club selected or no dates set
    }
    const start = new Date(selectedClub.startDate);
    const end = new Date(selectedClub.endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return date >= start && date <= end;
  };

  const goToPreviousWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() - 7);
      return newDate;
    });
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() + 7);
      return newDate;
    });
  };

  const goToCurrentWeek = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    monday.setHours(0, 0, 0, 0);
    setCurrentWeekStart(monday);
  };

  const getWeekDates = () => {
    return DAYS_OF_WEEK.map((day, index) => {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + index);
      return {
        day,
        date,
        dateString: date.toISOString().split('T')[0],
        displayDate: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        isWithinClubRange: isDateWithinClubRange(date)
      };
    });
  };

  // Go to club's start date week
  const goToClubStartWeek = () => {
    if (selectedClub?.startDate) {
      const startDate = new Date(selectedClub.startDate);
      const dayOfWeek = startDate.getDay();
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const monday = new Date(startDate);
      monday.setDate(startDate.getDate() + diff);
      monday.setHours(0, 0, 0, 0);
      setCurrentWeekStart(monday);
    }
  };

  const getStudentsForDay = (dayName: DayOfWeek, dateString: string) => {
    const attendingStudentIds = new Set<string>();

    purchases.forEach(purchase => {
      // Check for days_per_week packages
      if (purchase.selectedDays?.includes(dayName)) {
        attendingStudentIds.add(purchase.studentId);
      }
      // Check for package_days (specific dates)
      if (purchase.selectedSpecificDates?.some(dateId => {
        // We need to match date IDs - in a real app we'd look up the actual date
        // For now, we'll check if the dateId contains the date info
        return true; // Simplified - in production, would need proper date matching
      })) {
        // For specific dates, we'd need to match the actual date
      }
    });

    // Filter by class if selected
    let filteredStudents = students.filter(s => attendingStudentIds.has(s.id));
    if (selectedClassId !== 'all') {
      filteredStudents = filteredStudents.filter(s => s.classId === selectedClassId);
    }

    return filteredStudents;
  };

  const getClassName = (classId?: string) => {
    if (!classId) return null;
    return classes.find(c => c.id === classId)?.name || null;
  };

  const weekDates = getWeekDates();
  const weekEndDate = new Date(currentWeekStart);
  weekEndDate.setDate(currentWeekStart.getDate() + 4);

  const formatWeekRange = () => {
    return `${currentWeekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - ${weekEndDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  };

  const exportRoster = () => {
    let rosterContent = `WEEKLY ROSTER - ${formatWeekRange()}\n`;
    rosterContent += `Year: ${currentYear?.name || 'All Years'}\n`;
    if (selectedClubId !== 'all') {
      rosterContent += `Club: ${selectedClub?.name || 'Unknown'}\n`;
    }
    if (selectedClassId !== 'all') {
      const selectedClass = classes.find(c => c.id === selectedClassId);
      rosterContent += `Class: ${selectedClass?.name || 'Unknown'}\n`;
    }
    rosterContent += '\n';

    weekDates.forEach(({ day, displayDate, isWithinClubRange }) => {
      if (!isWithinClubRange) return;
      const studentsForDay = getStudentsForDay(day, '');
      rosterContent += `${day} (${displayDate})\n`;
      rosterContent += '─'.repeat(40) + '\n';
      if (studentsForDay.length === 0) {
        rosterContent += '  No students scheduled\n';
      } else {
        studentsForDay.forEach((student, index) => {
          const className = getClassName(student.classId);
          rosterContent += `  ${index + 1}. ${student.firstName} ${student.lastName}`;
          if (className) rosterContent += ` (${className})`;
          rosterContent += '\n';
        });
      }
      rosterContent += `\nTotal: ${studentsForDay.length} student(s)\n\n`;
    });

    const blob = new Blob([rosterContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roster-${currentWeekStart.toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Roster exported successfully!');
  };

  const printRoster = () => {
    window.print();
  };

  // Calculate total unique students for the week
  const allWeekStudents = new Set<string>();
  weekDates.forEach(({ day }) => {
    getStudentsForDay(day, '').forEach(s => allWeekStudents.add(s.id));
  });

  return (
    <ProtectedRoute allowedRole="Admin">
      <div className="min-h-screen bg-lemonade">
        <Navbar showYearSelector showCompanySelector />
        <Sidebar isAdmin />
        
        <MainLayout>
          <div className="container mx-auto px-4 py-8 max-w-7xl print:p-4">
            <div className="flex items-center justify-between mb-8 print:mb-4">
              <div>
                <h1 className="text-4xl font-bricolage font-extrabold mb-2 print:text-2xl">Student Rosters</h1>
                <p className="text-muted-foreground print:text-sm">
                  Weekly attendance roster for {showAllYears ? 'all years' : currentYear?.name || 'all years'}
                  {currentYear && !showAllYears && (
                    <span className="block text-xs mt-1">
                      Year dates: {new Date(currentYear.startDate).toLocaleDateString('en-GB')} - {new Date(currentYear.endDate).toLocaleDateString('en-GB')}
                    </span>
                  )}
                </p>
              </div>
              
              <div className="flex gap-2 print:hidden">
                <Button variant="outline" onClick={exportRoster}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button variant="outline" onClick={printRoster}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </div>

            {/* Club and Week Navigation */}
            <Card className="mb-6 print:shadow-none print:border">
              <CardContent className="py-4 space-y-4">
                {/* Club Selection */}
                <div className="flex items-center gap-4 print:hidden">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Club:</span>
                    <Select value={selectedClubId} onValueChange={setSelectedClubId}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Select Club" />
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
                  </div>
                  {selectedClub && selectedClub.startDate && selectedClub.endDate && (
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(selectedClub.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - {new Date(selectedClub.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={goToClubStartWeek}>
                        Go to Start
                      </Button>
                    </div>
                  )}
                </div>

                {/* Week Navigation */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={goToPreviousWeek} className="print:hidden">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <div className="text-center min-w-[200px]">
                      <div className="text-lg font-semibold font-bricolage">{formatWeekRange()}</div>
                      <div className="text-xs text-muted-foreground">Week View</div>
                    </div>
                    <Button variant="outline" size="icon" onClick={goToNextWeek} className="print:hidden">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={goToCurrentWeek} className="print:hidden">
                      Today
                    </Button>
                  </div>

                  <div className="flex items-center gap-4 print:hidden">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Filter by Class:</span>
                      <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="All Classes" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Classes</SelectItem>
                          {classes.map((classItem) => (
                            <SelectItem key={classItem.id} value={classItem.id}>
                              {classItem.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6 print:grid-cols-6 print:gap-2">
              {weekDates.map(({ day, displayDate, isWithinClubRange }) => {
                const count = isWithinClubRange ? getStudentsForDay(day, '').length : 0;
                return (
                  <Card key={day} className={`print:shadow-none ${!isWithinClubRange ? 'opacity-50' : ''}`}>
                    <CardHeader className="pb-2 pt-3 px-4">
                      <CardTitle className="text-sm font-medium">{day}</CardTitle>
                      <CardDescription className="text-xs">{displayDate}</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-3 px-4">
                      {isWithinClubRange ? (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span className="text-2xl font-bold">{count}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <AlertTriangle className="w-3 h-3" />
                          Outside dates
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              <Card className="bg-primary/5 print:shadow-none">
                <CardHeader className="pb-2 pt-3 px-4">
                  <CardTitle className="text-sm font-medium">Weekly Total</CardTitle>
                  <CardDescription className="text-xs">Unique Students</CardDescription>
                </CardHeader>
                <CardContent className="pb-3 px-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-primary" />
                    <span className="text-2xl font-bold text-primary">{allWeekStudents.size}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Daily Rosters */}
            <div className="space-y-6 print:space-y-4">
              {weekDates.map(({ day, displayDate, isWithinClubRange }) => {
                const studentsForDay = isWithinClubRange ? getStudentsForDay(day, '') : [];
                return (
                  <Card key={day} className={`print:shadow-none print:break-inside-avoid ${!isWithinClubRange ? 'opacity-60 border-dashed' : ''}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="font-bricolage flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            {day}
                            {!isWithinClubRange && (
                              <Badge variant="outline" className="text-xs bg-warning/10 text-warning border-warning ml-2">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Outside Club Dates
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription>{displayDate}</CardDescription>
                        </div>
                        <Badge variant={studentsForDay.length > 0 ? "default" : "secondary"}>
                          {studentsForDay.length} student{studentsForDay.length !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {!isWithinClubRange ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p>This date is outside the club's roster period</p>
                          {selectedClub?.startDate && selectedClub?.endDate && (
                            <p className="text-xs mt-1">
                              Club dates: {new Date(selectedClub.startDate).toLocaleDateString('en-GB')} - {new Date(selectedClub.endDate).toLocaleDateString('en-GB')}
                            </p>
                          )}
                        </div>
                      ) : studentsForDay.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p>No students scheduled for this day</p>
                        </div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12">#</TableHead>
                              <TableHead>Student Name</TableHead>
                              <TableHead>Class</TableHead>
                              <TableHead className="print:hidden">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {studentsForDay.map((student, index) => (
                              <TableRow key={student.id}>
                                <TableCell className="font-medium">{index + 1}</TableCell>
                                <TableCell>
                                  {student.firstName} {student.lastName}
                                </TableCell>
                                <TableCell>
                                  {getClassName(student.classId) || (
                                    <span className="text-muted-foreground text-xs">Not assigned</span>
                                  )}
                                </TableCell>
                                <TableCell className="print:hidden">
                                  <Badge variant="outline" className="text-success border-success">
                                    Scheduled
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </MainLayout>
      </div>
    </ProtectedRoute>
  );
}
