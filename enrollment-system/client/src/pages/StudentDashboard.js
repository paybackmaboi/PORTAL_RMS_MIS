import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FileText, 
  CheckCircle, 
  User, 
  BookOpen, 
  ArrowRight,
  GraduationCap,
  Clock,
  AlertCircle,
  RefreshCw,
  Info,
  Building,
  Award
} from 'lucide-react';


const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [stats, setStats] = useState({
    totalEnrollments: 0,
    pendingEnrollments: 0,
    approvedEnrollments: 0,
    rejectedEnrollments: 0
  });
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchEnrollments();
    fetchStats();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const response = await fetch('/api/enrollment/student-enrollments', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEnrollments(data.enrollments || []);
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/enrollment/student-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const refreshDashboard = async () => {
    setLoading(true);
    await Promise.all([fetchEnrollments(), fetchStats()]);
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Helper function to get user's full name
  const getFullName = () => {
    const firstName = user?.firstName || user?.first_name || '';
    const lastName = user?.lastName || user?.last_name || '';
    return `${firstName} ${lastName}`.trim() || 'Student';
  };



  const getLatestEnrollment = () => {
    if (enrollments.length === 0) return null;
    return enrollments.sort((a, b) => new Date(b.enrollment_date) - new Date(a.enrollment_date))[0];
  };

  const latestEnrollment = getLatestEnrollment();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-4 shadow-lg">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Student Dashboard
                </h1>
                <p className="text-sm text-gray-600 mt-1">Welcome to Benedicto College</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={refreshDashboard}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border border-indigo-200/50 hover:border-indigo-300"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <div className="text-right">
                <span className="text-sm text-gray-600">Welcome back,</span>
                <p className="text-sm font-semibold text-gray-900">{getFullName()}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-200 border border-gray-200 hover:border-gray-300"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-xl p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex items-center mb-4">
              <div className="bg-white/20 p-3 rounded-xl mr-4 backdrop-blur-sm">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  Welcome to Benedicto College
                </h2>
                <p className="text-indigo-100 text-lg">
                  Complete your enrollment process and track your application status with our enhanced system.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center space-x-6 text-indigo-100">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm">Interactive Course Selection</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span className="text-sm">Real-time Status Tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span className="text-sm">Professional Dashboard</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl shadow-lg">
                <FileText className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Applications</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalEnrollments}</p>
                <p className="text-xs text-gray-500 mt-1">All time enrollments</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-green-400 to-green-600 rounded-xl shadow-lg">
                <CheckCircle className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Approved</p>
                <p className="text-3xl font-bold text-gray-900">{stats.approvedEnrollments}</p>
                <p className="text-xs text-gray-500 mt-1">Successfully processed</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl shadow-lg">
                <Clock className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingEnrollments}</p>
                <p className="text-xs text-gray-500 mt-1">Under review</p>
              </div>
            </div>
          </div>
        </div>

                {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Enhanced Enrollment Form */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-xl p-3 mr-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <BookOpen className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Enhanced Enrollment</h3>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                New course selection and enrollment system with interactive subject selection based on your course, year level, and semester.
              </p>
              <button
                onClick={() => navigate('/course-selection')}
                className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start Course Selection & Enrollment
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Application Status */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-xl p-3 mr-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <CheckCircle className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Application Status</h3>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Check the status of your enrollment application and view uploaded documents.
              </p>
              {latestEnrollment ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Status:</span>
                    <span className={`px-4 py-2 text-xs font-bold rounded-full ${
                      latestEnrollment.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                      latestEnrollment.status === 'accounting_approved' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      latestEnrollment.status === 'enrolled' ? 'bg-green-100 text-green-800 border border-green-200' :
                      latestEnrollment.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                      'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      {latestEnrollment.status?.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Course:</span>
                    <span className="font-semibold text-gray-900">{latestEnrollment.course?.code}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Year & Semester:</span>
                    <span className="font-semibold text-gray-900">{latestEnrollment.year_level} - {latestEnrollment.semester}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Total Units:</span>
                    <span className="font-semibold text-gray-900">{latestEnrollment.total_units || 0}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => navigate(`/enrollment-details/${latestEnrollment.id}`)}
                      className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    >
                      View Full Details
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-gray-400 text-sm font-medium">No applications yet</div>
                  <div className="text-gray-300 text-xs mt-2">Start your enrollment process above</div>
                </div>
              )}
            </div>
          </div>

          {/* My Profile */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl p-3 mr-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <User className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">My Profile</h3>
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">
                View and update your personal information and account details.
              </p>
              <button
                onClick={() => navigate('/student-profile')}
                className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                View Profile
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

                                   {/* Latest Enrollment Status */}
          {latestEnrollment && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 mb-8 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Latest Application Status</h3>
                    <p className="text-blue-100 mt-1">Track your enrollment progress and current status</p>
                  </div>
                  <button
                    onClick={fetchEnrollments}
                    className="flex items-center space-x-2 text-blue-100 hover:text-white px-4 py-2 rounded-xl hover:bg-white/20 transition-all duration-300 backdrop-blur-sm"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span className="text-sm font-medium">Refresh</span>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200/50 shadow-lg">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">
                        {latestEnrollment.course?.code} - {latestEnrollment.course?.name}
                      </h4>
                      <p className="text-gray-600 mt-2 text-lg">
                        {latestEnrollment.year_level} • {latestEnrollment.semester} • {latestEnrollment.total_units || 0} units
                      </p>
                    </div>
                    <span className={`px-6 py-3 text-sm font-bold rounded-full shadow-lg ${
                      latestEnrollment.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-300' :
                      latestEnrollment.status === 'accounting_approved' ? 'bg-blue-100 text-blue-800 border-2 border-blue-300' :
                      latestEnrollment.status === 'enrolled' ? 'bg-green-100 text-green-800 border-2 border-green-300' :
                      latestEnrollment.status === 'rejected' ? 'bg-red-100 text-red-800 border-2 border-red-300' :
                      'bg-gray-100 text-gray-800 border-2 border-gray-300'
                    }`}>
                      {latestEnrollment.status?.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white rounded-xl p-4 border border-blue-200/50 shadow-md hover:shadow-lg transition-shadow duration-300">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-bold mb-2">Application Date</div>
                      <div className="text-lg font-bold text-gray-900">
                        {new Date(latestEnrollment.enrollment_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-blue-200/50 shadow-md hover:shadow-lg transition-shadow duration-300">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-bold mb-2">Verification Status</div>
                      <div className="mt-2">
                        <span className={`px-3 py-2 text-xs font-bold rounded-full ${
                          (latestEnrollment.verification_status || 'pending') === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' :
                          (latestEnrollment.verification_status || 'pending') === 'approved' ? 'bg-green-100 text-green-800 border border-green-300' :
                          (latestEnrollment.verification_status || 'pending') === 'rejected' ? 'bg-red-100 text-red-800 border border-red-300' :
                          'bg-gray-100 text-gray-800 border border-gray-300'
                        }`}>
                          {(latestEnrollment.verification_status || 'pending').toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-blue-200/50 shadow-md hover:shadow-lg transition-shadow duration-300">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-bold mb-2">Total Units</div>
                      <div className="text-lg font-bold text-gray-900">
                        {latestEnrollment.total_units || 0} units
                      </div>
                    </div>
                  </div>
                  
                  {latestEnrollment.verification_status === 'rejected' && (
                    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-5 shadow-md">
                      <div className="flex items-start space-x-4">
                        <div className="bg-red-100 p-2 rounded-lg">
                          <AlertCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                          <h5 className="text-lg font-bold text-red-900 mb-2">Action Required</h5>
                          <p className="text-red-700 leading-relaxed">
                            Your application requires attention. Please review the feedback and resubmit with the required corrections.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {latestEnrollment.verification_status === 'pending' && (
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-5 shadow-md">
                      <div className="flex items-start space-x-4">
                        <div className="bg-yellow-100 p-2 rounded-lg">
                          <Info className="h-6 w-6 text-yellow-600" />
                        </div>
                        <div>
                          <h5 className="text-lg font-bold text-yellow-900 mb-2">Under Review</h5>
                          <p className="text-yellow-700 leading-relaxed">
                            Your application is currently under review by our academic team. We will notify you once the verification is complete.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        {/* Student Information */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-600 to-gray-700 px-6 py-6 text-white">
            <div className="flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-4 backdrop-blur-sm">
                <User className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Student Information</h3>
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200/50">
                <div className="flex items-center mb-3">
                  <div className="bg-blue-100 p-2 rounded-lg mr-3">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="text-sm text-gray-500 uppercase tracking-wide font-bold">Student ID</span>
                </div>
                <p className="text-xl font-bold text-gray-900">{user?.studentNumber || user?.student_id || 'N/A'}</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200/50">
                <div className="flex items-center mb-3">
                  <div className="bg-green-100 p-2 rounded-lg mr-3">
                    <User className="h-5 w-5 text-green-600" />
                  </div>
                  <span className="text-sm text-gray-500 uppercase tracking-wide font-bold">Full Name</span>
                </div>
                <p className="text-xl font-bold text-gray-900">{getFullName()}</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200/50">
                <div className="flex items-center mb-3">
                  <div className="bg-purple-100 p-2 rounded-lg mr-3">
                    <Building className="h-5 w-5 text-purple-600" />
                  </div>
                  <span className="text-sm text-gray-500 uppercase tracking-wide font-bold">Email</span>
                </div>
                <p className="text-xl font-bold text-gray-900">{user?.email}</p>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-5 border border-orange-200/50">
                <div className="flex items-center mb-3">
                  <div className="bg-orange-100 p-2 rounded-lg mr-3">
                    <Award className="h-5 w-5 text-orange-600" />
                  </div>
                  <span className="text-sm text-gray-500 uppercase tracking-wide font-bold">Student Type</span>
                </div>
                <p className="text-xl font-bold text-gray-900 capitalize">{user?.studentType || 'New Student'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      
    </div>
  );
};

export default StudentDashboard;
