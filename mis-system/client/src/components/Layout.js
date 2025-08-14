import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Menu,
  X,
  Home,
  BarChart3,
  FileText,
  Building2,
  Users,
  User,
  LogOut,
  Search,
  Bell,
  Settings
} from 'lucide-react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    // Admin Menu (Full Access)
    { name: 'Dashboard', href: '/dashboard', icon: Home, roles: ['admin', 'registrar', 'faculty', 'accounting'] },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'registrar'] },
    { name: 'Reports', href: '/reports', icon: FileText, roles: ['admin', 'registrar', 'faculty'] },
    { name: 'Departments', href: '/departments', icon: Building2, roles: ['admin', 'registrar'] },
    { name: 'Faculty', href: '/faculty', icon: Users, roles: ['admin', 'registrar'] },
    { name: 'Setup', href: '/setup', icon: Settings, roles: ['admin'] },
    
    // Registrar Menu (Student Management)
    { name: 'Student Records', href: '/students', icon: Users, roles: ['registrar'] },
    { name: 'Enrollment Status', href: '/enrollment-status', icon: FileText, roles: ['registrar'] },
    { name: 'Academic Records', href: '/academic-records', icon: FileText, roles: ['registrar'] },
    
    // Faculty Menu (Teaching & Research)
    { name: 'My Courses', href: '/my-courses', icon: FileText, roles: ['faculty'] },
    { name: 'Student Grades', href: '/grades', icon: FileText, roles: ['faculty'] },
    { name: 'Research Projects', href: '/research', icon: BarChart3, roles: ['faculty'] },
    
    // Accounting Menu (Financial Management)
    { name: 'Financial Reports', href: '/financial-reports', icon: FileText, roles: ['accounting'] },
    { name: 'Budget Management', href: '/budget', icon: BarChart3, roles: ['accounting'] },
    { name: 'Fee Collection', href: '/fee-collection', icon: FileText, roles: ['accounting'] },
  ];

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes(user?.role)
  );

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="h-screen flex overflow-hidden bg-secondary-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-secondary-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-xl font-bold text-secondary-900">MIS System</h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {filteredNavigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 bg-white border-r border-secondary-200">
            <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
              <div className="flex items-center flex-shrink-0 px-4">
                <h1 className="text-xl font-bold text-secondary-900">MIS System</h1>
              </div>
              <nav className="mt-5 flex-1 px-2 space-y-1">
                {filteredNavigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    >
                      <item.icon className="mr-3 h-5 w-5" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Top navigation */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-secondary-200 text-secondary-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between">
            <div className="flex-1 flex">
              <form className="w-full flex md:ml-0" action="#" method="GET">
                <label htmlFor="search-field" className="sr-only">
                  Search
                </label>
                <div className="relative w-full text-secondary-400 focus-within:text-secondary-600">
                  <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
                    <Search className="h-5 w-5" />
                  </div>
                  <input
                    id="search-field"
                    className="block w-full h-full pl-8 pr-3 py-2 border-transparent text-secondary-900 placeholder-secondary-500 focus:outline-none focus:placeholder-secondary-400 focus:ring-0 focus:border-transparent"
                    placeholder="Search..."
                    type="search"
                    name="search"
                  />
                </div>
              </form>
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              <button
                type="button"
                className="bg-white p-1 rounded-full text-secondary-400 hover:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <Bell className="h-6 w-6" />
              </button>

              {/* Profile dropdown */}
              <div className="ml-3 relative">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <User className="h-8 w-8 rounded-full bg-secondary-300 p-1 text-secondary-600" />
                    <div className="hidden lg:block">
                      <p className="text-sm font-medium text-secondary-700">
                        {user?.first_name} {user?.last_name}
                      </p>
                      <p className="text-xs text-secondary-500 capitalize">{user?.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      to="/profile"
                      className="btn btn-secondary btn-sm"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="btn btn-outline btn-sm"
                    >
                      <LogOut className="h-4 w-4 mr-1" />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;