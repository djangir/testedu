import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

const Attendance = () => {
  const [date, setDate] = useState<Date>(new Date());
  const [selectedClass, setSelectedClass] = useState('11A');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  // Fetch courses
  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  // Fetch students (would normally be filtered by class)
  const { data: students } = useQuery({
    queryKey: ['/api/users', { role: 'student' }],
  });

  // Form schema for marking attendance
  const formSchema = z.object({
    date: z.date(),
    courseId: z.string().min(1, 'Course is required'),
    students: z.array(
      z.object({
        studentId: z.number(),
        status: z.enum(['present', 'absent', 'tardy'])
      })
    ),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      courseId: '',
      students: [],
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // In a real app, this would batch create attendance records
      toast({
        title: 'Attendance Saved',
        description: `Attendance for ${format(values.date, 'MMMM d, yyyy')} has been saved successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save attendance. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Mock attendance data
  const mockAttendanceData = {
    '11A': [
      { id: 1, name: 'Michael Brown', status: 'present', streak: 15 },
      { id: 2, name: 'Emma Rodriguez', status: 'present', streak: 22 },
      { id: 3, name: 'Daniel Kim', status: 'absent', streak: 0 },
      { id: 4, name: 'Sofia Patel', status: 'present', streak: 7 },
      { id: 5, name: 'Alexander Lee', status: 'tardy', streak: 3 },
    ],
    '10B': [
      { id: 6, name: 'Olivia Smith', status: 'present', streak: 10 },
      { id: 7, name: 'Noah Johnson', status: 'absent', streak: 0 },
      { id: 8, name: 'Ava Williams', status: 'present', streak: 5 },
      { id: 9, name: 'Liam Brown', status: 'present', streak: 18 },
    ],
  };

  // Filter students based on search query
  const filteredStudents = mockAttendanceData[selectedClass as keyof typeof mockAttendanceData]?.filter(
    (student) => searchQuery === '' || student.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Stats
  const totalStudents = filteredStudents.length;
  const presentCount = filteredStudents.filter(s => s.status === 'present').length;
  const absentCount = filteredStudents.filter(s => s.status === 'absent').length;
  const tardyCount = filteredStudents.filter(s => s.status === 'tardy').length;
  const presentPercentage = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Attendance</h1>
          <p className="text-neutral-600">Track and manage student attendance</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button className="bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50">
            <i className="fas fa-download mr-2"></i>
            <span>Export</span>
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary-500 hover:bg-primary-600">
                <i className="fas fa-plus mr-2"></i>
                <span>Mark Attendance</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Mark Attendance</DialogTitle>
                <DialogDescription>
                  Record attendance for a class on a specific date.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date</FormLabel>
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => field.onChange(date)}
                            disabled={(date) => date > new Date() || date < new Date('2022-01-01')}
                            className="rounded-md border"
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="courseId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Class/Course</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select class" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {courses?.map((course: any) => (
                                <SelectItem key={course.id} value={String(course.id)}>
                                  Grade {course.gradeLevel}-{course.section}: {course.name}
                                </SelectItem>
                              )) || (
                                <>
                                  <SelectItem value="1">Grade 11A: Mathematics</SelectItem>
                                  <SelectItem value="2">Grade 10B: Physics</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="border rounded-md p-4 max-h-[300px] overflow-y-auto">
                    <h3 className="font-medium mb-2">Student List</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockAttendanceData['11A'].map((student) => (
                          <TableRow key={student.id}>
                            <TableCell>{student.name}</TableCell>
                            <TableCell>
                              <Select defaultValue="present">
                                <SelectTrigger className="w-[120px]">
                                  <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="present">Present</SelectItem>
                                  <SelectItem value="absent">Absent</SelectItem>
                                  <SelectItem value="tardy">Tardy</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">Save Attendance</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Date Picker and Class Filter */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <Card className="flex-1">
          <CardContent className="p-4">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-neutral-700 mb-2">Select Date</span>
              <Calendar
                mode="single"
                selected={date}
                onSelect={(date) => date && setDate(date)}
                className="border rounded-md p-2"
              />
            </div>
          </CardContent>
        </Card>
        
        <Card className="flex-1">
          <CardContent className="p-4">
            <div className="flex flex-col justify-between h-full">
              <div>
                <span className="text-sm font-medium text-neutral-700">Today's Attendance</span>
                <h2 className="text-3xl font-bold text-neutral-900 mt-2">{presentPercentage.toFixed(1)}%</h2>
                <div className="w-full bg-neutral-200 rounded-full h-2.5 mt-2">
                  <div 
                    className={`${
                      presentPercentage >= 90 ? 'bg-secondary-500' : 
                      presentPercentage >= 75 ? 'bg-primary-500' : 'bg-accent-500'
                    } h-2.5 rounded-full`}
                    style={{ width: `${presentPercentage}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <span className="text-sm text-neutral-600">Present</span>
                  <p className="text-lg font-bold text-secondary-500">{presentCount}</p>
                </div>
                <div className="text-center">
                  <span className="text-sm text-neutral-600">Absent</span>
                  <p className="text-lg font-bold text-accent-500">{absentCount}</p>
                </div>
                <div className="text-center">
                  <span className="text-sm text-neutral-600">Late</span>
                  <p className="text-lg font-bold text-primary-500">{tardyCount}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Tabs */}
      <Tabs defaultValue="daily" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

        {/* Daily Attendance Tab */}
        <TabsContent value="daily">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg font-medium">
                Daily Attendance - {format(date, 'MMMM d, yyyy')}
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Select
                  value={selectedClass}
                  onValueChange={setSelectedClass}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="11A">Grade 11A</SelectItem>
                    <SelectItem value="10B">Grade 10B</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative">
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
                  <Input
                    placeholder="Search student..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-[200px]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Attendance Streak</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                            ${student.status === 'present' ? 'bg-secondary-100 text-secondary-800' : 
                              student.status === 'absent' ? 'bg-accent-100 text-accent-800' : 
                              'bg-primary-100 text-primary-800'}`}>
                            <span className={`mr-1 w-2 h-2 rounded-full
                              ${student.status === 'present' ? 'bg-secondary-500' : 
                                student.status === 'absent' ? 'bg-accent-500' : 
                                'bg-primary-500'}`}></span>
                            {student.status === 'present' ? 'Present' : 
                              student.status === 'absent' ? 'Absent' : 'Tardy'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {student.status !== 'absent' ? (
                          <div className="flex items-center">
                            <span className="font-medium">{student.streak} days</span>
                            {student.streak >= 10 && (
                              <i className="fas fa-fire text-accent-500 ml-2"></i>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-500">0 days</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <i className="fas fa-edit mr-1"></i> Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-history mr-1"></i> History
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weekly Attendance Tab */}
        <TabsContent value="weekly">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Attendance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="min-w-[800px]">
                  <div className="grid grid-cols-6 gap-2">
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Student</div>
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Monday</div>
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Tuesday</div>
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Wednesday</div>
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Thursday</div>
                    <div className="font-medium p-2 bg-neutral-100 rounded-md">Friday</div>
                  </div>
                  
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="grid grid-cols-6 gap-2 mt-2">
                      <div className="p-2 bg-neutral-50 rounded-md">{student.name}</div>
                      {['present', 'present', 'present', 'present', 'present'].map((status, index) => (
                        <div 
                          key={`${student.id}-${index}`} 
                          className={`p-2 flex justify-center rounded-md ${
                            status === 'present' 
                              ? 'bg-secondary-100 text-secondary-800' 
                              : status === 'absent'
                                ? 'bg-accent-100 text-accent-800'
                                : 'bg-primary-100 text-primary-800'
                          }`}
                        >
                          <i className={`fas ${
                            status === 'present' 
                              ? 'fa-check text-secondary-500' 
                              : status === 'absent'
                                ? 'fa-times text-accent-500'
                                : 'fa-clock text-primary-500'
                          }`}></i>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Attendance Tab */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Attendance Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-4">Attendance Rate by Class</h3>
                  <div className="space-y-4">
                    {[
                      { grade: 'Grade 6A', rate: 94 },
                      { grade: 'Grade 7A', rate: 91 },
                      { grade: 'Grade 8A', rate: 89 },
                      { grade: 'Grade 9A', rate: 87 },
                      { grade: 'Grade 10A', rate: 85 },
                      { grade: 'Grade 11A', rate: 92 },
                      { grade: 'Grade 12A', rate: 90 }
                    ].map((item) => (
                      <div key={item.grade} className="flex items-center justify-between">
                        <span className="font-medium">{item.grade}</span>
                        <div className="flex items-center">
                          <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                            <div 
                              className={`${
                                item.rate >= 90 ? 'bg-secondary-500' : 
                                item.rate >= 80 ? 'bg-primary-500' : 'bg-accent-500'
                              } h-2.5 rounded-full`}
                              style={{ width: `${item.rate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">{item.rate}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-4">Absence Reasons</h3>
                  <div className="space-y-4">
                    {[
                      { reason: 'Illness/Medical', percentage: 65 },
                      { reason: 'Family Emergency', percentage: 12 },
                      { reason: 'Transportation Issues', percentage: 8 },
                      { reason: 'Weather Conditions', percentage: 5 },
                      { reason: 'School Activities', percentage: 4 },
                      { reason: 'Other/Unspecified', percentage: 6 }
                    ].map((item) => (
                      <div key={item.reason} className="flex items-center justify-between">
                        <span className="font-medium">{item.reason}</span>
                        <div className="flex items-center">
                          <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                            <div 
                              className="bg-accent-500 h-2.5 rounded-full"
                              style={{ width: `${item.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">{item.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default Attendance;
