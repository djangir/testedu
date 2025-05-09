import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import StatCard from '@/components/dashboard/StatCard';
import EnrollmentChart from '@/components/dashboard/EnrollmentChart';
import PerformanceChart from '@/components/dashboard/PerformanceChart';
import LiveClassesTable from '@/components/dashboard/LiveClassesTable';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import StudentPerformanceTable from '@/components/dashboard/StudentPerformanceTable';
import { useAuth } from '@/hooks/useAuth';

interface DashboardData {
  counts: {
    teachers: number;
    students: number;
    courses: number;
  };
  attendance: {
    averagePercentage: number;
    trend: number;
  };
  performance: {
    excellent: number;
    good: number;
    average: number;
    needsHelp: number;
  };
  enrollmentTrends: {
    currentYear: (number | null)[];
    previousYear: number[];
  };
  recentActivities: any[];
  upcomingLiveClasses: any[];
}

const Dashboard = () => {
  const { user } = useAuth();
  
  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ['/api/analytics/dashboard'],
  });
  
  const [performances, setPerformances] = useState([
    {
      student: {
        id: 1,
        firstName: "Michael",
        lastName: "Brown",
        profileImage: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        gradeLevel: "11",
        section: "A"
      },
      subject: "Mathematics",
      progress: 92
    },
    {
      student: {
        id: 2,
        firstName: "Emma",
        lastName: "Rodriguez",
        profileImage: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        gradeLevel: "10",
        section: "B"
      },
      subject: "English",
      progress: 88
    },
    {
      student: {
        id: 3,
        firstName: "Daniel",
        lastName: "Kim",
        profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        gradeLevel: "12",
        section: "A"
      },
      subject: "Physics",
      progress: 65
    },
    {
      student: {
        id: 4,
        firstName: "Sofia",
        lastName: "Patel",
        profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        gradeLevel: "11",
        section: "B"
      },
      subject: "Chemistry",
      progress: 78
    },
    {
      student: {
        id: 5,
        firstName: "Alexander",
        lastName: "Lee",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60",
        gradeLevel: "10",
        section: "A"
      },
      subject: "Computer Science",
      progress: 95
    }
  ]);
  
  const transformLiveClasses = (liveClassesData: any[]) => {
    return liveClassesData.map(liveClass => {
      return {
        id: liveClass.id,
        title: liveClass.title,
        course: {
          name: liveClass.courseName || "Advanced Course",
          gradeLevel: liveClass.gradeLevel || "11",
          section: liveClass.section || "A"
        },
        teacher: {
          id: liveClass.teacherId,
          firstName: liveClass.teacherFirstName || "Robert",
          lastName: liveClass.teacherLastName || "Chen",
          profileImage: liveClass.teacherProfileImage || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=60"
        },
        startTime: liveClass.startTime,
        endTime: liveClass.endTime,
        status: liveClass.status
      };
    });
  };
  
  if (isLoading) {
    return <div className="p-8 text-center">Loading dashboard data...</div>;
  }
  
  if (error) {
    return <div className="p-8 text-center text-red-500">Error loading dashboard data</div>;
  }
  
  const liveClasses = data?.upcomingLiveClasses ? transformLiveClasses(data.upcomingLiveClasses) : [];
  
  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Institution Dashboard</h1>
          <p className="text-neutral-600">Overview and key performance indicators</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button className="px-4 py-2 bg-white border border-neutral-300 rounded-md text-neutral-700 hover:bg-neutral-50">
            <i className="fas fa-download mr-2"></i>
            <span>Export</span>
          </button>
          <button className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600">
            <i className="fas fa-plus mr-2"></i>
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard 
          title="Total Students" 
          value={data?.counts.students || 2845} 
          change={{ value: 4.5, isIncrease: true }} 
          icon="fas fa-user-graduate" 
          iconBgColor="bg-primary-50" 
          iconColor="text-primary-500"
        />
        
        <StatCard 
          title="Total Faculty" 
          value={data?.counts.teachers || 187} 
          change={{ value: 2.3, isIncrease: true }} 
          icon="fas fa-chalkboard-teacher" 
          iconBgColor="bg-secondary-50" 
          iconColor="text-secondary-500"
        />
        
        <StatCard 
          title="Avg. Attendance" 
          value={`${data?.attendance.averagePercentage || 87.5}%`} 
          change={{ value: Math.abs(data?.attendance.trend || 1.2), isIncrease: data?.attendance.trend ? data.attendance.trend > 0 : false }}
          icon="fas fa-clipboard-check" 
          iconBgColor="bg-accent-50" 
          iconColor="text-accent-500"
        />
        
        <StatCard 
          title="Avg. Performance" 
          value="76.3%" 
          change={{ value: 3.7, isIncrease: true }} 
          icon="fas fa-chart-line" 
          iconBgColor="bg-neutral-200" 
          iconColor="text-neutral-700"
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <EnrollmentChart data={data?.enrollmentTrends || { 
          currentYear: [2480, 2520, 2580, 2610, 2650, 2680, 2690, 2750, 2800, 2830, 2845, null],
          previousYear: [2350, 2390, 2410, 2450, 2480, 2510, 2530, 2560, 2590, 2610, 2630, 2650]
        }} />
        
        <PerformanceChart data={data?.performance || {
          excellent: 28,
          good: 42,
          average: 21,
          needsHelp: 9
        }} />
      </div>

      {/* Upcoming Live Classes */}
      <LiveClassesTable liveClasses={liveClasses} />

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ActivityFeed activities={data?.recentActivities || []} />
        <StudentPerformanceTable performances={performances} />
      </div>
    </>
  );
};

export default Dashboard;
