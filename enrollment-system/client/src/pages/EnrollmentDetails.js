import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft,
  GraduationCap,
  Calendar,
  BookOpen,
  Clock,
  CheckCircle,
  AlertCircle,
  Info,
  FileText,
  User,
  Building,
  Award,
  RefreshCw
} from 'lucide-react';

const EnrollmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEnrollmentDetails();
  }, [id]);

  const fetchEnrollmentDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/enrollment/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEnrollment(data.enrollment);
      } else {
        setError('Failed to fetch enrollment details');
      }
    } catch (error) {
      console.error('Error fetching enrollment details:', error);
      setError('Failed to fetch enrollment details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200' },
      accounting_approved: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
      enrolled: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
      completed: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-4 py-2 text-sm font-semibold rounded-full border ${config.bg} ${config.text} ${config.border}`}>
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getVerificationStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      approved: { bg: 'bg-green-100', text: 'text-green-800' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {status?.toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading enrollment details...</p>
        </div>
      </div>
    );
  }

  if (error || !enrollment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Details</h2>
          <p className="text-gray-600 mb-4">{error || 'Enrollment not found'}</p>
          <button
            onClick={() => navigate('/student-dashboard')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/student-dashboard')}
                className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <GraduationCap className="h-8 w-8 text-indigo-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Enrollment Details</h1>
                <p className="text-sm text-gray-600">View your complete enrollment information</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchEnrollmentDetails}
                className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enrollment Overview Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  {enrollment.course?.code} - {enrollment.course?.name}
                </h2>
                <p className="text-indigo-100 text-lg">
                  {enrollment.year_level} • {enrollment.semester} • {enrollment.total_units || 0} units
                </p>
              </div>
              <div className="text-right">
                {getStatusBadge(enrollment.status)}
                <p className="text-indigo-100 text-sm mt-2">
                  Application Date: {new Date(enrollment.enrollment_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Academic Year</h3>
                <p className="text-gray-600">{enrollment.academic_year}</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <BookOpen className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Total Units</h3>
                <p className="text-gray-600">{enrollment.total_units || 0} units</p>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-100 rounded-full p-3 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <Award className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Verification Status</h3>
                <div className="mt-1">
                  {getVerificationStatusBadge(enrollment.verification_status || 'pending')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Enrolled Subjects</h3>
                <p className="text-gray-600 mt-1">
                  {enrollment.selected_subjects?.length || 0} subjects selected • {enrollment.total_units || 0} total units
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm text-gray-500">Available: {enrollment.all_subjects?.length || 0} subjects</span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {enrollment.selected_subjects && enrollment.selected_subjects.length > 0 ? (
              <div className="space-y-4">
                {enrollment.selected_subjects.map((subject, index) => (
                  <div key={subject.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2 py-1 rounded-full">
                            {subject.code}
                          </span>
                          <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">
                            {subject.units} units
                          </span>
                          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">
                            {subject.subject_type}
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{subject.name}</h4>
                        {subject.description && (
                          <p className="text-gray-600 text-sm mb-2">{subject.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                          {subject.prerequisites && (
                            <span className="bg-yellow-50 text-yellow-700 px-2 py-1 rounded">
                              Prereq: {subject.prerequisites}
                            </span>
                          )}
                          {subject.co_requisites && (
                            <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded">
                              Coreq: {subject.co_requisites}
                            </span>
                          )}
                          {subject.hours_per_week && (
                            <span className="bg-gray-50 text-gray-700 px-2 py-1 rounded">
                              {subject.hours_per_week} hrs/week
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No Subjects Selected</h4>
                <p className="text-gray-600">No subjects have been selected for this enrollment period.</p>
              </div>
            )}
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-6 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">Enrollment Progress</h3>
            <p className="text-gray-600 mt-1">Track your application through the enrollment process</p>
          </div>
          
          <div className="p-6">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">Application Submitted</h4>
                  <p className="text-gray-600 text-sm">
                    Your enrollment application has been submitted successfully on{' '}
                    {new Date(enrollment.enrollment_date).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {enrollment.selected_subjects?.length || 0} subjects selected • {enrollment.total_units || 0} total units
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    enrollment.status === 'accounting_approved' || enrollment.status === 'enrolled' 
                      ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {enrollment.status === 'accounting_approved' || enrollment.status === 'enrolled' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Clock className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">Accounting Review</h4>
                  <p className="text-gray-600 text-sm">
                    {enrollment.status === 'accounting_approved' || enrollment.status === 'enrolled'
                      ? 'Your application has been approved by the accounting department'
                      : 'Your application is currently under review by the accounting department'
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    enrollment.status === 'enrolled' ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {enrollment.status === 'enrolled' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Clock className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">Registrar Verification & Enrollment</h4>
                  <p className="text-gray-600 text-sm">
                    {enrollment.status === 'enrolled'
                      ? 'Congratulations! You are now officially enrolled'
                      : 'Pending final verification and enrollment by the registrar'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notes Section */}
        {enrollment.notes && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
            <div className="px-6 py-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Additional Notes</h3>
            </div>
            <div className="p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-blue-900">{enrollment.notes}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => navigate('/student-dashboard')}
            className="px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/course-selection')}
            className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Start New Enrollment
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentDetails;
