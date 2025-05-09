import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import LiveClassInterface from '@/components/live-class/LiveClassInterface';
import { useAuth } from '@/hooks/useAuth';

const LiveClasses = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState<any>(null);

  // Fetch live classes
  const { data: liveClasses, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/live-classes'],
  });

  // Fetch courses for the form
  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  // Form schema for creating a new live class
  const formSchema = z.object({
    title: z.string().min(2, 'Title must be at least 2 characters'),
    courseId: z.string().min(1, 'Course is required'),
    description: z.string().optional(),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      courseId: '',
      description: '',
      startTime: '',
      endTime: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // Ensure both dates are valid and endTime is after startTime
      const startDate = new Date(values.startTime);
      const endDate = new Date(values.endTime);

      if (endDate <= startDate) {
        toast({
          title: 'Error',
          description: 'End time must be after start time',
          variant: 'destructive',
        });
        return;
      }

      const liveClassData = {
        title: values.title,
        courseId: parseInt(values.courseId),
        teacherId: user?.id || 0, // Assuming current user is the teacher
        description: values.description || '',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
        status: 'scheduled',
      };

      await apiRequest('POST', '/api/live-classes', liveClassData);
      toast({
        title: 'Success!',
        description: 'Live class scheduled successfully',
      });
      form.reset();
      refetch();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to schedule live class. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };
  
  // Format time
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };
  
  // Format duration
  const formatDuration = (startDateString: string, endDateString: string) => {
    const startDate = new Date(startDateString);
    const endDate = new Date(endDateString);
    const durationMs = endDate.getTime() - startDate.getTime();
    const minutes = Math.floor(durationMs / (1000 * 60));
    
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
    }
  };
  
  // Handle join class
  const handleJoinClass = (liveClass: any) => {
    setSelectedClass({
      ...liveClass,
      course: {
        name: getCourseNameById(liveClass.courseId),
        gradeLevel: getCourseGradeById(liveClass.courseId),
        section: getCourseSectionById(liveClass.courseId),
      },
      teacher: {
        id: liveClass.teacherId,
        firstName: 'Robert', // Mock data
        lastName: 'Chen',    // Mock data
        profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"
      }
    });
  };

  // Helper functions to get course details
  const getCourseNameById = (courseId: number) => {
    if (!courses) return 'Unknown Course';
    const course = courses.find((c: any) => c.id === courseId);
    return course ? course.name : 'Unknown Course';
  };

  const getCourseGradeById = (courseId: number) => {
    if (!courses) return '';
    const course = courses.find((c: any) => c.id === courseId);
    return course ? course.gradeLevel : '';
  };

  const getCourseSectionById = (courseId: number) => {
    if (!courses) return '';
    const course = courses.find((c: any) => c.id === courseId);
    return course ? course.section : '';
  };

  if (selectedClass) {
    return (
      <>
        <Button 
          onClick={() => setSelectedClass(null)} 
          className="mb-6"
          variant="outline"
        >
          <i className="fas fa-arrow-left mr-2"></i> Back to Live Classes
        </Button>
        
        <LiveClassInterface 
          liveClass={selectedClass} 
          currentUser={user || { id: 0, firstName: '', lastName: '', profileImage: '' }}
        />
      </>
    );
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Live Classes</h1>
          <p className="text-neutral-600">Schedule and manage virtual classes</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary-500 hover:bg-primary-600">
                <i className="fas fa-plus mr-2"></i>
                <span>Schedule Class</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Schedule New Live Class</DialogTitle>
                <DialogDescription>
                  Fill in the details to schedule a new virtual class.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Class Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Advanced Mathematics - Calculus" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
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
                                {course.name} (Grade {course.gradeLevel}-{course.section})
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
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter class description and topics" 
                            className="resize-none" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} />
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
                            <Input type="datetime-local" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">Schedule Class</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Live Classes Tabs */}
      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-auto">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="ongoing">Ongoing</TabsTrigger>
          <TabsTrigger value="past">Past Classes</TabsTrigger>
        </TabsList>

        {/* Upcoming Classes */}
        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Live Classes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-4">Loading live classes...</div>
              ) : error ? (
                <div className="text-center text-red-500 py-4">Error loading live classes</div>
              ) : liveClasses?.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-calendar-day text-4xl text-neutral-300 mb-2"></i>
                  <p className="text-neutral-600">No upcoming classes scheduled</p>
                  <Button className="mt-4 bg-primary-500 hover:bg-primary-600">
                    <i className="fas fa-plus mr-2"></i>
                    <span>Schedule a Class</span>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {liveClasses?.filter((lc: any) => lc.status === 'scheduled' || lc.status === 'pending').map((liveClass: any) => (
                    <Card key={liveClass.id} className="overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                      <div className="bg-primary-500 text-white p-3">
                        <h3 className="font-medium truncate">{liveClass.title}</h3>
                        <p className="text-sm opacity-90 truncate">{getCourseNameById(liveClass.courseId)}</p>
                      </div>
                      <CardContent className="p-4">
                        <div className="mb-4 space-y-2">
                          <div className="flex items-start">
                            <i className="fas fa-calendar-day text-primary-500 mt-1 w-5"></i>
                            <div className="ml-2">
                              <p className="text-sm font-medium">{formatDate(liveClass.startTime)}</p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <i className="fas fa-clock text-primary-500 mt-1 w-5"></i>
                            <div className="ml-2">
                              <p className="text-sm">{formatTime(liveClass.startTime)} - {formatTime(liveClass.endTime)}</p>
                              <p className="text-xs text-neutral-500">({formatDuration(liveClass.startTime, liveClass.endTime)})</p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <i className="fas fa-chalkboard-teacher text-primary-500 mt-1 w-5"></i>
                            <p className="ml-2 text-sm">Teacher ID: {liveClass.teacherId}</p>
                          </div>
                        </div>
                        <div className="pt-3 border-t border-neutral-200 mt-2 flex items-center justify-between">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            liveClass.status === 'scheduled' 
                              ? 'bg-secondary-100 text-secondary-800' 
                              : 'bg-neutral-100 text-neutral-800'
                          }`}>
                            {liveClass.status === 'scheduled' ? 'Scheduled' : 'Pending'}
                          </span>
                          <Button
                            onClick={() => handleJoinClass(liveClass)}
                            variant={liveClass.status === 'scheduled' ? 'default' : 'outline'}
                            className={liveClass.status === 'scheduled' ? 'bg-primary-500 hover:bg-primary-600' : ''}
                          >
                            {liveClass.status === 'scheduled' ? (
                              <>Join</>
                            ) : (
                              <>Remind</>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ongoing Classes */}
        <TabsContent value="ongoing">
          <Card>
            <CardHeader>
              <CardTitle>Ongoing Live Classes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <i className="fas fa-video text-4xl text-neutral-300 mb-2"></i>
                <p className="text-neutral-600">No classes are currently in progress</p>
                <p className="text-neutral-500 text-sm mt-1">Ongoing classes will appear here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Past Classes */}
        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Classes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <i className="fas fa-history text-4xl text-neutral-300 mb-2"></i>
                <p className="text-neutral-600">No past classes found</p>
                <p className="text-neutral-500 text-sm mt-1">Completed classes will be listed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default LiveClasses;
