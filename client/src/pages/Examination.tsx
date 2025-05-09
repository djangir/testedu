import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const Examination = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExamType, setSelectedExamType] = useState('all');
  const { toast } = useToast();

  // Fetch courses
  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  // Form schema for creating exam
  const formSchema = z.object({
    title: z.string().min(2, 'Title must be at least 2 characters'),
    courseId: z.string().min(1, 'Course is required'),
    examType: z.string().min(1, 'Exam type is required'),
    date: z.string().min(1, 'Date is required'),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
    totalMarks: z.string().min(1, 'Total marks is required'),
    instructions: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      courseId: '',
      examType: '',
      date: '',
      startTime: '',
      endTime: '',
      totalMarks: '',
      instructions: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // In a real app, this would create an exam in the database
    toast({
      title: 'Exam Created',
      description: `${values.title} has been scheduled for ${values.date}.`,
    });
    form.reset();
  };

  // Mock exam data
  const examData = [
    {
      id: 1,
      title: 'Mid-term Mathematics Examination',
      courseId: 1,
      courseName: 'Advanced Mathematics',
      examType: 'Mid-term',
      date: '2023-11-15',
      startTime: '09:00 AM',
      endTime: '11:00 AM',
      totalMarks: 100,
      status: 'scheduled'
    },
    {
      id: 2,
      title: 'Physics Practical Assessment',
      courseId: 3,
      courseName: 'Physics Lab',
      examType: 'Practical',
      date: '2023-11-18',
      startTime: '10:30 AM',
      endTime: '12:30 PM',
      totalMarks: 50,
      status: 'scheduled'
    },
    {
      id: 3,
      title: 'English Literature Quiz',
      courseId: 4,
      courseName: 'English Literature',
      examType: 'Quiz',
      date: '2023-11-10',
      startTime: '11:00 AM',
      endTime: '11:45 AM',
      totalMarks: 25,
      status: 'completed'
    },
    {
      id: 4,
      title: 'Computer Science Final Project',
      courseId: 5,
      courseName: 'Computer Science',
      examType: 'Project',
      date: '2023-12-10',
      startTime: '09:00 AM',
      endTime: '11:00 AM',
      totalMarks: 100,
      status: 'scheduled'
    },
    {
      id: 5,
      title: 'World History Final Examination',
      courseId: 2,
      courseName: 'World History',
      examType: 'Final',
      date: '2023-12-15',
      startTime: '01:15 PM',
      endTime: '03:15 PM',
      totalMarks: 100,
      status: 'scheduled'
    }
  ];

  // Filter exams based on search query and type
  const filteredExams = examData.filter(
    (exam) => {
      const matchesSearch = searchQuery === '' || 
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        exam.courseName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = selectedExamType === 'all' || 
        exam.examType.toLowerCase() === selectedExamType.toLowerCase();
      
      return matchesSearch && matchesType;
    }
  );

  // Mock grade data
  const gradeData = [
    { id: 1, studentName: 'Michael Brown', courseName: 'Advanced Mathematics', assessment: 'Mid-term Exam', score: 92, maxScore: 100, date: '2023-10-15' },
    { id: 2, studentName: 'Emma Rodriguez', courseName: 'World History', assessment: 'Mid-term Exam', score: 88, maxScore: 100, date: '2023-10-15' },
    { id: 3, studentName: 'Daniel Kim', courseName: 'Physics Lab', assessment: 'Practical Test', score: 76, maxScore: 100, date: '2023-10-20' },
    { id: 4, studentName: 'Sofia Patel', courseName: 'English Literature', assessment: 'Essay Assignment', score: 85, maxScore: 100, date: '2023-10-18' },
    { id: 5, studentName: 'Alexander Lee', courseName: 'Computer Science', assessment: 'Coding Test', score: 95, maxScore: 100, date: '2023-10-22' },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Examination</h1>
          <p className="text-neutral-600">Manage exams, assessments, and grades</p>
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
                <span>Schedule Exam</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Schedule New Examination</DialogTitle>
                <DialogDescription>
                  Fill in the details to schedule a new examination.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Exam Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Mid-term Mathematics Examination" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="courseId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Course</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select course" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {courses?.map((course: any) => (
                                <SelectItem key={course.id} value={String(course.id)}>
                                  {course.name}
                                </SelectItem>
                              )) || (
                                <>
                                  <SelectItem value="1">Advanced Mathematics</SelectItem>
                                  <SelectItem value="2">World History</SelectItem>
                                  <SelectItem value="3">Physics Lab</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="examType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Exam Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Mid-term">Mid-term</SelectItem>
                              <SelectItem value="Final">Final</SelectItem>
                              <SelectItem value="Quiz">Quiz</SelectItem>
                              <SelectItem value="Project">Project</SelectItem>
                              <SelectItem value="Practical">Practical</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="startTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="endTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="totalMarks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Marks</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g. 100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="instructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instructions (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter instructions for students" 
                            className="resize-none h-20" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <DialogFooter>
                    <Button type="submit">Schedule Exam</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Exam Tabs */}
      <Tabs defaultValue="exams" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="results">Results Analysis</TabsTrigger>
        </TabsList>

        {/* Exams Tab */}
        <TabsContent value="exams">
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <i className="fas fa-search text-neutral-400"></i>
              </span>
              <Input
                className="pl-10"
                placeholder="Search exams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select
              value={selectedExamType}
              onValueChange={setSelectedExamType}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Mid-term">Mid-term</SelectItem>
                <SelectItem value="Final">Final</SelectItem>
                <SelectItem value="Quiz">Quiz</SelectItem>
                <SelectItem value="Project">Project</SelectItem>
                <SelectItem value="Practical">Practical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Examinations</CardTitle>
              <CardDescription>
                List of all scheduled and upcoming examinations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExams.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.title}</TableCell>
                      <TableCell>{exam.courseName}</TableCell>
                      <TableCell>{new Date(exam.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                      <TableCell>{`${exam.startTime} - ${exam.endTime}`}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                          ${exam.examType === 'Mid-term' ? 'bg-primary-100 text-primary-800' : 
                            exam.examType === 'Final' ? 'bg-accent-100 text-accent-800' : 
                            exam.examType === 'Quiz' ? 'bg-secondary-100 text-secondary-800' :
                            exam.examType === 'Project' ? 'bg-neutral-100 text-neutral-800' :
                            'bg-primary-100 text-primary-800'}`}>
                          {exam.examType}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                          ${exam.status === 'scheduled' ? 'bg-secondary-100 text-secondary-800' : 
                            exam.status === 'completed' ? 'bg-neutral-100 text-neutral-800' : 
                            'bg-accent-100 text-accent-800'}`}>
                          {exam.status === 'scheduled' ? 'Scheduled' : 
                            exam.status === 'completed' ? 'Completed' : 'Cancelled'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <i className="fas fa-eye mr-1"></i> View
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-edit mr-1"></i> Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Exam Schedule Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <i className="fas fa-calendar-alt text-4xl text-primary-300 mb-3"></i>
                  <p className="text-neutral-600">Calendar view is coming soon</p>
                  <p className="text-neutral-500 text-sm mt-1">View exams by day, week, or month</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Upcoming Exams</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {examData
                    .filter(exam => exam.status === 'scheduled')
                    .slice(0, 3)
                    .map(exam => (
                    <div key={exam.id} className="flex items-start">
                      <div className="bg-primary-100 text-primary-800 rounded p-2 text-center min-w-16">
                        <div className="text-xs text-primary-600">{new Date(exam.date).toLocaleDateString('en-US', { month: 'short' })}</div>
                        <div className="text-xl font-bold">{new Date(exam.date).getDate()}</div>
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-neutral-900">{exam.title}</p>
                        <p className="text-sm text-neutral-600">{exam.courseName}</p>
                        <p className="text-xs text-neutral-500 mt-1">{exam.startTime} - {exam.endTime}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Exam Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Upcoming Exams</span>
                      <span className="text-sm font-medium">4</span>
                    </div>
                    <Progress value={80} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Completed Exams</span>
                      <span className="text-sm font-medium">1</span>
                    </div>
                    <Progress value={20} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Pass Rate</span>
                      <span className="text-sm font-medium">92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Average Score</span>
                      <span className="text-sm font-medium">78.5%</span>
                    </div>
                    <Progress value={78.5} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Grades Tab */}
        <TabsContent value="grades">
          <Card>
            <CardHeader>
              <CardTitle>Student Grades</CardTitle>
              <CardDescription>
                View and manage grades for all assessments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <i className="fas fa-search text-neutral-400"></i>
                  </span>
                  <Input
                    className="pl-10"
                    placeholder="Search by student name or course..."
                  />
                </div>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by course" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="1">Advanced Mathematics</SelectItem>
                    <SelectItem value="2">World History</SelectItem>
                    <SelectItem value="3">Physics Lab</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Assessment</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gradeData.map((grade) => (
                    <TableRow key={grade.id}>
                      <TableCell className="font-medium">{grade.studentName}</TableCell>
                      <TableCell>{grade.courseName}</TableCell>
                      <TableCell>{grade.assessment}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${
                            (grade.score / grade.maxScore) >= 0.9 ? 'text-secondary-500' :
                            (grade.score / grade.maxScore) >= 0.7 ? 'text-primary-500' :
                            (grade.score / grade.maxScore) >= 0.5 ? 'text-accent-500' :
                            'text-red-500'
                          }`}>
                            {grade.score}/{grade.maxScore}
                          </span>
                          <Progress 
                            value={(grade.score / grade.maxScore) * 100} 
                            className="h-2 w-16"
                          />
                        </div>
                      </TableCell>
                      <TableCell>{new Date(grade.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <i className="fas fa-edit mr-1"></i> Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-comment mr-1"></i> Feedback
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Grade Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">A (90-100%)</span>
                      <span className="font-medium">28%</span>
                    </div>
                    <Progress value={28} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">B (80-89%)</span>
                      <span className="font-medium">42%</span>
                    </div>
                    <Progress value={42} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">C (70-79%)</span>
                      <span className="font-medium">21%</span>
                    </div>
                    <Progress value={21} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">D (60-69%)</span>
                      <span className="font-medium">6%</span>
                    </div>
                    <Progress value={6} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium">F (Below 60%)</span>
                      <span className="font-medium">3%</span>
                    </div>
                    <Progress value={3} className="h-3" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { rank: 1, student: 'Alexander Lee', score: 95, subject: 'Computer Science' },
                    { rank: 2, student: 'Michael Brown', score: 92, subject: 'Mathematics' },
                    { rank: 3, student: 'Emma Rodriguez', score: 88, subject: 'History' },
                    { rank: 4, student: 'Sofia Patel', score: 85, subject: 'English Literature' },
                    { rank: 5, student: 'Daniel Kim', score: 76, subject: 'Physics' }
                  ].map((item) => (
                    <div key={item.rank} className="flex items-center">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full font-medium
                        ${item.rank === 1 ? 'bg-yellow-100 text-yellow-700' :
                          item.rank === 2 ? 'bg-gray-100 text-gray-700' :
                          item.rank === 3 ? 'bg-amber-100 text-amber-700' :
                          'bg-neutral-100 text-neutral-600'
                        }`}>
                        {item.rank}
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="flex justify-between">
                          <span className="font-medium">{item.student}</span>
                          <span className={`font-medium ${
                            item.score >= 90 ? 'text-secondary-500' :
                            item.score >= 80 ? 'text-primary-500' :
                            item.score >= 70 ? 'text-accent-500' :
                            'text-red-500'
                          }`}>{item.score}%</span>
                        </div>
                        <div className="text-sm text-neutral-500">{item.subject}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Results Analysis Tab */}
        <TabsContent value="results">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-primary-100 text-primary-500 p-3 rounded-full mb-4">
                    <i className="fas fa-chart-line text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-1">Average Score</h3>
                  <p className="text-3xl font-bold">78.5%</p>
                  <p className="text-sm text-neutral-500 mt-1">Across all subjects</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-secondary-100 text-secondary-500 p-3 rounded-full mb-4">
                    <i className="fas fa-trophy text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-1">Pass Rate</h3>
                  <p className="text-3xl font-bold">92%</p>
                  <p className="text-sm text-neutral-500 mt-1">Students passing all subjects</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-accent-100 text-accent-500 p-3 rounded-full mb-4">
                    <i className="fas fa-award text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-1">Highest Score</h3>
                  <p className="text-3xl font-bold">97%</p>
                  <p className="text-sm text-neutral-500 mt-1">Computer Science</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-neutral-100 text-neutral-500 p-3 rounded-full mb-4">
                    <i className="fas fa-book text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-1">Assessments</h3>
                  <p className="text-3xl font-bold">94</p>
                  <p className="text-sm text-neutral-500 mt-1">Total conducted this term</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance by Subject</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { subject: 'Mathematics', score: 82 },
                    { subject: 'Science', score: 79 },
                    { subject: 'English', score: 81 },
                    { subject: 'History', score: 76 },
                    { subject: 'Computer Science', score: 88 },
                    { subject: 'Physical Education', score: 90 },
                    { subject: 'Art', score: 85 }
                  ].map((item) => (
                    <div key={item.subject} className="flex items-center justify-between">
                      <span className="font-medium">{item.subject}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className={`${
                              item.score >= 85 ? 'bg-secondary-500' : 
                              item.score >= 75 ? 'bg-primary-500' : 
                              item.score >= 60 ? 'bg-accent-500' :
                              'bg-red-500'
                            } h-2.5 rounded-full`}
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <i className="fas fa-chart-bar text-4xl text-primary-300 mb-3"></i>
                  <p className="text-neutral-600">Trend visualization coming soon</p>
                  <p className="text-neutral-500 text-sm mt-1">Track performance over time</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Areas for Improvement</CardTitle>
              <CardDescription>Subjects and topics needing more attention based on assessment results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-accent-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-accent-700">Physics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Wave properties and behavior</span>
                      </li>
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Electromagnetic induction</span>
                      </li>
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Thermodynamics principles</span>
                      </li>
                    </ul>
                    <div className="mt-3 text-xs text-neutral-500">
                      <span className="font-medium">Average score:</span> 68%
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-accent-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-accent-700">Mathematics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Calculus integration techniques</span>
                      </li>
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Complex number operations</span>
                      </li>
                    </ul>
                    <div className="mt-3 text-xs text-neutral-500">
                      <span className="font-medium">Average score:</span> 72%
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-accent-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-accent-700">Chemistry</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Organic chemistry reactions</span>
                      </li>
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Equilibrium calculations</span>
                      </li>
                      <li className="flex items-start">
                        <i className="fas fa-exclamation-circle text-accent-500 mt-1 mr-2"></i>
                        <span>Molecular structure</span>
                      </li>
                    </ul>
                    <div className="mt-3 text-xs text-neutral-500">
                      <span className="font-medium">Average score:</span> 70%
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default Examination;
