import { useState } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/hooks/useAuth';

const Header = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Mobile Menu Button */}
        <button className="md:hidden rounded-md p-2 text-neutral-700 hover:bg-neutral-100 focus:outline-none">
          <i className="fas fa-bars"></i>
        </button>

        {/* Search Bar */}
        <div className="hidden md:flex items-center flex-1 mx-4">
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <i className="fas fa-search text-neutral-400"></i>
            </span>
            <input 
              type="text" 
              className="block w-full pl-10 pr-3 py-2 rounded-md text-neutral-900 bg-neutral-50 border border-neutral-300 focus:ring-primary-500 focus:border-primary-500" 
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Right Navigation Items */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <button className="relative p-1 rounded-full text-neutral-700 hover:text-primary-500 focus:outline-none">
            <i className="fas fa-bell"></i>
            <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-accent-500 text-white text-xs flex items-center justify-center">3</span>
          </button>

          {/* Messages */}
          <button className="relative p-1 rounded-full text-neutral-700 hover:text-primary-500 focus:outline-none">
            <i className="fas fa-envelope"></i>
            <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-secondary-500 text-white text-xs flex items-center justify-center">5</span>
          </button>

          {/* Help */}
          <button className="p-1 rounded-full text-neutral-700 hover:text-primary-500 focus:outline-none">
            <i className="fas fa-question-circle"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
