import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Users,
  GraduationCap,
  Building2,
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard/overview');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="stat-card">
              <div className="loading h-8 w-24 mb-2"></div>
              <div className="loading h-4 w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Welcome back, {user?.first_name}! Here's what's happening in your system.
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Students</dt>
                <dd className="flex items-baseline">
                  <div className="stat-value">{dashboardData?.overview?.totalStudents || 0}</div>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-success-600">
                    <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                    <span className="sr-only">Increased by</span>
                    12%
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <GraduationCap className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Faculty</dt>
                <dd className="flex items-baseline">
                  <div className="stat-value">{dashboardData?.overview?.totalFaculty || 0}</div>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-success-600">
                    <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                    <span className="sr-only">Increased by</span>
                    8%
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Building2 className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Departments</dt>
                <dd className="flex items-baseline">
                  <div className="stat-value">{dashboardData?.overview?.totalDepartments || 0}</div>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-secondary-500">
                    No change
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Reports Generated</dt>
                <dd className="flex items-baseline">
                  <div className="stat-value">{dashboardData?.overview?.totalReports || 0}</div>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-success-600">
                    <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                    <span className="sr-only">Increased by</span>
                    15%
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment Trends */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Enrollment Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dashboardData?.enrollmentTrends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="#3b82f6" 
                fill="#3b82f6" 
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Department Statistics */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Department Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData?.departmentStats || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="student_count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial Overview & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Overview */}
        {user?.role === 'admin' && (
          <div className="chart-container">
            <h3 className="text-lg font-semibold text-secondary-900 mb-4">Financial Overview</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-secondary-600">Total Budget</span>
                <span className="font-semibold">
                  ${dashboardData?.financialOverview?.totalBudget?.toLocaleString() || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary-600">Spent Budget</span>
                <span className="font-semibold text-warning-600">
                  ${dashboardData?.financialOverview?.spentBudget?.toLocaleString() || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-secondary-600">Remaining Budget</span>
                <span className="font-semibold text-success-600">
                  ${dashboardData?.financialOverview?.remainingBudget?.toLocaleString() || 0}
                </span>
              </div>
              <div className="w-full bg-secondary-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full" 
                  style={{ 
                    width: `${((dashboardData?.financialOverview?.spentBudget || 0) / (dashboardData?.financialOverview?.totalBudget || 1)) * 100}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activities */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Recent Reports</h3>
          <div className="space-y-3">
            {dashboardData?.recentActivities?.reports?.slice(0, 5).map((report, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-secondary-50 rounded-lg">
                <div className="flex-shrink-0">
                  <FileText className="h-5 w-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 truncate">
                    {report.title}
                  </p>
                  <p className="text-sm text-secondary-500">
                    by {report.generator?.first_name} {report.generator?.last_name}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span className={`badge ${
                    report.status === 'completed' ? 'badge-success' :
                    report.status === 'pending' ? 'badge-warning' :
                    'badge-secondary'
                  }`}>
                    {report.status}
                  </span>
                </div>
              </div>
            )) || (
              <p className="text-secondary-500 text-center py-4">No recent reports</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;