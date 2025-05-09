import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { 
  LayoutDashboard, Users, BookOpen, BarChart, Video, Calendar,
  ClipboardCheck, GraduationCap, DollarSign, Settings, LogOut, Menu, X, BellRing
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.jsx';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils.js';

// Get user initials for the avatar
const getUserInitials = (firstName, lastName) => {
  if (!firstName || !lastName) return 'U';
  return `${firstName.charAt(0)}${lastName.charAt(0)}`;
};

// Sidebar navigation items based on user role
const getNavItems = (role) => {
  const baseItems = [
    { title: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/dashboard' },
  ];

  const adminItems = [
    { title: 'Students', icon: <Users size={20} />, href: '/students' },
    { title: 'Faculty', icon: <Users size={20} />, href: '/faculty' },
    { title: 'Courses', icon: <BookOpen size={20} />, href: '/courses' },
    { title: 'Analytics', icon: <BarChart size={20} />, href: '/analytics' },
    { title: 'Live Classes', icon: <Video size={20} />, href: '/live-classes' },
    { title: 'Timetable', icon: <Calendar size={20} />, href: '/timetable' },
    { title: 'Attendance', icon: <ClipboardCheck size={20} />, href: '/attendance' },
    { title: 'Examination', icon: <GraduationCap size={20} />, href: '/examination' },
    { title: 'Finance', icon: <DollarSign size={20} />, href: '/finance' },
    { title: 'Settings', icon: <Settings size={20} />, href: '/settings' },
  ];

  const teacherItems = [
    { title: 'Students', icon: <Users size={20} />, href: '/students' },
    { title: 'Courses', icon: <BookOpen size={20} />, href: '/courses' },
    { title: 'Live Classes', icon: <Video size={20} />, href: '/live-classes' },
    { title: 'Timetable', icon: <Calendar size={20} />, href: '/timetable' },
    { title: 'Attendance', icon: <ClipboardCheck size={20} />, href: '/attendance' },
    { title: 'Examination', icon: <GraduationCap size={20} />, href: '/examination' },
    { title: 'Settings', icon: <Settings size={20} />, href: '/settings' },
  ];

  const studentItems = [
    { title: 'Courses', icon: <BookOpen size={20} />, href: '/courses' },
    { title: 'Live Classes', icon: <Video size={20} />, href: '/live-classes' },
    { title: 'Timetable', icon: <Calendar size={20} />, href: '/timetable' },
    { title: 'Attendance', icon: <ClipboardCheck size={20} />, href: '/attendance' },
    { title: 'Examination', icon: <GraduationCap size={20} />, href: '/examination' },
    { title: 'Settings', icon: <Settings size={20} />, href: '/settings' },
  ];

  if (role === 'admin' || role === 'school-admin') {
    return [...baseItems, ...adminItems];
  } else if (role === 'teacher') {
    return [...baseItems, ...teacherItems];
  } else if (role === 'student') {
    return [...baseItems, ...studentItems];
  } else if (role === 'parent') {
    return [...baseItems, ...studentItems];
  }

  // Default fallback
  return baseItems;
};

function MainLayout({ children }) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  // Close mobile menu on location change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // Generate navigation based on user role
  const navItems = getNavItems(user?.role);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out',
      });
    } catch (error) {
      toast({
        title: 'Logout Failed',
        description: error.message || 'An error occurred during logout',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 h-16 fixed w-full z-50 flex items-center justify-between px-4 lg:px-6">
        {/* Left side - Logo and mobile menu button */}
        <div className="flex items-center">
          <button 
            className="lg:hidden mr-4 text-gray-500 hover:text-gray-700 focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center">
            <Link href="/dashboard">
              <span className="text-xl font-bold text-primary">EduManage</span>
            </Link>
          </div>
        </div>

        {/* Right side - Notifications and User menu */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <BellRing size={20} />
                <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <div className="flex flex-col">
                  <span className="font-medium">New course added</span>
                  <span className="text-xs text-muted-foreground">5 minutes ago</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="flex flex-col">
                  <span className="font-medium">Upcoming live class</span>
                  <span className="text-xs text-muted-foreground">Tomorrow at 10:00 AM</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar>
                  <AvatarImage src={user?.profileImage} alt={user?.username} />
                  <AvatarFallback className="bg-primary text-white">
                    {getUserInitials(user?.firstName, user?.lastName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <span className="font-medium">{user?.firstName} {user?.lastName}</span>
                  <span className="text-xs text-muted-foreground">{user?.role}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.location.href = '/settings'}>
                <Settings size={16} className="mr-2" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
                <LogOut size={16} className="mr-2" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Sidebar and Main Content */}
      <div className="flex flex-1 pt-16">
        {/* Sidebar - Desktop (fixed) and Mobile (absolute when open) */}
        <aside className={cn(
          "bg-white border-r border-gray-200 w-64 fixed h-full transition-transform duration-300 ease-in-out transform z-40",
          "lg:translate-x-0 lg:static",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="flex flex-col h-full pt-6">
            <div className="px-6 mb-4">
              <div className="bg-blue-50 text-blue-700 rounded-lg p-4">
                <div className="font-medium">{user?.firstName} {user?.lastName}</div>
                <div className="text-sm capitalize">{user?.role}</div>
              </div>
            </div>
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <div key={item.href}>
                  <Link href={item.href}>
                    <div className={cn(
                      "flex items-center px-3 py-2 text-sm rounded-md hover:bg-gray-100 cursor-pointer",
                      location === item.href ? "bg-gray-100 text-primary font-medium" : "text-gray-700"
                    )}>
                      <span className="mr-3">{item.icon}</span>
                      {item.title}
                    </div>
                  </Link>
                </div>
              ))}
            </nav>
            <div className="p-4 mt-auto">
              <Button 
                onClick={handleLogout} 
                variant="outline" 
                className="w-full flex items-center justify-center"
                disabled={logoutMutation.isPending}
              >
                <LogOut size={16} className="mr-2" />
                {logoutMutation.isPending ? "Logging out..." : "Logout"}
              </Button>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile menu */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;