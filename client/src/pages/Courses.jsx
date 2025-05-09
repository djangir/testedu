import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth.jsx';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  BookOpen,
  Search,
  Plus,
  MoreHorizontal,
  RefreshCw,
  Users,
  Clock,
  Calendar,
  Edit,
  Trash2,
  Video,
  ClipboardCheck,
  FileText,
  Filter
} from 'lucide-react';

// Sample data - would be replaced with API data
const COURSES = [
  {
    id: 101,
    name: "Advanced Mathematics",
    code: "MATH-12",
    description: "Calculus, differentiation, integration, and mathematical applications.",
    gradeLevel: "12",
    section: "A",
    teacherId: 201,
    teacherName: "Dr. Richard Hughes",
    enrollmentCount: 32,
    materials: 15,
    assignments: 8,
    schedule: "Mon, Wed, Fri 10:00 AM - 11:30 AM"
  },
  {
    id: 102,
    name: "Physics Fundamentals",
    code: "PHYS-11",
    description: "Newton's laws, motion, energy, and basic physics concepts.",
    gradeLevel: "11",
    section: "B",
    teacherId: 202,
    teacherName: "Prof. Jessica Miller",
    enrollmentCount: 28,
    materials: 12,
    assignments: 6,
    schedule: "Tue, Thu 2:00 PM - 3:30 PM"
  },
  {
    id: 103,
    name: "World History",
    code: "HIST-10",
    description: "Ancient civilizations to modern history and global events.",
    gradeLevel: "10",
    section: "C",
    teacherId: 203,
    teacherName: "Mr. David Thompson",
    enrollmentCount: 35,
    materials: 20,
    assignments: 10,
    schedule: "Mon, Wed 9:00 AM - 10:30 AM"
  },
  {
    id: 104,
    name: "English Literature",
    code: "ENG-12",
    description: "Analysis of literary works including Shakespeare, poetry, and modern novels.",
    gradeLevel: "12",
    section: "A",
    teacherId: 204,
    teacherName: "Ms. Emily Parker",
    enrollmentCount: 30,
    materials: 18,
    assignments: 12,
    schedule: "Tue, Thu 1:00 PM - 2:30 PM"
  },
  {
    id: 105,
    name: "Biology",
    code: "BIO-11",
    description: "Cell structure, genetics, human anatomy, and ecological systems.",
    gradeLevel: "11",
    section: "B",
    teacherId: 205,
    teacherName: "Dr. Sarah Johnson",
    enrollmentCount: 26,
    materials: 14,
    assignments: 8,
    schedule: "Mon, Wed, Fri 11:00 AM - 12:30 PM"
  },
  {
    id: 106,
    name: "Chemistry",
    code: "CHEM-12",
    description: "Chemical reactions, periodic table, atomic structure, and lab experiments.",
    gradeLevel: "12",
    section: "C",
    teacherId: 206,
    teacherName: "Dr. Michael Brown",
    enrollmentCount: 24,
    materials: 16,
    assignments: 9,
    schedule: "Tue, Thu 10:00 AM - 11:30 AM"
  }
];

// Sample teachers for form
const TEACHERS = [
  { id: 201, name: "Dr. Richard Hughes" },
  { id: 202, name: "Prof. Jessica Miller" },
  { id: 203, name: "Mr. David Thompson" },
  { id: 204, name: "Ms. Emily Parker" },
  { id: 205, name: "Dr. Sarah Johnson" },
  { id: 206, name: "Dr. Michael Brown" }
];

// Form schema for adding/editing a course
const courseSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  code: z.string().min(2, { message: "Code must be at least 2 characters" }),
  description: z.string().optional(),
  gradeLevel: z.string().min(1, { message: "Please select a grade level" }),
  section: z.string().min(1, { message: "Please select a section" }),
  teacherId: z.string().min(1, { message: "Please select a teacher" }),
  schedule: z.string().min(3, { message: "Schedule must be at least 3 characters" })
});

// Get teacher initials for avatar
const getTeacherInitials = (teacherName) => {
  if (!teacherName) return 'T';
  const parts = teacherName.split(' ');
  if (parts.length === 1) return parts[0].charAt(0);
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
};

function Courses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeLevelFilter, setGradeLevelFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  
  // Fetch courses
  const { data: courses = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['/api/courses'],
    // Mock data for now
    queryFn: () => Promise.resolve(COURSES),
    onError: (error) => {
      toast({
        title: 'Error loading courses',
        description: error.message,
        variant: 'destructive',
      });
    }
  });
  
  // Form for adding/editing a course
  const form = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      name: '',
      code: '',
      description: '',
      gradeLevel: '',
      section: '',
      teacherId: '',
      schedule: ''
    }
  });
  
  // Reset form when dialog closes
  const resetForm = () => {
    form.reset({
      name: '',
      code: '',
      description: '',
      gradeLevel: '',
      section: '',
      teacherId: '',
      schedule: ''
    });
    setSelectedCourse(null);
  };
  
  // Set form values when editing a course
  const editCourse = (course) => {
    setSelectedCourse(course);
    form.reset({
      name: course.name,
      code: course.code,
      description: course.description || '',
      gradeLevel: course.gradeLevel,
      section: course.section,
      teacherId: course.teacherId.toString(),
      schedule: course.schedule
    });
    setIsDialogOpen(true);
  };
  
  // Handle form submission
  const onSubmit = (data) => {
    // Format data for API
    const formattedData = {
      ...data,
      teacherId: parseInt(data.teacherId),
      teacherName: TEACHERS.find(teacher => teacher.id === parseInt(data.teacherId))?.name
    };
    
    if (selectedCourse) {
      // Update existing course
      const updatedCourse = {
        ...selectedCourse,
        ...formattedData
      };
      
      // Update local state
      queryClient.setQueryData(['/api/courses'], 
        courses.map(course => course.id === selectedCourse.id ? updatedCourse : course)
      );
      
      toast({
        title: 'Course Updated',
        description: `${data.name} has been updated successfully.`,
      });
    } else {
      // Add new course
      const newCourse = {
        id: Date.now(),
        ...formattedData,
        enrollmentCount: 0,
        materials: 0,
        assignments: 0
      };
      
      // Add to local state
      queryClient.setQueryData(['/api/courses'], [...courses, newCourse]);
      
      toast({
        title: 'Course Added',
        description: `${data.name} has been added successfully.`,
      });
    }
    
    setIsDialogOpen(false);
    resetForm();
  };
  
  // Filter courses based on search and filters
  const getFilteredCourses = () => {
    let filtered = courses;
    
    // Filter by tab
    if (activeTab === 'my-courses') {
      filtered = filtered.filter(course => 
        user.role === 'teacher' ? course.teacherId === user.id : 
        user.role === 'student' ? true : true // In a real app, we'd filter by enrolled courses for students
      );
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(course => 
        course.name.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query) ||
        course.teacherName.toLowerCase().includes(query)
      );
    }
    
    // Filter by grade level
    if (gradeLevelFilter !== 'all') {
      filtered = filtered.filter(course => course.gradeLevel === gradeLevelFilter);
    }
    
    // Filter by section
    if (sectionFilter !== 'all') {
      filtered = filtered.filter(course => course.section === sectionFilter);
    }
    
    // Filter by teacher
    if (teacherFilter !== 'all') {
      filtered = filtered.filter(course => course.teacherId.toString() === teacherFilter);
    }
    
    return filtered;
  };
  
  const filteredCourses = getFilteredCourses();
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <RefreshCw className="h-12 w-12 animate-spin text-primary mb-4" />
        <h2 className="text-xl font-medium">Loading courses...</h2>
      </div>
    );
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground">
            Browse and manage course offerings.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            onClick={() => {
              refetch();
              toast({
                title: 'Courses Refreshed',
                description: 'The list of courses has been updated.',
              });
            }}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          {/* Only admins and teachers can add courses */}
          {(user.role === 'admin' || user.role === 'school-admin' || user.role === 'teacher') && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Course
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{selectedCourse ? 'Edit Course' : 'Add New Course'}</DialogTitle>
                  <DialogDescription>
                    {selectedCourse ? 'Update course details below.' : 'Enter course details to add it to the system.'}
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Course Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Advanced Mathematics" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Course Code</FormLabel>
                            <FormControl>
                              <Input placeholder="MATH-12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="teacherId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Teacher</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Teacher" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {TEACHERS.map(teacher => (
                                  <SelectItem key={teacher.id} value={teacher.id.toString()}>
                                    {teacher.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="gradeLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grade Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Grade" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="9">Grade 9</SelectItem>
                                <SelectItem value="10">Grade 10</SelectItem>
                                <SelectItem value="11">Grade 11</SelectItem>
                                <SelectItem value="12">Grade 12</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="section"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Section</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Section" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="A">Section A</SelectItem>
                                <SelectItem value="B">Section B</SelectItem>
                                <SelectItem value="C">Section C</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="schedule"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Schedule</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Mon, Wed, Fri 10:00 AM - 11:30 AM" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Course description and objectives..." 
                              className="resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <DialogFooter>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsDialogOpen(false);
                          resetForm();
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {selectedCourse ? 'Update Course' : 'Add Course'}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Courses</TabsTrigger>
          <TabsTrigger value="my-courses">My Courses</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {/* Filters and search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <Select value={gradeLevelFilter} onValueChange={setGradeLevelFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="9">Grade 9</SelectItem>
                  <SelectItem value="10">Grade 10</SelectItem>
                  <SelectItem value="11">Grade 11</SelectItem>
                  <SelectItem value="12">Grade 12</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sectionFilter} onValueChange={setSectionFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  <SelectItem value="A">Section A</SelectItem>
                  <SelectItem value="B">Section B</SelectItem>
                  <SelectItem value="C">Section C</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={teacherFilter} onValueChange={setTeacherFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teachers</SelectItem>
                  {TEACHERS.map(teacher => (
                    <SelectItem key={teacher.id} value={teacher.id.toString()}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="flex gap-1 border rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  className="px-2"
                  onClick={() => setViewMode('grid')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                  </svg>
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  className="px-2"
                  onClick={() => setViewMode('list')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Courses content */}
      {isError ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="text-red-500 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-medium mb-2">Failed to load courses</h2>
            <p className="text-muted-foreground mb-4">There was an error loading the courses data.</p>
            <Button onClick={() => refetch()}>Try Again</Button>
          </CardContent>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-medium mb-2">No courses found</h2>
            <p className="text-muted-foreground mb-4">
              {searchQuery || gradeLevelFilter !== 'all' || sectionFilter !== 'all' || teacherFilter !== 'all'
                ? "Try adjusting your filters or search query"
                : activeTab === 'my-courses'
                ? "You don't have any courses yet"
                : "There are no courses available"}
            </p>
            {(user.role === 'admin' || user.role === 'school-admin' || user.role === 'teacher') && (
              <Button onClick={() => setIsDialogOpen(true)}>Add a Course</Button>
            )}
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {course.code}
                    </Badge>
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                    <CardDescription>Grade {course.gradeLevel} - Section {course.section}</CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => {
                        toast({
                          title: 'Viewing Course',
                          description: `Viewing ${course.name} details.`
                        });
                      }}>
                        View Details
                      </DropdownMenuItem>
                      
                      {(user.role === 'admin' || user.role === 'school-admin' || 
                      (user.role === 'teacher' && course.teacherId === user.id)) && (
                        <>
                          <DropdownMenuItem onClick={() => editCourse(course)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Course
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600" 
                            onClick={() => {
                              toast({
                                title: 'Course Deleted',
                                description: `${course.name} has been deleted.`,
                                variant: 'destructive'
                              });
                              // In a real app, this would call the API
                              queryClient.setQueryData(
                                ['/api/courses'], 
                                courses.filter(c => c.id !== course.id)
                              );
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Course
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center mb-3">
                  <Avatar className="h-8 w-8 mr-2">
                    <AvatarFallback className="bg-primary text-white text-xs">
                      {getTeacherInitials(course.teacherName)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{course.teacherName}</span>
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {course.description || "No description provided."}
                </p>
                
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center">
                    <Users className="h-3.5 w-3.5 mr-1" />
                    <span>{course.enrollmentCount} students</span>
                  </div>
                  <div className="flex items-center">
                    <FileText className="h-3.5 w-3.5 mr-1" />
                    <span>{course.materials} materials</span>
                  </div>
                  <div className="flex items-center">
                    <ClipboardCheck className="h-3.5 w-3.5 mr-1" />
                    <span>{course.assignments} assignments</span>
                  </div>
                  <div className="flex items-center">
                    <Video className="h-3.5 w-3.5 mr-1" />
                    <span>Live classes</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4 flex items-center">
                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{course.schedule}</span>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredCourses.map(course => (
                <div key={course.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center">
                    <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-md mr-4">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center">
                        <h3 className="font-medium">{course.name}</h3>
                        <Badge variant="outline" className="ml-2">{course.code}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {course.teacherName} • Grade {course.gradeLevel} Section {course.section}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-muted-foreground hidden md:block">
                      {course.schedule}
                    </div>
                    <div className="text-sm text-muted-foreground hidden md:flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {course.enrollmentCount}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => {
                          toast({
                            title: 'Viewing Course',
                            description: `Viewing ${course.name} details.`
                          });
                        }}>
                          View Details
                        </DropdownMenuItem>
                        
                        {(user.role === 'admin' || user.role === 'school-admin' || 
                        (user.role === 'teacher' && course.teacherId === user.id)) && (
                          <>
                            <DropdownMenuItem onClick={() => editCourse(course)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Course
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-red-600" 
                              onClick={() => {
                                toast({
                                  title: 'Course Deleted',
                                  description: `${course.name} has been deleted.`,
                                  variant: 'destructive'
                                });
                                // In a real app, this would call the API
                                queryClient.setQueryData(
                                  ['/api/courses'], 
                                  courses.filter(c => c.id !== course.id)
                                );
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Course
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default Courses;