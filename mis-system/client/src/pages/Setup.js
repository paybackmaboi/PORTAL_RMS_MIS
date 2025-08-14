import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { 
  Calendar, 
  GraduationCap, 
  Users, 
  CheckCircle, 
  AlertCircle,
  Plus,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';
import axios from '../api/axios';

const Setup = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [setupStatus, setSetupStatus] = useState({});
  const [academicYears, setAcademicYears] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [userSubmitLoading, setUserSubmitLoading] = useState(false);
  const [userSubmitMessage, setUserSubmitMessage] = useState('');

  const academicYearForm = useForm();
  const programForm = useForm();
  const userForm = useForm();

  useEffect(() => {
    fetchSetupData();
  }, []);

  const fetchSetupData = async () => {
    try {
      setLoading(true);
      const [statusRes, academicRes, programsRes, usersRes] = await Promise.all([
        axios.get('/api/setup/status'),
        axios.get('/api/setup/academic-year'),
        axios.get('/api/setup/programs'),
        axios.get('/api/setup/users')
      ]);

      setSetupStatus(statusRes.data);
      setAcademicYears(academicRes.data.academicYears || []);
      setPrograms(programsRes.data.programs || []);
      setStaffUsers(usersRes.data.users || []);
    } catch (error) {
      console.error('Error fetching setup data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitAcademicYear = async (data) => {
    try {
      await axios.post('/api/setup/academic-year', data);
      academicYearForm.reset();
      fetchSetupData();
    } catch (error) {
      console.error('Error creating academic year:', error);
    }
  };

  const onSubmitProgram = async (data) => {
    try {
      await axios.post('/api/setup/programs', data);
      programForm.reset();
      fetchSetupData();
    } catch (error) {
      console.error('Error creating program:', error);
    }
  };

  const onSubmitUser = async (data) => {
    try {
      setUserSubmitLoading(true);
      setUserSubmitMessage('');
      console.log('Submitting user data:', data);
      
      const response = await axios.post('/api/setup/users', data);
      console.log('User creation response:', response.data);
      
      setUserSubmitMessage('User created successfully!');
      userForm.reset();
      fetchSetupData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setUserSubmitMessage(''), 3000);
    } catch (error) {
      console.error('Error creating user:', error);
      let errorMessage = 'Failed to create user';
      
      if (error.response) {
        console.error('Error response:', error.response.data);
        if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.errors) {
          errorMessage = error.response.data.errors[0]?.msg || errorMessage;
        }
      }
      
      setUserSubmitMessage(errorMessage);
    } finally {
      setUserSubmitLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Setup Overview', icon: CheckCircle },
    { id: 'academic-year', name: 'Academic Year', icon: Calendar },
    { id: 'programs', name: 'Program Management', icon: GraduationCap },
    { id: 'users', name: 'User Management', icon: Users }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Administrator Setup
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Configure the academic management system
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-secondary-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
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

      {/* Setup Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-6">
            <h3 className="text-lg font-medium text-secondary-900 mb-4">Setup Status</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-lg border ${
                setupStatus.academicYear 
                  ? 'bg-success-50 border-success-200' 
                  : 'bg-warning-50 border-warning-200'
              }`}>
                <div className="flex items-center">
                  <Calendar className={`h-5 w-5 mr-2 ${
                    setupStatus.academicYear ? 'text-success-600' : 'text-warning-600'
                  }`} />
                  <span className="font-medium">Academic Year</span>
                </div>
                <p className="text-sm mt-1">
                  {setupStatus.academicYear ? 'Configured' : 'Not configured'}
                </p>
              </div>

              <div className={`p-4 rounded-lg border ${
                setupStatus.programs 
                  ? 'bg-success-50 border-success-200' 
                  : 'bg-warning-50 border-warning-200'
              }`}>
                <div className="flex items-center">
                  <GraduationCap className={`h-5 w-5 mr-2 ${
                    setupStatus.programs ? 'text-success-600' : 'text-warning-600'
                  }`} />
                  <span className="font-medium">Programs</span>
                </div>
                <p className="text-sm mt-1">
                  {setupStatus.programs ? 'Added' : 'No programs added'}
                </p>
              </div>

              <div className={`p-4 rounded-lg border ${
                setupStatus.staff 
                  ? 'bg-success-50 border-success-200' 
                  : 'bg-warning-50 border-warning-200'
              }`}>
                <div className="flex items-center">
                  <Users className={`h-5 w-5 mr-2 ${
                    setupStatus.staff ? 'text-success-600' : 'text-warning-600'
                  }`} />
                  <span className="font-medium">Staff Users</span>
                </div>
                <p className="text-sm mt-1">
                  {setupStatus.staff ? 'Created' : 'No staff users'}
                </p>
              </div>
            </div>

            {setupStatus.isComplete ? (
              <div className="mt-6 p-4 bg-success-50 border border-success-200 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-success-600 mr-2" />
                  <span className="font-medium text-success-800">Setup Complete!</span>
                </div>
                <p className="text-sm text-success-700 mt-1">
                  All required configurations have been completed. The system is ready for use.
                </p>
              </div>
            ) : (
              <div className="mt-6 p-4 bg-warning-50 border border-warning-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-warning-600 mr-2" />
                  <span className="font-medium text-warning-800">Setup Incomplete</span>
                </div>
                <p className="text-sm text-warning-700 mt-1">
                  Please complete all required configurations to enable full system functionality.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Academic Year Setup */}
      {activeTab === 'academic-year' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Set Academic Year</h3>
              <p className="card-subtitle">
                Configure the current academic year and semester
              </p>
            </div>

            <form onSubmit={academicYearForm.handleSubmit(onSubmitAcademicYear)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 2025-2026"
                    className="form-input"
                    {...academicYearForm.register('year', { required: 'Academic year is required' })}
                  />
                  {academicYearForm.formState.errors.year && (
                    <p className="mt-1 text-sm text-danger-600">
                      {academicYearForm.formState.errors.year.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Semester
                  </label>
                  <select
                    className="form-select"
                    {...academicYearForm.register('semester', { required: 'Semester is required' })}
                  >
                    <option value="">Select Semester</option>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="Summer">Summer</option>
                  </select>
                  {academicYearForm.formState.errors.semester && (
                    <p className="mt-1 text-sm text-danger-600">
                      {academicYearForm.formState.errors.semester.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    {...academicYearForm.register('start_date')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    {...academicYearForm.register('end_date')}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_current"
                    className="form-checkbox"
                    {...academicYearForm.register('is_current')}
                  />
                  <label htmlFor="is_current" className="ml-2 text-sm text-secondary-700">
                    Set as Current Academic Year
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="enrollment_open"
                    className="form-checkbox"
                    {...academicYearForm.register('enrollment_open')}
                  />
                  <label htmlFor="enrollment_open" className="ml-2 text-sm text-secondary-700">
                    Open Enrollment
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="Optional description..."
                  {...academicYearForm.register('description')}
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn btn-primary">
                  <Save className="h-4 w-4 mr-2" />
                  Create Academic Year
                </button>
              </div>
            </form>
          </div>

          {/* Existing Academic Years */}
          {academicYears.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Existing Academic Years</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-secondary-200">
                  <thead className="bg-secondary-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Year
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Semester
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Enrollment
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-secondary-200">
                    {academicYears.map((year) => (
                      <tr key={year.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900">
                          {year.year}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {year.semester}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`badge ${year.is_current ? 'badge-success' : 'badge-secondary'}`}>
                            {year.is_current ? 'Current' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`badge ${year.enrollment_open ? 'badge-success' : 'badge-warning'}`}>
                            {year.enrollment_open ? 'Open' : 'Closed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Program Management */}
      {activeTab === 'programs' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Add Academic Program</h3>
              <p className="card-subtitle">
                Create new academic programs offered by the institution
              </p>
            </div>

            <form onSubmit={programForm.handleSubmit(onSubmitProgram)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Program Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., BSIT"
                    className="form-input"
                    {...programForm.register('program_code', { required: 'Program code is required' })}
                  />
                  {programForm.formState.errors.program_code && (
                    <p className="mt-1 text-sm text-danger-600">
                      {programForm.formState.errors.program_code.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Program Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Bachelor of Science in Information Technology"
                    className="form-input"
                    {...programForm.register('name', { required: 'Program name is required' })}
                  />
                  {programForm.formState.errors.name && (
                    <p className="mt-1 text-sm text-danger-600">
                      {programForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Level
                  </label>
                  <select
                    className="form-select"
                    {...programForm.register('level', { required: 'Level is required' })}
                  >
                    <option value="">Select Level</option>
                    <option value="undergraduate">Undergraduate</option>
                    <option value="graduate">Graduate</option>
                    <option value="postgraduate">Postgraduate</option>
                  </select>
                  {programForm.formState.errors.level && (
                    <p className="mt-1 text-sm text-danger-600">
                      {programForm.formState.errors.level.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Duration (Years)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-input"
                    {...programForm.register('duration_years', { 
                      required: 'Duration is required',
                      min: { value: 1, message: 'Minimum 1 year' },
                      max: { value: 10, message: 'Maximum 10 years' }
                    })}
                  />
                  {programForm.formState.errors.duration_years && (
                    <p className="mt-1 text-sm text-danger-600">
                      {programForm.formState.errors.duration_years.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Total Units
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    {...programForm.register('total_units', { 
                      required: 'Total units is required',
                      min: { value: 1, message: 'Must be positive' }
                    })}
                  />
                  {programForm.formState.errors.total_units && (
                    <p className="mt-1 text-sm text-danger-600">
                      {programForm.formState.errors.total_units.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Department
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Computer Science"
                    className="form-input"
                    {...programForm.register('department')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Program Coordinator
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Dr. John Smith"
                    className="form-input"
                    {...programForm.register('coordinator')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="Program description..."
                  {...programForm.register('description')}
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn btn-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Program
                </button>
              </div>
            </form>
          </div>

          {/* Existing Programs */}
          {programs.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Existing Programs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-secondary-200">
                  <thead className="bg-secondary-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Code
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Level
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-secondary-200">
                    {programs.map((program) => (
                      <tr key={program.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900">
                          {program.program_code}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {program.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {program.level}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {program.duration_years} years
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`badge ${program.status === 'active' ? 'badge-success' : 'badge-secondary'}`}>
                            {program.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* User Management */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Create Staff User</h3>
              <p className="card-subtitle">
                Create accounts for Registrar and Cashier staff
              </p>
            </div>

            <form onSubmit={userForm.handleSubmit(onSubmitUser)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    First Name
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    {...userForm.register('first_name', { required: 'First name is required' })}
                  />
                  {userForm.formState.errors.first_name && (
                    <p className="mt-1 text-sm text-danger-600">
                      {userForm.formState.errors.first_name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    {...userForm.register('last_name', { required: 'Last name is required' })}
                  />
                  {userForm.formState.errors.last_name && (
                    <p className="mt-1 text-sm text-danger-600">
                      {userForm.formState.errors.last_name.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    {...userForm.register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                  {userForm.formState.errors.email && (
                    <p className="mt-1 text-sm text-danger-600">
                      {userForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Staff ID
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    {...userForm.register('staff_id', { required: 'Staff ID is required' })}
                  />
                  {userForm.formState.errors.staff_id && (
                    <p className="mt-1 text-sm text-danger-600">
                      {userForm.formState.errors.staff_id.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Role
                  </label>
                                     <select
                     className="form-select"
                     {...userForm.register('role', { required: 'Role is required' })}
                   >
                     <option value="">Select Role</option>
                     <option value="registrar">Registrar</option>
                     <option value="cashier">Cashier</option>
                     <option value="faculty">Faculty</option>
                     <option value="accounting">Accounting</option>
                     <option value="student">Student</option>
                   </select>
                  {userForm.formState.errors.role && (
                    <p className="mt-1 text-sm text-danger-600">
                      {userForm.formState.errors.role.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    className="form-input"
                    {...userForm.register('phone')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input pr-10"
                    {...userForm.register('password', { 
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-secondary-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-secondary-400" />
                    )}
                  </button>
                </div>
                {userForm.formState.errors.password && (
                  <p className="mt-1 text-sm text-danger-600">
                    {userForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Message Display */}
              {userSubmitMessage && (
                <div className={`p-3 rounded-md ${
                  userSubmitMessage.includes('successfully') 
                    ? 'bg-success-50 border border-success-200 text-success-800'
                    : 'bg-danger-50 border border-danger-200 text-danger-800'
                }`}>
                  {userSubmitMessage}
                </div>
              )}

              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={userSubmitLoading}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {userSubmitLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 mr-2" />
                      Create Staff User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Existing Staff Users */}
          {staffUsers.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Existing Staff Users</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-secondary-200">
                  <thead className="bg-secondary-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-secondary-200">
                    {staffUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900">
                          {user.first_name} {user.last_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`badge ${
                            user.role === 'registrar' ? 'badge-primary' : 'badge-secondary'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-secondary'}`}>
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Setup; 