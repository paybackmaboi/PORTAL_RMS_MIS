import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Download, 
  Search, 
  Filter, 
  FileText, 
  Calendar,
  User,
  MoreVertical
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const Reports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const endpoint = user?.role === 'faculty' ? '/api/reports/my-reports' : '/api/reports';
      const response = await axios.get(endpoint);
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || report.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const badges = {
      completed: 'badge-success',
      pending: 'badge-warning',
      generating: 'badge-primary',
      failed: 'badge-danger'
    };
    return `badge ${badges[status] || 'badge-secondary'}`;
  };

  const getTypeBadge = (type) => {
    const badges = {
      enrollment: 'badge-primary',
      academic: 'badge-success',
      financial: 'badge-warning',
      faculty: 'badge-secondary',
      student: 'badge-primary',
      department: 'badge-secondary',
      custom: 'badge-secondary'
    };
    return `badge ${badges[type] || 'badge-secondary'}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="loading h-8 w-48"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card">
              <div className="loading h-4 w-full mb-2"></div>
              <div className="loading h-4 w-3/4"></div>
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
            Reports
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            Generate and manage reports for academic administration
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'registrar' || user?.role === 'faculty') && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Report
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
              placeholder="Search reports..."
              className="form-input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="enrollment">Enrollment</option>
            <option value="academic">Academic</option>
            <option value="financial">Financial</option>
            <option value="faculty">Faculty</option>
            <option value="student">Student</option>
            <option value="department">Department</option>
            <option value="custom">Custom</option>
          </select>

          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="generating">Generating</option>
            <option value="failed">Failed</option>
          </select>

          <button className="btn btn-secondary">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg overflow-hidden">
        {filteredReports.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-secondary-400" />
            <h3 className="mt-2 text-sm font-medium text-secondary-900">No reports found</h3>
            <p className="mt-1 text-sm text-secondary-500">
              {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Get started by creating a new report'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-secondary-200">
            {filteredReports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-secondary-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-secondary-900 truncate">
                        {report.title}
                      </h3>
                      <span className={getTypeBadge(report.type)}>
                        {report.type}
                      </span>
                      <span className={getStatusBadge(report.status)}>
                        {report.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-secondary-600">
                      {report.description || 'No description provided'}
                    </p>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-secondary-500">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        Created by {report.generator?.first_name} {report.generator?.last_name}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                      </div>
                      {report.generation_date && (
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Generated: {format(new Date(report.generation_date), 'MMM dd, yyyy')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {report.status === 'completed' && report.file_path && (
                      <button className="btn btn-secondary btn-sm">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </button>
                    )}
                    {report.status === 'pending' && (
                      <button className="btn btn-primary btn-sm">
                        Generate
                      </button>
                    )}
                    <button className="btn btn-secondary btn-sm">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredReports.length > 0 && (
        <div className="bg-white px-4 py-3 border border-secondary-200 rounded-lg flex items-center justify-between">
          <div className="text-sm text-secondary-700">
            Showing {filteredReports.length} of {reports.length} reports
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

export default Reports;