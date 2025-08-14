import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Building2, 
  Users, 
  DollarSign,
  MapPin,
  Mail,
  Phone
} from 'lucide-react';
import axios from '../api/axios';
import DepartmentForm from '../components/DepartmentForm';

const Departments = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/departments');
      setDepartments(response.data.departments || []);
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dept.department_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card">
              <div className="loading h-6 w-32 mb-2"></div>
              <div className="loading h-4 w-24 mb-4"></div>
              <div className="loading h-4 w-full mb-2"></div>
              <div className="loading h-4 w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const handleDepartmentCreated = (newDepartment) => {
    setDepartments([newDepartment, ...departments]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-secondary-900 sm:text-3xl sm:truncate">
            Departments
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Manage academic departments and their information
          </p>
        </div>
        {user?.role === 'admin' && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Department
            </button>
          </div>
        )}
      </div>

      {/* Create Department Modal */}
      {showCreateModal && (
        <DepartmentForm
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleDepartmentCreated}
        />
      )}

      {/* Search */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search departments..."
            className="form-input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Departments Grid */}
      {filteredDepartments.length === 0 ? (
        <div className="text-center py-12">
          <Building2 className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No departments found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm
              ? 'Try adjusting your search terms'
              : 'Get started by creating a new department'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepartments.map((department) => (
            <div key={department.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Building2 className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-secondary-900">
                      {department.name}
                    </h3>
                    <p className="text-sm text-secondary-600">
                      {department.department_code}
                    </p>
                  </div>
                </div>
                <span className={getStatusBadge(department.status)}>
                  {department.status}
                </span>
              </div>

              {department.description && (
                <p className="text-sm text-secondary-600 mb-4 line-clamp-2">
                  {department.description}
                </p>
              )}

              <div className="space-y-3">
                {department.head_of_department && (
                  <div className="flex items-center text-sm text-secondary-600">
                    <Users className="h-4 w-4 mr-2" />
                    Head: {department.head_of_department}
                  </div>
                )}

                {department.location && (
                  <div className="flex items-center text-sm text-secondary-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {department.location}
                  </div>
                )}

                {department.contact_email && (
                  <div className="flex items-center text-sm text-secondary-600">
                    <Mail className="h-4 w-4 mr-2" />
                    {department.contact_email}
                  </div>
                )}

                {department.contact_phone && (
                  <div className="flex items-center text-sm text-secondary-600">
                    <Phone className="h-4 w-4 mr-2" />
                    {department.contact_phone}
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="mt-4 pt-4 border-t border-secondary-200">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-semibold text-secondary-900">
                      {department.faculty_count || 0}
                    </div>
                    <div className="text-xs text-secondary-600">Faculty</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-secondary-900">
                      {department.student_count || 0}
                    </div>
                    <div className="text-xs text-secondary-600">Students</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-secondary-900">
                      ${(department.budget || 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-secondary-600">Budget</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {user?.role === 'admin' && (
                <div className="mt-4 pt-4 border-t border-secondary-200">
                  <div className="flex space-x-2">
                    <button className="btn btn-secondary btn-sm flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                    <button className="btn btn-outline btn-sm">
                      View Details
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredDepartments.length > 0 && (
        <div className="bg-white px-4 py-3 border border-secondary-200 rounded-lg flex items-center justify-between">
          <div className="text-sm text-secondary-700">
            Showing {filteredDepartments.length} of {departments.length} departments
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

export default Departments;