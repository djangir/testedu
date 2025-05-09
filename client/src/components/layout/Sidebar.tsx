import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { path: '/', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { path: '/students', label: 'Students', icon: 'fas fa-user-graduate' },
    { path: '/faculty', label: 'Faculty', icon: 'fas fa-chalkboard-teacher' },
    { path: '/courses', label: 'Courses', icon: 'fas fa-book' },
    { path: '/analytics', label: 'Analytics', icon: 'fas fa-chart-line' },
    { path: '/live-classes', label: 'Live Classes', icon: 'fas fa-video' },
    { path: '/timetable', label: 'Timetable', icon: 'fas fa-calendar-alt' },
    { path: '/attendance', label: 'Attendance', icon: 'fas fa-clipboard-list' },
    { path: '/examination', label: 'Examination', icon: 'fas fa-file-alt' },
    { path: '/finance', label: 'Finance', icon: 'fas fa-money-bill-wave' },
    // New navigation items for schools and competitions
    { path: '/schools', label: 'Schools', icon: 'fas fa-school' },
    { path: '/school-associations', label: 'School Associations', icon: 'fas fa-handshake' },
    { path: '/competitions', label: 'Competitions', icon: 'fas fa-trophy' },
    { path: '/settings', label: 'Settings', icon: 'fas fa-cog' },
  ];

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    await logout();
  };

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-white shadow-md z-10">
      {/* Logo Area */}
      <div className="p-4 flex items-center justify-center border-b border-neutral-200">
        <Link href="/">
          <a className="text-primary-500 font-roboto font-bold text-2xl">EduManage</a>
        </Link>
      </div>

      {/* User Profile */}
      {user && (
        <div className="p-4 flex items-center border-b border-neutral-200">
          <img 
            src={user.profileImage || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&h=256&q=80"} 
            alt="Profile" 
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="ml-3">
            <p className="text-neutral-900 font-medium text-sm font-roboto">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-neutral-600 text-xs capitalize">
              {user.role}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="px-2 space-y-1">
          {navigationItems.map((item) => (
            <li key={item.path}>
              <Link href={item.path}>
                <a 
                  className={`sidebar-link ${location === item.path ? 'active' : ''} group`}
                >
                  <i className={`${item.icon} w-5 h-5 mr-3`}></i>
                  <span className="font-medium">{item.label}</span>
                </a>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-neutral-200">
        <button 
          onClick={handleLogout}
          className="flex items-center justify-center w-full px-4 py-2 text-neutral-700 bg-neutral-100 rounded-md hover:bg-neutral-200"
        >
          <i className="fas fa-sign-out-alt mr-2"></i>
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
