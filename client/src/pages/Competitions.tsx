import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Loader2, Plus, Calendar, MapPin, Trophy, Clock, Users } from 'lucide-react';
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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Form schema for creating a competition
const competitionFormSchema = z.object({
  name: z.string().min(3, {
    message: "Competition name must be at least 3 characters.",
  }),
  description: z.string().min(10, {
    message: "Description must be at least 10 characters."
  }),
  startDate: z.string().refine(val => !isNaN(Date.parse(val)), {
    message: "Please enter a valid date"
  }),
  endDate: z.string().refine(val => !isNaN(Date.parse(val)), {
    message: "Please enter a valid date"
  }),
  registrationDeadline: z.string().refine(val => !isNaN(Date.parse(val)), {
    message: "Please enter a valid date"
  }),
  category: z.string().min(2, {
    message: "Category is required."
  }),
  location: z.string().min(3, {
    message: "Location is required."
  }),
  hostSchoolId: z.number({
    required_error: "Host school is required",
  }),
  maxParticipants: z.number().optional(),
  associationId: z.number().optional(),
  status: z.enum(["upcoming", "ongoing", "completed", "cancelled"]).default("upcoming"),
});

type CompetitionFormValues = z.infer<typeof competitionFormSchema>;

const statusColors = {
  'upcoming': 'bg-blue-100 text-blue-800',
  'ongoing': 'bg-green-100 text-green-800',
  'completed': 'bg-purple-100 text-purple-800',
  'cancelled': 'bg-red-100 text-red-800'
};

// Competition card component
const CompetitionCard = ({ competition }) => {
  const startDate = new Date(competition.startDate);
  const endDate = new Date(competition.endDate);
  const registrationDeadline = new Date(competition.registrationDeadline);
  const isPastRegistration = new Date() > registrationDeadline;
  
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className={`h-3 ${competition.status === 'upcoming' ? 'bg-blue-600' : 
                            competition.status === 'ongoing' ? 'bg-green-600' : 
                            competition.status === 'completed' ? 'bg-purple-600' : 
                            'bg-red-600'}`}>
      </div>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl font-bold">{competition.name}</CardTitle>
            <CardDescription className="text-sm flex items-center gap-1">
              <Trophy className="h-3 w-3" />
              {competition.category}
            </CardDescription>
          </div>
          <Badge className={statusColors[competition.status]}>
            {competition.status.charAt(0).toUpperCase() + competition.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{competition.description}</p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">
              {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">{competition.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">
              Registration Deadline: {format(registrationDeadline, 'MMM d, yyyy')}
            </span>
          </div>
          {competition.maxParticipants && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">
                Max Participants: {competition.maxParticipants}
              </span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="bg-gray-50 border-t px-6 py-3">
        <Button 
          variant="outline" 
          className="w-full" 
          disabled={isPastRegistration && competition.status !== 'upcoming'}
        >
          {isPastRegistration 
            ? competition.status === 'upcoming' 
              ? 'View Details' 
              : 'Registration Closed'
            : 'Register Now'}
        </Button>
      </CardFooter>
    </Card>
  );
};

const Competitions = () => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');

  // Form setup
  const form = useForm<CompetitionFormValues>({
    resolver: zodResolver(competitionFormSchema),
    defaultValues: {
      name: "",
      description: "",
      startDate: "",
      endDate: "",
      registrationDeadline: "",
      category: "",
      location: "",
      hostSchoolId: undefined,
      maxParticipants: undefined,
      associationId: undefined,
      status: "upcoming",
    },
  });

  // Fetch schools for dropdown
  const { data: schools } = useQuery({
    queryKey: ['/api/schools'],
    staleTime: 60000, // 1 minute
  });

  // Fetch competitions data with filter
  const { data: competitions, isLoading, error } = useQuery({
    queryKey: ['/api/competitions', { status: activeTab !== 'all' ? activeTab : undefined }],
    queryFn: async ({ queryKey }) => {
      const [_, params] = queryKey;
      let url = '/api/competitions';
      if (params.status) {
        url = `/api/competitions?status=${params.status}`;
      }
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch competitions');
      }
      return response.json();
    },
    staleTime: 30000, // 30 seconds
  });

  // Mutation for creating a new competition
  const createCompetitionMutation = useMutation({
    mutationFn: async (data: CompetitionFormValues) => {
      const response = await apiRequest('POST', '/api/competitions', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Competition created successfully",
        description: "The new competition has been added to the system.",
      });
      setOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/competitions'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create competition",
        description: error.message || "There was an error creating the competition. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Submit handler
  const onSubmit = (data: CompetitionFormValues) => {
    createCompetitionMutation.mutate(data);
  };

  // Filter competitions based on status
  const filterCompetitions = (status: string) => {
    setActiveTab(status);
    queryClient.invalidateQueries({ queryKey: ['/api/competitions'] });
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-destructive">Error loading competitions data. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Competitions</h1>
          <p className="text-muted-foreground">
            View and manage all competitions in the system
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Competition
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Competition</DialogTitle>
              <DialogDescription>
                Fill out the form below to add a new competition to the system.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Competition Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Annual Science Fair" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input placeholder="Science, Sports, Arts, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="registrationDeadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registration Deadline</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxParticipants"
                    render={({ field: { value, onChange, ...field } }) => (
                      <FormItem>
                        <FormLabel>Max Participants (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="100" 
                            onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            value={value === undefined ? "" : value}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="School Auditorium, City Sports Complex, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hostSchoolId"
                  render={({ field: { value, onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel>Host School</FormLabel>
                      <Select 
                        onValueChange={(value) => onChange(parseInt(value))}
                        value={value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a host school" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {schools && schools.map((school) => (
                            <SelectItem key={school.id} value={school.id.toString()}>
                              {school.name}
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
                          placeholder="Provide details about the competition" 
                          className="resize-none h-24" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={createCompetitionMutation.isPending}
                    className="w-full"
                  >
                    {createCompetitionMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Competition"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status tabs */}
      <Tabs defaultValue="upcoming" value={activeTab} onValueChange={filterCompetitions}>
        <TabsList className="mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="ongoing">Ongoing</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          {/* Competitions grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {competitions && competitions.length > 0 ? (
              competitions.map((competition) => (
                <CompetitionCard key={competition.id} competition={competition} />
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No competitions found. Click the "Add Competition" button to create one.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Competitions;