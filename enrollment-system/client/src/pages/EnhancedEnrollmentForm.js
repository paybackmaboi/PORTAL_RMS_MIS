import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  BookOpen, 
  User, 
  Calendar,
  CheckCircle,
  AlertCircle,
  Loader2,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

const EnhancedEnrollmentForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // Get user from auth context
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedYearLevel, setSelectedYearLevel] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [blockSubjects, setBlockSubjects] = useState(null);
  const [personalData, setPersonalData] = useState({
    full_name: '',
    gender: '',
    birth_date: '',
    birth_place: '',
    nationality: '',
    religion: '',
    civil_status: '',
    address: '',
    contact_number: '',
    emergency_contact: ''
  });
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
    if (user) {
      fetchPermanentData();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
    }
  };

  const fetchBlockSubjects = async () => {
    if (!selectedCourse || !selectedYearLevel || !selectedSemester) return;

    try {
      setLoading(true);
      // Remove "Year" and "Semester" from the values
      const yearLevel = selectedYearLevel.replace(' Year', '');
      const semester = selectedSemester.replace(' Semester', '');

      console.log('Fetching block subjects with:', {
        course_id: selectedCourse.id,
        year_level: yearLevel,
        semester: semester
      });

      const response = await fetch(
        `/api/enrollment/block-subjects?course_id=${selectedCourse.id}&year_level=${yearLevel}&semester=${semester}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch block subjects');
      }

      const data = await response.json();
      console.log('Block subjects response:', data);
      setBlockSubjects(data.blockSubject);
    } catch (error) {
      console.error('Error fetching block subjects:', error);
      toast.error('Failed to load block subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCourse && selectedYearLevel && selectedSemester) {
      fetchBlockSubjects();
    }
  }, [selectedCourse, selectedYearLevel, selectedSemester]);

  const fetchPermanentData = async () => {
    try {
      setDataLoading(true);
      const response = await fetch(`/api/students/${user.id}/permanent-data`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.permanentData) setPersonalData(data.permanentData);
      }
    } catch (error) {
      // ignore if not found
    } finally {
      setDataLoading(false);
    }
  };

  const savePermanentData = async () => {
    try {
      setDataLoading(true);
      const response = await fetch(`/api/students/${user.id}/permanent-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(personalData)
      });
      if (!response.ok) throw new Error('Failed to save permanent data');
    } finally {
      setDataLoading(false);
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setSelectedYearLevel('');
    setSelectedSemester('');
    setBlockSubjects(null);
  };

  const handleYearLevelSelect = (yearLevel) => {
    setSelectedYearLevel(`${yearLevel} Year`);
    setSelectedSemester('');
    setBlockSubjects(null);
  };

  const handleSemesterSelect = (semester) => {
    setSelectedSemester(`${semester} Semester`);
  };

  const handlePersonalDataChange = (field, value) => {
    setPersonalData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!selectedCourse || !selectedYearLevel || !selectedSemester) {
      toast.error('Please complete all selections');
      return;
    }
    try {
      setLoading(true);
      await savePermanentData();
      const response = await fetch('/api/enrollment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          course_id: selectedCourse.id,
          year_level: selectedYearLevel.replace(' Year', ''),
          semester: selectedSemester.replace(' Semester', ''),
          academic_year: '2024-2025'
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit enrollment');
      }
      const result = await response.json();
      toast.success('Enrollment submitted successfully!');
      navigate('/student-dashboard');
    } catch (error) {
      console.error('Enrollment submission error:', error);
      toast.error(error.message || 'Failed to submit enrollment');
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (stepNumber) => {
    if (stepNumber < step) return 'completed';
    if (stepNumber === step) return 'current';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/student-dashboard')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Enhanced Enrollment Form</h1>
                <p className="text-sm text-gray-600">Complete your enrollment with automatic subject assignment</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { number: 1, title: 'Course Selection', icon: BookOpen },
              { number: 2, title: 'Year & Semester', icon: Calendar },
              { number: 3, title: 'Personal Information', icon: User },
              { number: 4, title: 'Review & Submit', icon: CheckCircle }
            ].map((stepItem) => (
              <div key={stepItem.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  getStepStatus(stepItem.number) === 'completed' 
                    ? 'bg-green-500 border-green-500 text-white'
                    : getStepStatus(stepItem.number) === 'current'
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'bg-white border-gray-300 text-gray-500'
                }`}>
                  {getStepStatus(stepItem.number) === 'completed' ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <stepItem.icon className="h-5 w-5" />
                  )}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  getStepStatus(stepItem.number) === 'current' ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {stepItem.title}
                </span>
                {stepItem.number < 4 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    getStepStatus(stepItem.number) === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Your Course</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedCourse?.id === course.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleCourseSelect(course)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{course.code}</h3>
                        <p className="text-sm text-gray-600">{course.name}</p>
                        <p className="text-xs text-gray-500 mt-1">{course.department}</p>
                      </div>
                      {selectedCourse?.id === course.id && (
                        <CheckCircle className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {selectedCourse && (
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Year Level and Semester</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Year Level</h3>
                  <div className="space-y-2">
                    {['1st', '2nd', '3rd', '4th'].map((yearLevel) => (
                      <div
                        key={yearLevel}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedYearLevel === `${yearLevel} Year`
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleYearLevelSelect(yearLevel)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{yearLevel} Year</span>
                          {selectedYearLevel === `${yearLevel} Year` && (
                            <CheckCircle className="h-4 w-4 text-blue-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Semester</h3>
                  <div className="space-y-2">
                    {['1st', '2nd', 'Summer'].map((semester) => (
                      <div
                        key={semester}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedSemester === `${semester} Semester`
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleSemesterSelect(semester)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{semester} Semester</span>
                          {selectedSemester === `${semester} Semester` && (
                            <CheckCircle className="h-4 w-4 text-blue-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {selectedYearLevel && selectedSemester && (
                <div className="mt-6">
                  {loading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-500 mr-2" />
                      <span>Loading block subjects...</span>
                    </div>
                  ) : blockSubjects ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span className="text-green-800">
                          Found {blockSubjects.items?.length || 0} subjects for {selectedCourse?.name} - {selectedYearLevel}, {selectedSemester}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                        <span className="text-yellow-800">
                          No block subjects found for the selected criteria
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                {selectedYearLevel && selectedSemester && blockSubjects && (
                  <button
                    onClick={() => setStep(3)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={personalData.full_name}
                    onChange={(e) => handlePersonalDataChange('full_name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender
                  </label>
                  <select
                    value={personalData.gender}
                    onChange={(e) => handlePersonalDataChange('gender', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Birth Date
                  </label>
                  <input
                    type="date"
                    value={personalData.birth_date}
                    onChange={(e) => handlePersonalDataChange('birth_date', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Birth Place
                  </label>
                  <input
                    type="text"
                    value={personalData.birth_place}
                    onChange={(e) => handlePersonalDataChange('birth_place', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your birth place"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nationality
                  </label>
                  <input
                    type="text"
                    value={personalData.nationality}
                    onChange={(e) => handlePersonalDataChange('nationality', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your nationality"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Religion
                  </label>
                  <input
                    type="text"
                    value={personalData.religion}
                    onChange={(e) => handlePersonalDataChange('religion', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your religion"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Civil Status
                  </label>
                  <select
                    value={personalData.civil_status}
                    onChange={(e) => handlePersonalDataChange('civil_status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select civil status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="widowed">Widowed</option>
                    <option value="divorced">Divorced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    value={personalData.contact_number}
                    onChange={(e) => handlePersonalDataChange('contact_number', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your contact number"
                  />
                </div>
              </div>
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  value={personalData.address}
                  onChange={(e) => handlePersonalDataChange('address', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your complete address"
                />
              </div>
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Contact
                </label>
                <input
                  type="text"
                  value={personalData.emergency_contact}
                  onChange={(e) => handlePersonalDataChange('emergency_contact', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter emergency contact information"
                />
              </div>
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Review and Submit</h2>
              
              {/* Course Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Course Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Course:</span>
                    <p className="font-medium">{selectedCourse?.name}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Year Level:</span>
                    <p className="font-medium">{selectedYearLevel}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Semester:</span>
                    <p className="font-medium">{selectedSemester}</p>
                  </div>
                </div>
              </div>

              {/* Assigned Subjects */}
              {blockSubjects && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Assigned Subjects</h3>
                  <div className="space-y-2">
                    {blockSubjects.items?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                        <div>
                          <p className="font-medium">{item.subject.code} - {item.subject.name}</p>
                          <p className="text-sm text-gray-500">{item.subject.subject_type} • {item.subject.units} units</p>
                        </div>
                        <span className="text-sm text-gray-500">{item.subject.units} units</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total Units:</span>
                      <span className="font-semibold text-blue-600">
                        {blockSubjects.items?.reduce((sum, item) => sum + parseFloat(item.subject.units), 0) || 0}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Personal Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Full Name:</span>
                    <p className="font-medium">{personalData.full_name || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Gender:</span>
                    <p className="font-medium">{personalData.gender || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Birth Date:</span>
                    <p className="font-medium">{personalData.birth_date || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Contact Number:</span>
                    <p className="font-medium">{personalData.contact_number || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Submitting...
                    </div>
                  ) : (
                    'Submit Enrollment'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedEnrollmentForm;