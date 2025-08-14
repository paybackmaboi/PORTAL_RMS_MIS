import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

function AccountingDashboard() {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEnrollment, setSelectedEnrollment] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [notes, setNotes] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        if (token) {
            fetchPendingEnrollments();
        }
    }, [token]);

    const fetchPendingEnrollments = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/enrollment/pending-payment', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEnrollments(response.data.enrollments);
        } catch (err) {
            console.error('Error fetching enrollments:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprovePayment = async (enrollmentId) => {
        try {
            await axios.post(`/api/enrollment/${enrollmentId}/approve-payment`, 
                { notes },
                { headers: { Authorization: `Bearer ${token}` }}
            );
            
            // Refresh the list after approval
            fetchPendingEnrollments();
            setShowModal(false);
            setSelectedEnrollment(null);
            setNotes('');
        } catch (err) {
            console.error('Error approving payment:', err);
        }
    };

    const handleRejectPayment = async (enrollmentId) => {
        try {
            await axios.post(`/api/enrollment/${enrollmentId}/reject-payment`,
                { notes },
                { headers: { Authorization: `Bearer ${token}` }}
            );
            
            // Refresh the list after rejection
            fetchPendingEnrollments();
            setShowModal(false);
            setSelectedEnrollment(null);
            setNotes('');
        } catch (err) {
            console.error('Error rejecting payment:', err);
        }
    };

    if (loading) {
        return <div className="text-center py-5">Loading enrollments...</div>;
    }

    if (!enrollments) {
        return <div className="text-center py-5 text-danger">Error fetching enrollments</div>;
    }

    return (
        <div className="container-fluid">
            <h2 className="mb-4">Accounting Dashboard</h2>
            
            <div className="card shadow-sm">
                <div className="card-header bg-white">
                    <h4 className="card-title mb-0">Pending Payment Verifications</h4>
                </div>
                <div className="card-body">
                    {enrollments.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                            <p className="text-muted">No pending payment verifications</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead className="table-light">
                                    <tr>
                                        <th>Enrollment ID</th>
                                        <th>Student Name</th>
                                        <th>Course</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {enrollments.map(enrollment => (
                                        <tr key={enrollment.id}>
                                            <td>ENR-{String(enrollment.id).padStart(6, '0')}</td>
                                            <td>{enrollment.student?.fullName}</td>
                                            <td>{enrollment.course?.name}</td>
                                            <td>₱{enrollment.totalAmount?.toLocaleString()}</td>
                                            <td>{new Date(enrollment.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-primary me-2"
                                                    onClick={() => {
                                                        setSelectedEnrollment(enrollment);
                                                        setShowModal(true);
                                                    }}
                                                >
                                                    Review
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Review Modal */}
            {showModal && selectedEnrollment && (
                <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Review Payment</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedEnrollment(null);
                                        setNotes('');
                                    }}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="row mb-4">
                                    <div className="col-md-6">
                                        <h6>Student Information</h6>
                                        <p><strong>Name:</strong> {selectedEnrollment.student?.fullName}</p>
                                        <p><strong>Student ID:</strong> {selectedEnrollment.student?.studentNumber}</p>
                                        <p><strong>Course:</strong> {selectedEnrollment.course?.name}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <h6>Payment Information</h6>
                                        <p><strong>Amount:</strong> ₱{selectedEnrollment.totalAmount?.toLocaleString()}</p>
                                        <p><strong>Date:</strong> {new Date(selectedEnrollment.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Notes</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Add your verification notes..."
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedEnrollment(null);
                                        setNotes('');
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger me-2"
                                    onClick={() => handleRejectPayment(selectedEnrollment.id)}
                                >
                                    Reject Payment
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-success"
                                    onClick={() => handleApprovePayment(selectedEnrollment.id)}
                                >
                                    Approve Payment
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AccountingDashboard;
