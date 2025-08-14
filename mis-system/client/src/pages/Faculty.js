import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Edit, 
  GraduationCap, 
  Building2, 
  Mail,
  Phone,
  MapPin,
  DollarSign,
  Calendar
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const Faculty = () => {
  const { user } = useAuth();
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterPosition, setFilterPosition] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [facultyResponse, departmentsResponse] = await Promise.all([
        axios.get('/api/admin/faculty'),
        axios.get('/api/admin/departments')
      ]);
      
      setFaculty(facultyResponse.data.faculty || []);
      setDepartments(departmentsResponse.data.departments || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFaculty = faculty.filter(member => {
    const matchesSearch = 
      member.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.faculty_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = filterDepartment === 'all' || 
      member.department_id.toString() === filterDepartment;
    
    const matchesPosition = filterPosition === 'all' || member.position === filterPosition;
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    
    return matchesSearch && matchesDepartment && matchesPosition && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge-success',
      inactive: 'badge-secondary',
      on_leave: 'badge-warning',
      retired: 'badge-secondary'
    };
    return `badge ${badges[status] || 'badge-secondary'}`;
  };

  const getPositionBadge = (position) => {
    const badges = {
      professor: 'badge-primary',
      associate_professor: 'badge-primary',
      assistant_professor: 'badge-secondary',
      lecturer: 'badge-warning',
      instructor: 'badge-secondary'
    };
    return `badge ${badges[position] || 'badge-secondary'}`;
  };

  const formatPosition = (position) => {
    return position.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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
            Faculty
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Manage faculty members and their information
          </p>
        </div>
        {user?.role === 'admin' && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              New Faculty
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search faculty..."
              className="form-input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="form-select"
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={filterPosition}
            onChange={(e) => setFilterPosition(e.target.value)}
          >
            <option value="all">All Positions</option>
            <option value="professor">Professor</option>
            <option value="associate_professor">Associate Professor</option>
            <option value="assistant_professor">Assistant Professor</option>
            <option value="lecturer">Lecturer</option>
            <option value="instructor">Instructor</option>
          </select>

          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
            <option value="retired">Retired</option>
          </select>

          <div className="text-sm text-secondary-600 flex items-center">
            Total: {filteredFaculty.length} faculty
          </div>
        </div>
      </div>

      {/* Faculty List */}
      {filteredFaculty.length === 0 ? (
        <div className="text-center py-12">
          <GraduationCap className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No faculty found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm || filterDepartment !== 'all' || filterPosition !== 'all' || filterStatus !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by adding new faculty members'
            }
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-sm border border-secondary-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-secondary-200">
            {filteredFaculty.map((member) => (
              <div key={member.id} className="p-6 hover:bg-secondary-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                        <GraduationCap className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium text-secondary-900">
                          {member.first_name} {member.last_name}
                        </h3>
                        <span className={getPositionBadge(member.position)}>
                          {formatPosition(member.position)}
                        </span>
                        <span className={getStatusBadge(member.status)}>
                          {member.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-secondary-600">
                        Faculty ID: {member.faculty_id}
                      </p>
                      
                      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-secondary-600">
                        <div className="space-y-1">
                          {member.department && (
                            <div className="flex items-center">
                              <Building2 className="h-4 w-4 mr-2" />
                              {member.department.name}
                            </div>
                          )}
                          <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-2" />
                            {member.email}
                          </div>
                          {member.phone && (
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-2" />
                              {member.phone}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          {member.office_location && (
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-2" />
                              {member.office_location}
                            </div>
                          )}
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            Hired: {format(new Date(member.hire_date), 'MMM dd, yyyy')}
                          </div>
                          {user?.role === 'admin' && (
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-2" />
                              ${member.salary?.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>

                      {member.specialization && (
                        <div className="mt-2">
                          <p className="text-sm text-secondary-600">
                            <strong>Specialization:</strong> {member.specialization}
                          </p>
                        </div>
                      )}

                      {member.qualification && (
                        <div className="mt-1">
                          <p className="text-sm text-secondary-600">
                            <strong>Qualification:</strong> {member.qualification}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {user?.role === 'admin' && (
                    <div className="flex items-center space-x-2">
                      <button className="btn btn-secondary btn-sm">
                        <Edit className="h-4 w-4 mr-1" />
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

      {/* Pagination */}
      {filteredFaculty.length > 0 && (
        <div className="bg-white px-4 py-3 border border-secondary-200 rounded-lg flex items-center justify-between">
          <div className="text-sm text-secondary-700">
            Showing {filteredFaculty.length} of {faculty.length} faculty members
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

export default Faculty;