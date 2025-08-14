import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Filter, Calendar, User, BookOpen } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import { Modal, Badge, Spinner } from 'react-bootstrap';
import toast from 'react-hot-toast';

const Enrollments = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [modal, setModal] = useState({ show: false, type: '', enrollment: null });
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchEnrollments();
  }, [user?.role]);

  const fetchEnrollments = async () => {
    setLoading(true);
    let url = '/api/enrollment/student-enrollments'; // Default for students
    if (user?.role === 'accounting') {
      url = '/api/enrollment/pending';
    } else if (user?.role === 'admin' || user?.role === 'registrar') {
      url = '/api/enrollment/accounting-approved';
    }

    try {
      const response = await axios.get(url);
      setEnrollments(response.data.enrollments || []);
    } catch (error) {
      console.error(`Error fetching enrollments for ${user?.role}:`, error);
      toast.error('Failed to load enrollments.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccountingAction = async (id, action) => {
    setProcessingId(id);
    try {
      await axios.patch(`/api/enrollment/${id}/accounting`, { action });
      toast.success(`Enrollment ${action === 'approve' ? 'approved' : 'rejected'}!`);
      fetchEnrollments();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setProcessingId(null);
      setModal({ show: false, type: '', enrollment: null });
    }
  };

  const handleRegistrarAction = async (id, action) => {
    setProcessingId(id);
    try {
      await axios.patch(`/api/enrollment/${id}/registrar`, { action });
      toast.success(`Enrollment ${action === 'enroll' ? 'completed' : 'rejected'}!`);
      fetchEnrollments();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setProcessingId(null);
      setModal({ show: false, type: '', enrollment: null });
    }
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = 
      enrollment.student?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.student?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.course?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.course?.course_code?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || enrollment.status === filterStatus;
    const matchesPayment = filterPayment === 'all' || enrollment.payment_status === filterPayment;
    
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const getStatusBadge = (status) => {
    const map = {
      pending: 'warning',
      accounting_approved: 'info',
      enrolled: 'success',
      rejected: 'danger',
      completed: 'primary',
    };
    return <Badge bg={map[status] || 'secondary'}>{status.replace('_', ' ').toUpperCase()}</Badge>;
  };

  const getPaymentBadge = (status) => {
    const badges = {
      paid: 'badge-success',
      pending: 'badge-warning',
      partial: 'badge-warning',
      waived: 'badge-secondary'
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
            Enrollments
          </h2>
          <p className="mt-1 text-sm text-secondary-500">
            {user?.role === 'student' 
              ? 'Your course enrollments and registration status'
              : 'Manage student enrollments and registrations'
            }
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search enrollments..."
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
            <option value="enrolled">Enrolled</option>
            <option value="dropped">Dropped</option>
            <option value="completed">Completed</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="pending">Pending</option>
            <option value="accounting_approved">Accounting Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            className="form-select"
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="waived">Waived</option>
          </select>

          <button className="btn btn-secondary">
            <Filter className="h-4 w-4 mr-2" />
            Export Data
          </button>
        </div>
      </div>

      {/* Enrollments List */}
      {filteredEnrollments.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-secondary-400" />
          <h3 className="mt-2 text-sm font-medium text-secondary-900">No enrollments found</h3>
          <p className="mt-1 text-sm text-secondary-500">
            {searchTerm || filterStatus !== 'all' || filterPayment !== 'all'
              ? 'Try adjusting your search or filters'
              : user?.role === 'student'
                ? 'You haven\'t enrolled in any courses yet'
                : 'No student enrollments to display'
            }
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-sm border border-secondary-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-secondary-200">
            {filteredEnrollments.map((enrollment) => (
              <div key={enrollment.id} className="p-6 hover:bg-secondary-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-secondary-900">
                          {enrollment.course?.course_code} - {enrollment.course?.title}
                        </h3>
                        <span className={getStatusBadge(enrollment.status)}>
                          {enrollment.status}
                        </span>
                        <span className={getPaymentBadge(enrollment.payment_status)}>
                          {enrollment.payment_status}
                        </span>
                      </div>

                      {(user?.role === 'admin' || user?.role === 'registrar') && (
                        <div className="flex items-center space-x-2 mb-2">
                          <User className="h-4 w-4 text-secondary-400" />
                          <span className="text-sm text-secondary-600">
                            {enrollment.student?.first_name} {enrollment.student?.last_name}
                          </span>
                          <span className="text-sm text-secondary-500">
                            ({enrollment.student?.student_id})
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-secondary-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          Enrolled: {format(new Date(enrollment.enrollment_date), 'MMM dd, yyyy')}
                        </div>
                        <div>
                          <span className="font-medium">Department:</span> {enrollment.course?.department}
                        </div>
                        <div>
                          <span className="font-medium">Credits:</span> {enrollment.course?.credits}
                        </div>
                        <div>
                          <span className="font-medium">Semester:</span> {enrollment.course?.semester} {enrollment.course?.academic_year}
                        </div>
                        <div>
                          <span className="font-medium">Amount Paid:</span> ${enrollment.amount_paid}
                        </div>
                        <div>
                          <span className="font-medium">Total Amount:</span> ${enrollment.total_amount}
                        </div>
                      </div>

                      {enrollment.notes && (
                        <div className="mt-2">
                          <p className="text-sm text-secondary-600">
                            <strong>Notes:</strong> {enrollment.notes}
                          </p>
                        </div>
                      )}

                      {enrollment.approver && (
                        <div className="mt-2">
                          <p className="text-sm text-secondary-600">
                            <strong>Approved by:</strong> {enrollment.approver?.first_name} {enrollment.approver?.last_name}
                            {enrollment.approval_date && (
                              <span> on {format(new Date(enrollment.approval_date), 'MMM dd, yyyy')}</span>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {user?.role === 'accounting' && enrollment.status === 'pending' && (
                      <>
                        <button className="btn btn-success btn-sm" disabled={processingId === enrollment.id} onClick={() => setModal({ show: true, type: 'approve', enrollment })}>Approve</button>
                        <button className="btn btn-danger btn-sm" disabled={processingId === enrollment.id} onClick={() => setModal({ show: true, type: 'reject', enrollment })}>Reject</button>
                      </>
                    )}
                    {(user?.role === 'admin' || user?.role === 'registrar') && enrollment.status === 'accounting_approved' && (
                      <>
                        <button className="btn btn-success btn-sm" disabled={processingId === enrollment.id} onClick={() => setModal({ show: true, type: 'complete', enrollment })}>Complete Enrollment</button>
                        <button className="btn btn-danger btn-sm" disabled={processingId === enrollment.id} onClick={() => setModal({ show: true, type: 'reject', enrollment })}>Reject</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {filteredEnrollments.length > 0 && (
        <div className="bg-white shadow-sm border border-secondary-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-secondary-900 mb-4">Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">
                {filteredEnrollments.filter(e => e.status === 'enrolled').length}
              </div>
              <div className="text-sm text-secondary-600">Active Enrollments</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success-600">
                {filteredEnrollments.filter(e => e.payment_status === 'paid').length}
              </div>
              <div className="text-sm text-secondary-600">Paid</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning-600">
                {filteredEnrollments.filter(e => e.payment_status === 'pending').length}
              </div>
              <div className="text-sm text-secondary-600">Pending Payment</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary-600">
                ${filteredEnrollments.reduce((sum, e) => sum + (parseFloat(e.total_amount) || 0), 0).toFixed(2)}
              </div>
              <div className="text-sm text-secondary-600">Total Amount</div>
            </div>
          </div>
        </div>
      )}

      <Modal show={modal.show} onHide={() => setModal({ show: false, type: '', enrollment: null })} centered>
        <Modal.Header closeButton>
          <Modal.Title>{modal.type === 'approve' ? 'Approve Enrollment' : modal.type === 'reject' ? 'Reject Enrollment' : 'Complete Enrollment'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modal.enrollment && (
            <>
              <p>Are you sure you want to {modal.type} this enrollment?</p>
              <div className="mb-2"><strong>Student:</strong> {modal.enrollment.student?.first_name} {modal.enrollment.student?.last_name}</div>
              <div className="mb-2"><strong>Course:</strong> {modal.enrollment.course?.code} - {modal.enrollment.course?.name}</div>
              <div className="mb-2"><strong>Status:</strong> {getStatusBadge(modal.enrollment.status)}</div>
            </>
          )}
          {processingId === modal.enrollment?.id && <Spinner animation="border" size="sm" className="ms-2" />}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setModal({ show: false, type: '', enrollment: null })}>Cancel</button>
          <button className={`btn btn-${modal.type === 'approve' || modal.type === 'complete' ? 'success' : 'danger'}`} disabled={processingId === modal.enrollment?.id} onClick={() => {
            if (modal.type === 'approve') handleAccountingAction(modal.enrollment.id, 'approve');
            else if (modal.type === 'reject') user?.role === 'accounting' ? handleAccountingAction(modal.enrollment.id, 'reject') : handleRegistrarAction(modal.enrollment.id, 'reject');
            else if (modal.type === 'complete') handleRegistrarAction(modal.enrollment.id, 'enroll');
          }}>{processingId === modal.enrollment?.id ? <Spinner animation="border" size="sm" /> : 'Confirm'}</button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Enrollments;