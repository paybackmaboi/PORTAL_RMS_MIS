import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  Users,
  GraduationCap,
  DollarSign,
  BarChart3,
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
  ResponsiveContainer,
  Legend
} from 'recharts';
import axios from 'axios';

const Analytics = () => {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [activeTab, setActiveTab] = useState('enrollment');

  useEffect(() => {
    fetchAnalyticsData();
  }, [selectedPeriod, activeTab]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const endpoints = {
        enrollment: `/api/analytics/enrollment?period=${selectedPeriod}`,
        faculty: `/api/analytics/faculty?period=${selectedPeriod}`,
        departments: '/api/analytics/departments',
        financial: `/api/analytics/financial?period=${selectedPeriod}`,
        academic: '/api/analytics/academic'
      };

      const response = await axios.get(endpoints[activeTab]);
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const tabs = [
    { id: 'enrollment', name: 'Enrollment', icon: Users, roles: ['admin', 'registrar'] },
    { id: 'faculty', name: 'Faculty', icon: GraduationCap, roles: ['admin', 'registrar'] },
    { id: 'departments', name: 'Departments', icon: BarChart3, roles: ['admin', 'registrar'] },
    { id: 'financial', name: 'Financial', icon: DollarSign, roles: ['admin'] },
    { id: 'academic', name: 'Academic', icon: Calendar, roles: ['admin', 'registrar', 'faculty'] }
  ];

  const filteredTabs = tabs.filter(tab => tab.roles.includes(user?.role));

  const renderEnrollmentAnalytics = () => (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Students</dt>
                <dd className="flex items-baseline">
                  <div className="stat-value">{analyticsData?.overview?.totalStudents || 0}</div>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-success-600">
                    <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                    {analyticsData?.overview?.growthRate || 0}%
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">New Students</dt>
                <dd className="stat-value">{analyticsData?.overview?.newStudents || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Growth Rate</dt>
                <dd className="stat-value">{analyticsData?.overview?.growthRate || 0}%</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Enrollment Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData?.enrollmentTrends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Students"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Course Enrollment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData?.courseEnrollment || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="course" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="enrolled" fill="#3b82f6" name="Enrolled" />
              <Bar dataKey="capacity" fill="#e5e7eb" name="Capacity" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderFacultyAnalytics = () => (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <GraduationCap className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Faculty</dt>
                <dd className="stat-value">{analyticsData?.overview?.totalFaculty || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Active Faculty</dt>
                <dd className="stat-value">{analyticsData?.overview?.activeFaculty || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">New Hires</dt>
                <dd className="stat-value">{analyticsData?.overview?.newFaculty || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Avg. Salary</dt>
                <dd className="stat-value">
                  ${(analyticsData?.overview?.averageSalary || 0).toLocaleString()}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Faculty by Position</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData?.facultyByPosition || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                label={({ position, count }) => `${position}: ${count}`}
              >
                {(analyticsData?.facultyByPosition || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Faculty by Department</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData?.facultyByDepartment || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department.name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderAcademicAnalytics = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Average GPA</dt>
                <dd className="stat-value">{analyticsData?.summary?.averageGPA || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Pass Rate</dt>
                <dd className="stat-value">{analyticsData?.summary?.overallPassRate || 0}%</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Students</dt>
                <dd className="stat-value">{analyticsData?.summary?.totalStudents || 0}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="stat-label">Total Courses</dt>
                <dd className="stat-value">{analyticsData?.summary?.totalCourses || 0}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData?.gradeDistribution || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="grade" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Retention Rates</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData?.retentionRates || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="rate" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Retention Rate %"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="loading h-8 w-48"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Analytics
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Comprehensive analytics and insights for academic management
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <select
            className="form-select"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last Quarter</option>
            <option value="year">Last Year</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-secondary-200">
        <nav className="flex space-x-8">
          {filteredTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
              }`}
            >
              <tab.icon className="h-4 w-4 inline mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'enrollment' && renderEnrollmentAnalytics()}
        {activeTab === 'faculty' && renderFacultyAnalytics()}
        {activeTab === 'academic' && renderAcademicAnalytics()}
        {activeTab === 'departments' && (
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-12 w-12 text-secondary-400" />
            <h3 className="mt-2 text-sm font-medium text-secondary-900">Department Analytics</h3>
            <p className="mt-1 text-sm text-secondary-500">Coming soon...</p>
          </div>
        )}
        {activeTab === 'financial' && (
          <div className="text-center py-12">
            <DollarSign className="mx-auto h-12 w-12 text-secondary-400" />
            <h3 className="mt-2 text-sm font-medium text-secondary-900">Financial Analytics</h3>
            <p className="mt-1 text-sm text-secondary-500">Coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;