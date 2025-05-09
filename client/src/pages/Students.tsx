import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Download, Upload, AlertCircle, Check, X, Edit, Eye, Search, Filter, Trash2, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Students = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = useRef<HTMLAnchorElement>(null);
  const { toast } = useToast();

  // Fetch students
  const { data: students, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/users', { role: 'student' }],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch courses for enrollment
  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Form schema for adding/editing students
  const formSchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    username: z.string().min(4, 'Username must be at least 4 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
    gradeLevel: z.string().min(1, 'Grade level is required'),
    section: z.string().min(1, 'Section is required'),
    isActive: z.boolean().default(true),
    enrolledCourses: z.array(z.number()).optional(),
    address: z.string().optional(),
    phoneNumber: z.string().optional(),
    parentName: z.string().optional(),
    parentEmail: z.string().email('Invalid parent email').optional().or(z.literal('')),
    parentPhone: z.string().optional(),
    dateOfBirth: z.string().optional(),
    admissionDate: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      gradeLevel: '',
      section: '',
      isActive: true,
      enrolledCourses: [],
      address: '',
      phoneNumber: '',
      parentName: '',
      parentEmail: '',
      parentPhone: '',
      dateOfBirth: '',
      admissionDate: new Date().toISOString().split('T')[0],
    },
  });

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const userData = {
        ...values,
        role: 'student',
      };
      const response = await apiRequest('POST', '/api/users', userData);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success!',
        description: 'Student added successfully',
      });
      form.reset();
      setIsAddDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add student. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema> & { id: number }) => {
      const { id, ...userData } = values;
      // If password is empty, remove it from the update data
      if (!userData.password) {
        delete userData.password;
      }
      const response = await apiRequest('PUT', `/api/users/${id}`, userData);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success!',
        description: 'Student updated successfully',
      });
      setIsEditDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update student. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Delete student mutation
  const deleteStudentMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/users/${id}`);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success!',
        description: 'Student deleted successfully',
      });
      setIsDeleteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete student. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Add student handler
  const onAddStudent = (values: z.infer<typeof formSchema>) => {
    createStudentMutation.mutate(values);
  };

  // Edit student handler
  const onEditStudent = (values: z.infer<typeof formSchema>) => {
    if (!selectedStudent) return;
    updateStudentMutation.mutate({
      ...values,
      id: selectedStudent.id,
    });
  };

  // Delete student handler
  const onDeleteStudent = () => {
    if (!selectedStudent) return;
    deleteStudentMutation.mutate(selectedStudent.id);
  };

  // Open edit dialog
  const handleEditStudent = (student: any) => {
    setSelectedStudent(student);
    form.reset({
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      email: student.email || '',
      username: student.username || '',
      password: '', // Don't set password for edit
      gradeLevel: student.gradeLevel || '',
      section: student.section || '',
      isActive: student.isActive,
      enrolledCourses: student.enrolledCourses || [],
      address: student.address || '',
      phoneNumber: student.phoneNumber || '',
      parentName: student.parentName || '',
      parentEmail: student.parentEmail || '',
      parentPhone: student.parentPhone || '',
      dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth).toISOString().split('T')[0] : '',
      admissionDate: student.admissionDate ? new Date(student.admissionDate).toISOString().split('T')[0] : '',
    });
    setIsEditDialogOpen(true);
  };

  // Open view dialog
  const handleViewStudent = (student: any) => {
    setSelectedStudent(student);
    setIsViewDialogOpen(true);
  };

  // Open delete dialog
  const handleDeleteStudent = (student: any) => {
    setSelectedStudent(student);
    setIsDeleteDialogOpen(true);
  };

  // Export students data
  const exportStudentsData = async (format: 'csv' | 'pdf') => {
    if (!filteredStudents || filteredStudents.length === 0) {
      toast({
        title: 'No data to export',
        description: 'There are no students matching your current filters.',
        variant: 'destructive',
      });
      return;
    }

    setIsExporting(true);
    setExportFormat(format);

    try {
      let content = '';
      let filename = '';
      let dataType = '';

      if (format === 'csv') {
        // Generate CSV content
        const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Username', 'Grade Level', 'Section', 'Status'];
        content = headers.join(',') + '\n';
        
        filteredStudents.forEach((student: any) => {
          const row = [
            student.id,
            student.firstName,
            student.lastName,
            student.email,
            student.username,
            student.gradeLevel || 'N/A',
            student.section || 'N/A',
            student.isActive ? 'Active' : 'Inactive'
          ].map(field => `"${field}"`).join(',');
          content += row + '\n';
        });
        
        filename = `students_export_${new Date().toISOString().split('T')[0]}.csv`;
        dataType = 'text/csv';
      } else if (format === 'pdf') {
        // For PDF, we'd normally use a library like jsPDF
        // But for this example, we'll just create a simple HTML structure
        content = `
          <html>
            <head>
              <title>Students Export</title>
              <style>
                body { font-family: Arial, sans-serif; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
              </style>
            </head>
            <body>
              <h1>Students Export</h1>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Grade & Section</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredStudents.map((student: any) => `
                    <tr>
                      <td>${student.id}</td>
                      <td>${student.firstName} ${student.lastName}</td>
                      <td>${student.email}</td>
                      <td>${student.gradeLevel ? `Grade ${student.gradeLevel}${student.section ? ` - ${student.section}` : ''}` : 'N/A'}</td>
                      <td>${student.isActive ? 'Active' : 'Inactive'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </body>
          </html>
        `;
        
        filename = `students_export_${new Date().toISOString().split('T')[0]}.html`;
        dataType = 'text/html';
      }

      // Create a download link
      const blob = new Blob([content], { type: dataType });
      const url = URL.createObjectURL(blob);
      
      // Trigger download
      if (exportRef.current) {
        exportRef.current.href = url;
        exportRef.current.download = filename;
        exportRef.current.click();
        
        // Clean up
        URL.revokeObjectURL(url);
      }

      toast({
        title: 'Export successful',
        description: `Students data has been exported as ${format.toUpperCase()}.`,
      });
    } catch (error) {
      toast({
        title: 'Export failed',
        description: 'There was an error exporting the data.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Filter students based on search query and selected grade
  const filteredStudents = students?.filter(
    (student: any) => {
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
      const matchesSearch = searchQuery === '' || 
        fullName.includes(searchQuery.toLowerCase()) || 
        student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.username && student.username.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesGrade = selectedGrade === 'all' || 
        (student.gradeLevel && student.gradeLevel === selectedGrade);
      
      return matchesSearch && matchesGrade;
    }
  );

  return (
    <>
      {/* Hidden download link for exports */}
      <a ref={exportRef} className="hidden" />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Students</h1>
          <p className="text-neutral-600">Manage and view all students</p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-wrap gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-1">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Options</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportStudentsData('csv')} disabled={isExporting}>
                <Download className="h-4 w-4 mr-2" />
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportStudentsData('pdf')} disabled={isExporting}>
                <Download className="h-4 w-4 mr-2" />
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-1">
                <Plus className="h-4 w-4" />
                <span>Add Student</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogDescription>
                  Fill in the details to add a new student to the system.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onAddStudent)} className="space-y-4">
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid grid-cols-3 mb-4">
                      <TabsTrigger value="basic">Basic Info</TabsTrigger>
                      <TabsTrigger value="additional">Additional Info</TabsTrigger>
                      <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="First name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Last name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input placeholder="Email" type="email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Username</FormLabel>
                              <FormControl>
                                <Input placeholder="Username" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password</FormLabel>
                              <FormControl>
                                <Input placeholder="Password" type="password" {...field} />
                              </FormControl>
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
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select grade" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
                                    <SelectItem key={grade} value={String(grade)}>
                                      Grade {grade}
                                    </SelectItem>
                                  ))}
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
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select section" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {['A', 'B', 'C', 'D'].map((section) => (
                                    <SelectItem key={section} value={section}>
                                      Section {section}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="isActive"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Active Status</FormLabel>
                              <p className="text-sm text-muted-foreground">
                                Set the student's account as active to allow login and access.
                              </p>
                            </div>
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                    
                    <TabsContent value="additional" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="dateOfBirth"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date of Birth</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="admissionDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Admission Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Input placeholder="Student address" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="Student phone number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="space-y-2 p-4 border rounded-md">
                        <h3 className="font-medium">Parent/Guardian Information</h3>
                        <div className="grid grid-cols-1 gap-4">
                          <FormField
                            control={form.control}
                            name="parentName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Parent/Guardian Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Parent name" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="parentEmail"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Parent Email</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Parent email" type="email" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="parentPhone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Parent Phone</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Parent phone" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="enrollment" className="space-y-4">
                      {courses && courses.length > 0 ? (
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            Select courses to enroll this student in. You can modify these later.
                          </p>
                          
                          <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto p-2 border rounded-md">
                            {courses.map((course: any) => (
                              <div key={course.id} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`course-${course.id}`}
                                  onCheckedChange={(checked) => {
                                    const currentCourses = form.getValues("enrolledCourses") || [];
                                    if (checked) {
                                      form.setValue("enrolledCourses", [...currentCourses, course.id]);
                                    } else {
                                      form.setValue("enrolledCourses", currentCourses.filter((id) => id !== course.id));
                                    }
                                  }}
                                />
                                <label 
                                  htmlFor={`course-${course.id}`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                  {course.name} - {course.code}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center p-4 text-muted-foreground">
                          <p>No courses available for enrollment</p>
                          <Button 
                            variant="outline" 
                            className="mt-2"
                            onClick={() => {
                              // You can implement navigation to the Courses page here
                              // For now, just show a toast
                              toast({
                                title: "No courses available",
                                description: "Add courses first before enrolling students"
                              });
                            }}
                          >
                            Go to Courses Page
                          </Button>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                  
                  <DialogFooter>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createStudentMutation.isPending}
                    >
                      {createStudentMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        "Add Student"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <Input
            className="pl-10"
            placeholder="Search by name, email, or username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select
          value={selectedGrade}
          onValueChange={setSelectedGrade}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
              <SelectItem key={grade} value={String(grade)}>
                Grade {grade}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Students List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Student Directory</CardTitle>
          <div className="text-sm text-muted-foreground">
            {filteredStudents?.length || 0} student{(filteredStudents?.length || 0) !== 1 ? 's' : ''}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="h-10 w-10 text-destructive mb-2" />
              <p className="text-destructive font-medium">Error loading students</p>
              <p className="text-sm text-muted-foreground mt-1">Please try again later or contact support</p>
              <Button variant="outline" onClick={() => refetch()} className="mt-4">
                Try Again
              </Button>
            </div>
          ) : filteredStudents?.length === 0 ? (
            <div className="text-center p-8 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-2">No students found</p>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery || selectedGrade !== 'all' 
                  ? "Try changing your search or filter criteria" 
                  : "Add students to get started"}
              </p>
              {searchQuery || selectedGrade !== 'all' ? (
                <Button variant="outline" onClick={() => {
                  setSearchQuery('');
                  setSelectedGrade('all');
                }}>
                  Clear Filters
                </Button>
              ) : (
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              )}
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Grade & Section</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents?.map((student: any) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          <img 
                            src={student.profileImage || "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"} 
                            alt={`${student.firstName} ${student.lastName}`} 
                            className="h-8 w-8 rounded-full mr-3 object-cover"
                          />
                          <span>{student.firstName} {student.lastName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        {student.gradeLevel ? `Grade ${student.gradeLevel}${student.section ? ` - ${student.section}` : ''}` : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          student.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {student.isActive ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <X className="h-3 w-3 mr-1" />
                              Inactive
                            </>
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewStudent(student)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Student
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteStudent(student)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Student
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {filteredStudents?.length || 0} of {students?.length || 0} students
          </div>
          {/* Pagination can be added here in the future */}
        </CardFooter>
      </Card>

      {/* View Student Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
          </DialogHeader>
          
          {selectedStudent && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <img 
                  src={selectedStudent.profileImage || "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"} 
                  alt={`${selectedStudent.firstName} ${selectedStudent.lastName}`} 
                  className="h-16 w-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-xl font-semibold">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                  <p className="text-sm text-muted-foreground">Student ID: {selectedStudent.id}</p>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedStudent.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedStudent.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
              
              <Tabs defaultValue="info">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="info">Basic Info</TabsTrigger>
                  <TabsTrigger value="academic">Academic</TabsTrigger>
                  <TabsTrigger value="contact">Contact</TabsTrigger>
                </TabsList>
                
                <TabsContent value="info" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Username</h4>
                      <p>{selectedStudent.username}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
                      <p>{selectedStudent.email}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Date of Birth</h4>
                      <p>{selectedStudent.dateOfBirth ? new Date(selectedStudent.dateOfBirth).toLocaleDateString() : 'Not set'}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Admission Date</h4>
                      <p>{selectedStudent.admissionDate ? new Date(selectedStudent.admissionDate).toLocaleDateString() : 'Not set'}</p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="academic" className="space-y-4 pt-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Grade Level</h4>
                    <p>Grade {selectedStudent.gradeLevel || 'Not assigned'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Section</h4>
                    <p>Section {selectedStudent.section || 'Not assigned'}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Enrolled Courses</h4>
                    {selectedStudent.enrolledCourses && selectedStudent.enrolledCourses.length > 0 ? (
                      <ul className="list-disc list-inside space-y-1">
                        {selectedStudent.enrolledCourses.map((courseId: number) => {
                          const course = courses?.find((c: any) => c.id === courseId);
                          return (
                            <li key={courseId}>
                              {course ? `${course.name} (${course.code})` : `Course ID: ${courseId}`}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">Not enrolled in any courses</p>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="contact" className="space-y-4 pt-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Address</h4>
                    <p>{selectedStudent.address || 'Not provided'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Phone Number</h4>
                    <p>{selectedStudent.phoneNumber || 'Not provided'}</p>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h4 className="font-medium">Parent/Guardian Information</h4>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <h5 className="text-sm font-medium text-muted-foreground">Name</h5>
                        <p>{selectedStudent.parentName || 'Not provided'}</p>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-muted-foreground">Phone</h5>
                        <p>{selectedStudent.parentPhone || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="mt-2">
                      <h5 className="text-sm font-medium text-muted-foreground">Email</h5>
                      <p>{selectedStudent.parentEmail || 'Not provided'}</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>Close</Button>
            <Button onClick={() => {
              setIsViewDialogOpen(false);
              handleEditStudent(selectedStudent);
            }}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>
              Update student information and account details.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onEditStudent)} className="space-y-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid grid-cols-3 mb-4">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="additional">Additional Info</TabsTrigger>
                  <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                          <FormControl>
                            <Input placeholder="First name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Last name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email" type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="Username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password (leave empty to keep current)</FormLabel>
                          <FormControl>
                            <Input placeholder="New password" type="password" {...field} />
                          </FormControl>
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
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select grade" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
                                <SelectItem key={grade} value={String(grade)}>
                                  Grade {grade}
                                </SelectItem>
                              ))}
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
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select section" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {['A', 'B', 'C', 'D'].map((section) => (
                                <SelectItem key={section} value={section}>
                                  Section {section}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Active Status</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Set the student's account as active to allow login and access.
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                </TabsContent>
                
                {/* Additional Info and Enrollment tabs are the same as the Add Student form */}
                <TabsContent value="additional" className="space-y-4">
                  {/* Same as in Add Student form */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="dateOfBirth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="admissionDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admission Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Student address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Student phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-2 p-4 border rounded-md">
                    <h3 className="font-medium">Parent/Guardian Information</h3>
                    <div className="grid grid-cols-1 gap-4">
                      <FormField
                        control={form.control}
                        name="parentName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Parent/Guardian Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Parent name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="parentEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Parent Email</FormLabel>
                              <FormControl>
                                <Input placeholder="Parent email" type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="parentPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Parent Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="Parent phone" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="enrollment" className="space-y-4">
                  {/* Same as in Add Student form */}
                  {courses && courses.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Select courses to enroll this student in. You can modify these later.
                      </p>
                      
                      <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto p-2 border rounded-md">
                        {courses.map((course: any) => (
                          <div key={course.id} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`course-edit-${course.id}`}
                              checked={form.getValues("enrolledCourses")?.includes(course.id)}
                              onCheckedChange={(checked) => {
                                const currentCourses = form.getValues("enrolledCourses") || [];
                                if (checked) {
                                  form.setValue("enrolledCourses", [...currentCourses, course.id]);
                                } else {
                                  form.setValue("enrolledCourses", currentCourses.filter((id) => id !== course.id));
                                }
                              }}
                            />
                            <label 
                              htmlFor={`course-edit-${course.id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {course.name} - {course.code}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-4 text-muted-foreground">
                      <p>No courses available for enrollment</p>
                      <Button variant="outline" className="mt-2">
                        Go to Courses Page
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={updateStudentMutation.isPending}
                >
                  {updateStudentMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this student? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {selectedStudent && (
            <div className="flex items-center space-x-3 p-4 border rounded-md bg-red-50">
              <div className="flex-shrink-0">
                <img 
                  src={selectedStudent.profileImage || "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"} 
                  alt={`${selectedStudent.firstName} ${selectedStudent.lastName}`} 
                  className="h-10 w-10 rounded-full object-cover"
                />
              </div>
              <div>
                <p className="font-medium">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                <p className="text-sm text-muted-foreground">{selectedStudent.email}</p>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={onDeleteStudent}
              disabled={deleteStudentMutation.isPending}
            >
              {deleteStudentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Student"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Students;
