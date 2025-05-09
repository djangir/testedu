import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Loader2, Plus, Link, Calendar, Building2, School } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Form schema for creating a school association
const associationFormSchema = z.object({
  name: z.string().min(3, {
    message: "Association name must be at least 3 characters.",
  }),
  description: z.string().min(10, {
    message: "Description must be at least 10 characters."
  }),
  type: z.enum(["partnership", "affiliation", "branch", "collaboration", "competition"], {
    required_error: "Please select an association type.",
  }),
  schoolId: z.number({
    required_error: "Primary school is required",
  }),
  associatedSchoolId: z.number({
    required_error: "Associated school is required",
  }),
  startDate: z.string().refine(val => !isNaN(Date.parse(val)), {
    message: "Please enter a valid date"
  }),
  endDate: z.string().optional(),
  status: z.enum(["pending", "active", "inactive", "terminated"]).default("pending"),
});

type AssociationFormValues = z.infer<typeof associationFormSchema>;

const typeLabels = {
  'partnership': 'Partnership',
  'affiliation': 'Affiliation',
  'branch': 'Branch',
  'collaboration': 'Collaboration',
  'competition': 'Competition'
};

const statusColors = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'active': 'bg-green-100 text-green-800',
  'inactive': 'bg-gray-100 text-gray-800',
  'terminated': 'bg-red-100 text-red-800'
};

// Association card component
const AssociationCard = ({ association }) => {
  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className={`h-3 ${association.type === 'partnership' ? 'bg-blue-600' : 
                            association.type === 'affiliation' ? 'bg-green-600' : 
                            association.type === 'branch' ? 'bg-purple-600' : 
                            association.type === 'collaboration' ? 'bg-orange-600' :
                            'bg-red-600'}`}>
      </div>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl font-bold">{association.name}</CardTitle>
            <CardDescription className="text-sm flex items-center gap-1">
              <Link className="h-3 w-3" />
              {typeLabels[association.type]}
            </CardDescription>
          </div>
          <Badge className={statusColors[association.status]}>
            {association.status.charAt(0).toUpperCase() + association.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{association.description}</p>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <School className="h-4 w-4 text-gray-500" />
            <div>
              <div className="font-medium">Primary School</div>
              <div className="text-gray-600">{association.schoolName}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-500" />
            <div>
              <div className="font-medium">Associated School</div>
              <div className="text-gray-600">{association.associatedSchoolName}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <div>
              <div className="font-medium">Duration</div>
              <div className="text-gray-600">
                {new Date(association.startDate).toLocaleDateString()} - 
                {association.endDate 
                  ? new Date(association.endDate).toLocaleDateString() 
                  : 'Ongoing'}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-gray-50 border-t px-6 py-3">
        <Button 
          variant="outline" 
          className="w-full"
        >
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
};

const SchoolAssociations = () => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('active');

  // Form setup
  const form = useForm<AssociationFormValues>({
    resolver: zodResolver(associationFormSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "partnership",
      schoolId: undefined,
      associatedSchoolId: undefined,
      startDate: "",
      endDate: "",
      status: "pending",
    },
  });

  // Fetch schools for dropdown
  const { data: schools } = useQuery({
    queryKey: ['/api/schools'],
    staleTime: 60000, // 1 minute
  });

  // Fetch associations data with filter
  const { data: associations, isLoading, error } = useQuery({
    queryKey: ['/api/school-associations', { status: activeTab !== 'all' ? activeTab : undefined }],
    queryFn: async ({ queryKey }) => {
      const [_, params] = queryKey;
      let url = '/api/school-associations';
      if (params.status) {
        url = `/api/school-associations?status=${params.status}`;
      }
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch associations');
      }
      const data = await response.json();
      
      // Enhance the data with school names
      if (schools) {
        return data.map(association => {
          const primarySchool = schools.find(s => s.id === association.schoolId);
          const associatedSchool = schools.find(s => s.id === association.associatedSchoolId);
          return {
            ...association,
            schoolName: primarySchool ? primarySchool.name : 'Unknown School',
            associatedSchoolName: associatedSchool ? associatedSchool.name : 'Unknown School'
          };
        });
      }
      
      return data;
    },
    staleTime: 30000, // 30 seconds
    enabled: !!schools, // Only run this query when schools data is available
  });

  // Mutation for creating a new association
  const createAssociationMutation = useMutation({
    mutationFn: async (data: AssociationFormValues) => {
      const response = await apiRequest('POST', '/api/school-associations', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Association created successfully",
        description: "The new school association has been added to the system.",
      });
      setOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/school-associations'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create association",
        description: error.message || "There was an error creating the association. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Submit handler
  const onSubmit = (data: AssociationFormValues) => {
    // Ensure the two selected schools are different
    if (data.schoolId === data.associatedSchoolId) {
      toast({
        title: "Invalid selection",
        description: "Primary school and associated school cannot be the same.",
        variant: "destructive",
      });
      return;
    }
    
    createAssociationMutation.mutate(data);
  };

  // Filter associations based on status
  const filterAssociations = (status: string) => {
    setActiveTab(status);
    queryClient.invalidateQueries({ queryKey: ['/api/school-associations'] });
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
        <p className="text-destructive">Error loading associations data. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">School Associations</h1>
          <p className="text-muted-foreground">
            Manage partnerships, affiliations, and collaborations between schools
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Association
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New School Association</DialogTitle>
              <DialogDescription>
                Fill out the form below to establish a new relationship between two schools.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Association Name</FormLabel>
                      <FormControl>
                        <Input placeholder="City School Partnership Program" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Association Type</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="partnership">Partnership</SelectItem>
                            <SelectItem value="affiliation">Affiliation</SelectItem>
                            <SelectItem value="branch">Branch</SelectItem>
                            <SelectItem value="collaboration">Collaboration</SelectItem>
                            <SelectItem value="competition">Competition</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="terminated">Terminated</SelectItem>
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
                    name="schoolId"
                    render={({ field: { value, onChange, ...field } }) => (
                      <FormItem>
                        <FormLabel>Primary School</FormLabel>
                        <Select 
                          onValueChange={(value) => onChange(parseInt(value))}
                          value={value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a school" />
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
                    name="associatedSchoolId"
                    render={({ field: { value, onChange, ...field } }) => (
                      <FormItem>
                        <FormLabel>Associated School</FormLabel>
                        <Select 
                          onValueChange={(value) => onChange(parseInt(value))}
                          value={value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a school" />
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
                </div>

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
                        <FormLabel>End Date (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormDescription>
                          Leave empty for ongoing associations
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Provide details about this association" 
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
                    disabled={createAssociationMutation.isPending}
                    className="w-full"
                  >
                    {createAssociationMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Association"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status tabs */}
      <Tabs defaultValue="active" value={activeTab} onValueChange={filterAssociations}>
        <TabsList className="mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="inactive">Inactive</TabsTrigger>
          <TabsTrigger value="terminated">Terminated</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          {/* Associations grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {associations && associations.length > 0 ? (
              associations.map((association) => (
                <AssociationCard key={association.id} association={association} />
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No associations found. Click the "Add Association" button to create one.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SchoolAssociations;