import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEnrollments: 0,
    activeEnrollments: 0,
    totalRevenue: 0,
    totalCourses: 0,
    totalCredits: 0,
    totalPaid: 0
  });
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (user?.role === 'admin' || user?.role === 'registrar') {
          // Fetch admin/registrar dashboard data
          const [enrollmentStats, courseStats] = await Promise.all([
            axios.get('/api/enrollment/statistics'),
            axios.get('/api/courses/statistics/overview')
          ]);

          setStats({
            totalEnrollments: enrollmentStats.data.totalEnrollments,
            activeEnrollments: enrollmentStats.data.activeEnrollments,
            totalRevenue: enrollmentStats.data.totalRevenue,
            totalCourses: courseStats.data.totalCourses
          });
        } else if (user?.role === 'student') {
          // Fetch student dashboard data
          const [enrollments, studentStats] = await Promise.all([
            axios.get('/api/enrollment/my-enrollments'),
            axios.get(`/api/students/${user.id}/statistics`)
          ]);

          setRecentEnrollments(enrollments.data.enrollments.slice(0, 5));
          setStats({
            totalEnrollments: studentStats.data.totalEnrollments,
            activeEnrollments: studentStats.data.activeEnrollments,
            totalCredits: studentStats.data.totalCredits,
            totalPaid: studentStats.data.totalPaid
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const StatCard = ({ title, value, icon: Icon, change, changeType }) => (
    <div className="card">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary-600" />
          </div>
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {change && (
            <div className="flex items-center mt-1">
              {changeType === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-sm ml-1 ${
                changeType === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {change}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const RecentEnrollmentCard = ({ enrollment }) => (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 last:border-b-0">
      <div className="flex items-center">
        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-primary-600" />
        </div>
        <div className="ml-3">
          <p className="text-sm font-medium text-gray-900">
            {enrollment.course.title}
          </p>
          <p className="text-sm text-gray-500">
            {enrollment.course.course_code} • {enrollment.course.credits} credits
          </p>
        </div>
      </div>
      <div className="flex items-center">
        <span className={`badge ${
          enrollment.status === 'enrolled' ? 'badge-success' :
          enrollment.status === 'completed' ? 'badge-info' :
          'badge-warning'
        }`}>
          {enrollment.status}
        </span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.first_name}!
        </h1>
        <p className="text-gray-600">
          Here's what's happening with your {user?.role === 'student' ? 'enrollments' : 'academic system'} today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user?.role === 'admin' || user?.role === 'registrar' ? (
          <>
            <StatCard
              title="Total Enrollments"
              value={stats.totalEnrollments}
              icon={GraduationCap}
              change="+12%"
              changeType="up"
            />
            <StatCard
              title="Active Enrollments"
              value={stats.activeEnrollments}
              icon={Users}
              change="+8%"
              changeType="up"
            />
            <StatCard
              title="Total Revenue"
              value={`$${(stats.totalRevenue || 0).toLocaleString()}`}
              icon={DollarSign}
              change="+15%"
              changeType="up"
            />
            <StatCard
              title="Total Courses"
              value={stats.totalCourses}
              icon={BookOpen}
              change="+3"
              changeType="up"
            />
          </>
        ) : (
          <>
            <StatCard
              title="Total Enrollments"
              value={stats.totalEnrollments}
              icon={GraduationCap}
            />
            <StatCard
              title="Active Enrollments"
              value={stats.activeEnrollments}
              icon={Users}
            />
            <StatCard
              title="Total Credits"
              value={stats.totalCredits}
              icon={BookOpen}
            />
            <StatCard
              title="Total Paid"
              value={`$${(stats.totalPaid || 0).toLocaleString()}`}
              icon={DollarSign}
            />
          </>
        )}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Enrollments */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Enrollments</h3>
            <p className="card-subtitle">
              {user?.role === 'student' ? 'Your recent course enrollments' : 'Latest student enrollments'}
            </p>
          </div>
          <div className="space-y-2">
            {recentEnrollments.length > 0 ? (
              recentEnrollments.map((enrollment) => (
                <RecentEnrollmentCard key={enrollment.id} enrollment={enrollment} />
              ))
            ) : (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No enrollments</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {user?.role === 'student' 
                    ? 'Get started by enrolling in a course.'
                    : 'No recent enrollments found.'
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
            <p className="card-subtitle">Common tasks and shortcuts</p>
          </div>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center">
                <BookOpen className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Browse Courses</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center">
                <GraduationCap className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">View Enrollments</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Academic Calendar</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center">
                <Clock className="w-5 h-5 text-primary-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Class Schedule</span>
              </div>
              <span className="text-sm text-gray-500">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Status</h3>
          <p className="card-subtitle">Current system information</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <span className="text-sm font-medium text-green-800">Database</span>
            <span className="badge badge-success">Online</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <span className="text-sm font-medium text-green-800">API Services</span>
            <span className="badge badge-success">Online</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <span className="text-sm font-medium text-green-800">Authentication</span>
            <span className="badge badge-success">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 