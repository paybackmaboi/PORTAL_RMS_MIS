import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Filter, Plus, User, Mail, Phone } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const Students = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterGender, setFilterGender] = useState('all');

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/students');
      setStudents(response.data.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    const matchesGender = filterGender === 'all' || student.gender === filterGender;
    
    return matchesSearch && matchesStatus && matchesGender;
  });

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge-success',
      inactive: 'badge-secondary',
      suspended: 'badge-danger'
    };
    return `badge ${badges[status] || 'badge-secondary'}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="loading h-8 w-48"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card">
              <div className="loading h-6 w-48 mb-2"></div>
              <div className="loading h-4 w-32 mb-4"></div>
              <div className="loading h-4 w-full"></div>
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
            Students
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Manage student profiles and information
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'registrar') && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Student
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search students..."
              className="form-input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            className="form-select"
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
          >
            <option value="all">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <button className="btn btn-secondary">
            <Filter className="h-4 w-4 mr-2" />
            Export Data
          </button>
        </div>
      </div>

      {/* Students List */}
      {filteredStudents.length === 0 ? (
        <div className="text-center py-12">
          <User className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No students found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm || filterStatus !== 'all' || filterGender !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by adding new students'
            }
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-sm border border-secondary-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-secondary-200">
            {filteredStudents.map((student) => (
              <div key={student.id} className="p-6 hover:bg-secondary-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-secondary-900">
                          {student.first_name} {student.last_name}
                        </h3>
                        <span className={getStatusBadge(student.status)}>
                          {student.status}
                        </span>
                      </div>

                      <p className="text-sm text-secondary-600 mb-2">
                        Student ID: {student.student_id}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-secondary-600">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-2" />
                            {student.email}
                          </div>
                          {student.phone && (
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-2" />
                              {student.phone}
                            </div>
                          )}
                          {student.date_of_birth && (
                            <div>
                              <span className="font-medium">DOB:</span>{' '}
                              {format(new Date(student.date_of_birth), 'MMM dd, yyyy')}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          {student.gender && (
                            <div>
                              <span className="font-medium">Gender:</span>{' '}
                              <span className="capitalize">{student.gender}</span>
                            </div>
                          )}
                          <div>
                            <span className="font-medium">Joined:</span>{' '}
                            {format(new Date(student.createdAt), 'MMM dd, yyyy')}
                          </div>
                          {student.last_login && (
                            <div>
                              <span className="font-medium">Last Login:</span>{' '}
                              {format(new Date(student.last_login), 'MMM dd, yyyy')}
                            </div>
                          )}
                        </div>
                      </div>

                      {student.address && (
                        <div className="mt-2">
                          <p className="text-sm text-secondary-600">
                            <strong>Address:</strong> {student.address}
                          </p>
                        </div>
                      )}

                      {/* Enrollment Summary */}
                      <div className="mt-4 pt-4 border-t border-secondary-200">
                        <div className="grid grid-cols-3 gap-4 text-center text-sm">
                          <div>
                            <div className="font-semibold text-secondary-900">
                              {student.enrollments?.filter(e => e.status === 'enrolled').length || 0}
                            </div>
                            <div className="text-secondary-600">Active Courses</div>
                          </div>
                          <div>
                            <div className="font-semibold text-secondary-900">
                              {student.enrollments?.filter(e => e.status === 'completed').length || 0}
                            </div>
                            <div className="text-secondary-600">Completed</div>
                          </div>
                          <div>
                            <div className="font-semibold text-secondary-900">
                              {student.enrollments?.reduce((sum, e) => sum + (e.course?.credits || 0), 0) || 0}
                            </div>
                            <div className="text-secondary-600">Total Credits</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {(user?.role === 'admin' || user?.role === 'registrar') && (
                    <div className="flex items-center space-x-2">
                      <button className="btn btn-secondary btn-sm">
                        Edit
                      </button>
                      <button className="btn btn-outline btn-sm">
                        View Profile
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {filteredStudents.length > 0 && (
        <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-secondary-900 mb-4">Student Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">
                {filteredStudents.filter(s => s.status === 'active').length}
              </div>
              <div className="text-sm text-secondary-600">Active Students</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning-600">
                {filteredStudents.filter(s => s.status === 'inactive').length}
              </div>
              <div className="text-sm text-secondary-600">Inactive</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-danger-600">
                {filteredStudents.filter(s => s.status === 'suspended').length}
              </div>
              <div className="text-sm text-secondary-600">Suspended</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary-600">
                {filteredStudents.length}
              </div>
              <div className="text-sm text-secondary-600">Total Students</div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {filteredStudents.length > 0 && (
        <div className="bg-white px-4 py-3 border border-secondary-200 rounded-lg flex items-center justify-between">
          <div className="text-sm text-secondary-700">
            Showing {filteredStudents.length} of {students.length} students
          </div>
          <div className="flex space-x-2">
            <button className="btn btn-secondary btn-sm" disabled>
              Previous
            </button>
            <button className="btn btn-secondary btn-sm" disabled>
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;