import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const Timetable = () => {
  const [selectedDay, setSelectedDay] = useState('monday');
  const [selectedClass, setSelectedClass] = useState('11A');
  const { toast } = useToast();

  // Form schema for adding a timetable slot
  const formSchema = z.object({
    day: z.string().min(1, 'Day is required'),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
    subject: z.string().min(1, 'Subject is required'),
    teacher: z.string().min(1, 'Teacher is required'),
    room: z.string().min(1, 'Room is required'),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      day: 'monday',
      startTime: '',
      endTime: '',
      subject: '',
      teacher: '',
      room: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // In a real app, this would send data to the backend
    toast({
      title: 'Timetable Updated',
      description: `Added ${values.subject} on ${values.day} from ${values.startTime} to ${values.endTime}`,
    });
    form.reset();
  };

  // Mock timetable data
  const timetableData = {
    monday: [
      { id: 1, subject: 'Mathematics', startTime: '08:30 AM', endTime: '09:30 AM', teacher: 'Dr. Robert Chen', room: 'Room 101' },
      { id: 2, subject: 'Physics', startTime: '09:40 AM', endTime: '10:40 AM', teacher: 'Prof. David Wilson', room: 'Room 205' },
      { id: 3, subject: 'English Literature', startTime: '11:00 AM', endTime: '12:00 PM', teacher: 'Ms. Emily Parker', room: 'Room 103' },
      { id: 4, subject: 'Lunch Break', startTime: '12:00 PM', endTime: '12:45 PM', teacher: '', room: 'Cafeteria' },
      { id: 5, subject: 'Computer Science', startTime: '12:50 PM', endTime: '01:50 PM', teacher: 'Mr. Jason Lee', room: 'Lab 3' },
      { id: 6, subject: 'Chemistry', startTime: '02:00 PM', endTime: '03:00 PM', teacher: 'Dr. Sophia Martinez', room: 'Lab 2' },
    ],
    tuesday: [
      { id: 7, subject: 'History', startTime: '08:30 AM', endTime: '09:30 AM', teacher: 'Ms. Emily Parker', room: 'Room 104' },
      { id: 8, subject: 'Mathematics', startTime: '09:40 AM', endTime: '10:40 AM', teacher: 'Dr. Robert Chen', room: 'Room 101' },
      { id: 9, subject: 'Geography', startTime: '11:00 AM', endTime: '12:00 PM', teacher: 'Mr. Michael Brown', room: 'Room 106' },
      { id: 10, subject: 'Lunch Break', startTime: '12:00 PM', endTime: '12:45 PM', teacher: '', room: 'Cafeteria' },
      { id: 11, subject: 'Physical Education', startTime: '12:50 PM', endTime: '01:50 PM', teacher: 'Mr. Thomas Clark', room: 'Gymnasium' },
      { id: 12, subject: 'Biology', startTime: '02:00 PM', endTime: '03:00 PM', teacher: 'Dr. Lisa Wong', room: 'Lab 1' },
    ],
    wednesday: [
      { id: 13, subject: 'Physics', startTime: '08:30 AM', endTime: '09:30 AM', teacher: 'Prof. David Wilson', room: 'Room 205' },
      { id: 14, subject: 'Computer Science', startTime: '09:40 AM', endTime: '10:40 AM', teacher: 'Mr. Jason Lee', room: 'Lab 3' },
      { id: 15, subject: 'Mathematics', startTime: '11:00 AM', endTime: '12:00 PM', teacher: 'Dr. Robert Chen', room: 'Room 101' },
      { id: 16, subject: 'Lunch Break', startTime: '12:00 PM', endTime: '12:45 PM', teacher: '', room: 'Cafeteria' },
      { id: 17, subject: 'Art', startTime: '12:50 PM', endTime: '01:50 PM', teacher: 'Ms. Sarah Johnson', room: 'Art Studio' },
      { id: 18, subject: 'English Literature', startTime: '02:00 PM', endTime: '03:00 PM', teacher: 'Ms. Emily Parker', room: 'Room 103' },
    ],
    thursday: [
      { id: 19, subject: 'Chemistry', startTime: '08:30 AM', endTime: '09:30 AM', teacher: 'Dr. Sophia Martinez', room: 'Lab 2' },
      { id: 20, subject: 'Biology', startTime: '09:40 AM', endTime: '10:40 AM', teacher: 'Dr. Lisa Wong', room: 'Lab 1' },
      { id: 21, subject: 'History', startTime: '11:00 AM', endTime: '12:00 PM', teacher: 'Ms. Emily Parker', room: 'Room 104' },
      { id: 22, subject: 'Lunch Break', startTime: '12:00 PM', endTime: '12:45 PM', teacher: '', room: 'Cafeteria' },
      { id: 23, subject: 'Music', startTime: '12:50 PM', endTime: '01:50 PM', teacher: 'Mr. Daniel Kim', room: 'Music Room' },
      { id: 24, subject: 'Mathematics', startTime: '02:00 PM', endTime: '03:00 PM', teacher: 'Dr. Robert Chen', room: 'Room 101' },
    ],
    friday: [
      { id: 25, subject: 'English Literature', startTime: '08:30 AM', endTime: '09:30 AM', teacher: 'Ms. Emily Parker', room: 'Room 103' },
      { id: 26, subject: 'Geography', startTime: '09:40 AM', endTime: '10:40 AM', teacher: 'Mr. Michael Brown', room: 'Room 106' },
      { id: 27, subject: 'Physics Lab', startTime: '11:00 AM', endTime: '12:00 PM', teacher: 'Prof. David Wilson', room: 'Lab 4' },
      { id: 28, subject: 'Lunch Break', startTime: '12:00 PM', endTime: '12:45 PM', teacher: '', room: 'Cafeteria' },
      { id: 29, subject: 'Computer Science', startTime: '12:50 PM', endTime: '01:50 PM', teacher: 'Mr. Jason Lee', room: 'Lab 3' },
      { id: 30, subject: 'Library Period', startTime: '02:00 PM', endTime: '03:00 PM', teacher: 'Ms. Rachel Green', room: 'Library' },
    ],
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  const classes = ['6A', '6B', '7A', '7B', '8A', '8B', '9A', '9B', '10A', '10B', '11A', '11B', '12A', '12B'];

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Timetable</h1>
          <p className="text-neutral-600">View and manage class schedules</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button className="px-4 py-2 bg-white border border-neutral-300 rounded-md text-neutral-700 hover:bg-neutral-50">
            <i className="fas fa-download mr-2"></i>
            <span>Export</span>
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary-500 hover:bg-primary-600">
                <i className="fas fa-plus mr-2"></i>
                <span>Add Period</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Add Timetable Period</DialogTitle>
                <DialogDescription>
                  Fill in the details to add a new period to the timetable.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="day"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Day</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="monday">Monday</SelectItem>
                            <SelectItem value="tuesday">Tuesday</SelectItem>
                            <SelectItem value="wednesday">Wednesday</SelectItem>
                            <SelectItem value="thursday">Thursday</SelectItem>
                            <SelectItem value="friday">Friday</SelectItem>
                          </SelectContent>
                        </Select>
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
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Mathematics" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="teacher"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teacher</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Dr. Robert Chen" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="room"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Room</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Room 101" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <DialogFooter>
                    <Button type="submit">Add Period</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Select
            value={selectedClass}
            onValueChange={setSelectedClass}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((cls) => (
                <SelectItem key={cls} value={cls}>
                  Class {cls}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex-1">
          <Select
            value={selectedDay}
            onValueChange={setSelectedDay}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select day" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monday">Monday</SelectItem>
              <SelectItem value="tuesday">Tuesday</SelectItem>
              <SelectItem value="wednesday">Wednesday</SelectItem>
              <SelectItem value="thursday">Thursday</SelectItem>
              <SelectItem value="friday">Friday</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Timetable View */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>
            Class {selectedClass} Timetable - {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}
          </CardTitle>
          <div className="flex space-x-2">
            {days.map((day) => (
              <Button
                key={day}
                variant={day === selectedDay ? 'default' : 'outline'}
                className={`px-3 py-1 text-xs ${day === selectedDay ? 'bg-primary-500' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                {day.charAt(0).toUpperCase() + day.slice(1, 3)}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {timetableData[selectedDay as keyof typeof timetableData].map((period) => (
            <div 
              key={period.id} 
              className={`mb-4 p-4 border rounded-lg ${
                period.subject === 'Lunch Break' 
                  ? 'bg-neutral-50 border-neutral-200'
                  : 'bg-white border-primary-100 hover:border-primary-200'
              } transition-colors`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="flex items-start md:items-center">
                  <div className="bg-primary-100 text-primary-800 rounded-lg p-2 font-medium text-center min-w-20">
                    <div>{period.startTime}</div>
                    <div className="text-xs text-primary-600">to</div>
                    <div>{period.endTime}</div>
                  </div>
                  <div className="ml-4">
                    <h3 className="font-medium text-lg">{period.subject}</h3>
                    {period.teacher && (
                      <p className="text-neutral-600 text-sm">
                        <i className="fas fa-chalkboard-teacher mr-1"></i> {period.teacher}
                      </p>
                    )}
                    {period.room && (
                      <p className="text-neutral-500 text-sm">
                        <i className="fas fa-door-open mr-1"></i> {period.room}
                      </p>
                    )}
                  </div>
                </div>
                {period.subject !== 'Lunch Break' && (
                  <div className="mt-3 md:mt-0 flex space-x-2">
                    <Button variant="outline" size="sm">
                      <i className="fas fa-edit mr-1"></i> Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600">
                      <i className="fas fa-trash-alt mr-1"></i> Delete
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Weekly Overview</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-6 gap-2">
              <div className="font-medium p-2 bg-neutral-100 rounded-md">Time</div>
              {days.map((day) => (
                <div key={day} className="font-medium p-2 bg-neutral-100 rounded-md">
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </div>
              ))}
            </div>
            
            {['08:30 - 09:30', '09:40 - 10:40', '11:00 - 12:00', '12:00 - 12:45', '12:50 - 01:50', '02:00 - 03:00'].map((timeSlot, index) => (
              <div key={timeSlot} className="grid grid-cols-6 gap-2 mt-2">
                <div className="p-2 bg-neutral-50 rounded-md text-sm">
                  {timeSlot}
                </div>
                {days.map((day) => {
                  const period = timetableData[day as keyof typeof timetableData][index];
                  return (
                    <div 
                      key={`${day}-${timeSlot}`} 
                      className={`p-2 text-sm rounded-md ${
                        period.subject === 'Lunch Break' 
                          ? 'bg-neutral-100 text-neutral-700' 
                          : 'bg-primary-50 text-primary-700'
                      }`}
                    >
                      {period.subject}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default Timetable;
