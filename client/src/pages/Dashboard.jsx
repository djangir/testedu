import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth.jsx';
import { 
  Users, BookOpen, Video, ClipboardCheck, GraduationCap, 
  TrendingUp, TrendingDown, Calendar, Activity, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Sample data for charts - will be replaced with real data from API
const enrollmentData = [
  { month: 'Jan', current: 65, previous: 41 },
  { month: 'Feb', current: 78, previous: 52 },
  { month: 'Mar', current: 91, previous: 73 },
  { month: 'Apr', current: 105, previous: 84 },
  { month: 'May', current: 120, previous: 90 },
  { month: 'Jun', current: 132, previous: 105 },
  { month: 'Jul', current: 142, previous: 120 },
  { month: 'Aug', current: 158, previous: 134 },
  { month: 'Sep', current: 175, previous: 150 },
  { month: 'Oct', current: 190, previous: 165 },
  { month: 'Nov', current: 205, previous: 178 },
  { month: 'Dec', current: 220, previous: 190 }
];

const attendanceData = [
  { name: 'Grade 9', rate: 92 },
  { name: 'Grade 10', rate: 88 },
  { name: 'Grade 11', rate: 85 },
  { name: 'Grade 12', rate: 83 }
];

const performanceData = [
  { name: 'Excellent', value: 30 },
  { name: 'Good', value: 45 },
  { name: 'Average', value: 20 },
  { name: 'Needs Help', value: 5 }
];

const COLORS = ['#00C49F', '#0088FE', '#FFBB28', '#FF8042'];

// Sample activities for the feed
const recentActivities = [
  {
    id: 1,
    title: 'New Live Class Scheduled',
    description: 'Advanced Mathematics on Monday at 10:00 AM',
    date: '10 minutes ago',
    type: 'announcement'
  },
  {
    id: 2,
    title: 'Attendance Updated',
    description: 'Physics class attendance for Grade 11 has been updated',
    date: '2 hours ago',
    type: 'attendance'
  },
  {
    id: 3,
    title: 'Exam Results Published',
    description: 'Mid-term examination results for Grade 10 are now available',
    date: 'Yesterday',
    type: 'grade'
  },
  {
    id: 4,
    title: 'New Student Enrollment',
    description: 'Sarah Johnson has enrolled in Biology 101',
    date: '2 days ago',
    type: 'student-enrollment'
  }
];

// List of upcoming classes
const upcomingClasses = [
  {
    id: 1,
    title: 'Advanced Mathematics',
    teacher: 'Dr. Richard Hughes',
    time: 'Today, 10:00 AM',
    status: 'scheduled'
  },
  {
    id: 2,
    title: 'Physics Fundamentals',
    teacher: 'Prof. Jessica Miller',
    time: 'Today, 2:00 PM',
    status: 'scheduled'
  },
  {
    id: 3,
    title: 'World History',
    teacher: 'Mr. David Thompson',
    time: 'Tomorrow, 9:00 AM',
    status: 'scheduled'
  }
];

// Activity icon mapping
const getActivityIcon = (type) => {
  switch (type) {
    case 'announcement':
      return <Video className="h-6 w-6 text-blue-500" />;
    case 'attendance':
      return <ClipboardCheck className="h-6 w-6 text-green-500" />;
    case 'grade':
      return <GraduationCap className="h-6 w-6 text-purple-500" />;
    case 'student-enrollment':
      return <Users className="h-6 w-6 text-orange-500" />;
    default:
      return <Activity className="h-6 w-6 text-gray-500" />;
  }
};

function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Fetch dashboard data using react-query
  const { data: dashboardData, isLoading, isError, refetch } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
    // If API is down, fallback to local data for demo
    onError: (error) => {
      toast({
        title: 'Error loading dashboard data',
        description: error.message,
        variant: 'destructive',
      });
    }
  });
  
  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <RefreshCw className="h-12 w-12 animate-spin text-primary mb-4" />
        <h2 className="text-xl font-medium">Loading dashboard data...</h2>
      </div>
    );
  }
  
  // Stats cards for admin/teacher dashboard
  const StatsCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">42</div>
          <p className="text-xs text-muted-foreground">+4 from last month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">2,853</div>
          <p className="text-xs text-muted-foreground">+18% from last month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Courses</CardTitle>
          <BookOpen className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">126</div>
          <p className="text-xs text-muted-foreground">+6 from last month</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
          <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">87.5%</div>
          <div className="flex items-center">
            <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
            <p className="text-xs text-red-500">-1.2% from last week</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
  
  // Stats cards for student dashboard
  const StudentStatsCards = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Enrolled Courses</CardTitle>
          <BookOpen className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">6</div>
          <p className="text-xs text-muted-foreground">Current semester</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
          <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">92.3%</div>
          <div className="flex items-center">
            <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
            <p className="text-xs text-green-500">+2.8% from last month</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
          <GraduationCap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">3</div>
          <p className="text-xs text-muted-foreground">Next 2 weeks</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Live Classes</CardTitle>
          <Video className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">2</div>
          <p className="text-xs text-muted-foreground">Scheduled today</p>
        </CardContent>
      </Card>
    </div>
  );
  
  // Charts section
  const ChartsSection = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
      <Card className="md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle>Enrollment Trends</CardTitle>
          <CardDescription>Comparison with previous academic year</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={enrollmentData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="current"
                  name="Current Year"
                  stroke="#0284c7"
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  name="Previous Year"
                  stroke="#9ca3af"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2 lg:col-span-3">
        <CardHeader>
          <CardTitle>Attendance Rate</CardTitle>
          <CardDescription>By grade level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendanceData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="rate" name="Attendance Rate" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2 lg:col-span-3">
        <CardHeader>
          <CardTitle>Student Performance</CardTitle>
          <CardDescription>Distribution by performance level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={performanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      <Card className="md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Latest updates across the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start">
                <div className="mr-4">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">{activity.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
  
  // Upcoming live classes section
  const UpcomingClassesSection = () => (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Upcoming Live Classes</CardTitle>
        <CardDescription>Classes scheduled in the next 24 hours</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcomingClasses.map((liveClass) => (
            <div key={liveClass.id} className="flex items-center justify-between p-4 border rounded-md">
              <div className="flex items-center">
                <Video className="h-8 w-8 text-blue-500 mr-4" />
                <div>
                  <h4 className="font-medium">{liveClass.title}</h4>
                  <p className="text-sm text-muted-foreground">{liveClass.teacher}</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="mr-4 text-right">
                  <p className="text-sm">{liveClass.time}</p>
                  <p className="text-xs capitalize text-blue-500">{liveClass.status}</p>
                </div>
                <Button variant="outline" size="sm">
                  Join
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName}! Here's what's happening.
          </p>
        </div>
        <Button
          variant="outline"
          className="flex items-center"
          onClick={() => {
            refetch();
            toast({
              title: 'Dashboard refreshed',
              description: 'The dashboard data has been updated.',
            });
          }}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academics">Academics</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          {user?.role === 'student' ? <StudentStatsCards /> : <StatsCards />}
          <ChartsSection />
        </TabsContent>
        
        <TabsContent value="academics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Academic Performance</CardTitle>
              <CardDescription>Your performance across all subjects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-10">
                <p className="text-muted-foreground">Academic performance details will be displayed here.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="schedule" className="space-y-4">
          <UpcomingClassesSection />
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Weekly Timetable</CardTitle>
              <CardDescription>Your class schedule for the week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-10">
                <p className="text-muted-foreground">Timetable details will be displayed here.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default Dashboard;