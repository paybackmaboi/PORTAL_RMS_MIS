const express = require('express');
const { Enrollment, Student, Course, User } = require('../models');
const { logger } = require('../logging-config');
const { sendToRegistrarUnenrolled } = require('../utils/registrar-integration');
const router = express.Router();
const integrationAuth = require('../middleware/integrationAuth');

// Initialize RMS integration routes silently

// Helper function to transform enrollment data for RMS
const transformEnrollmentForRMS = (enrollment) => {
    let studentName = enrollment.full_name;
    if (!studentName && enrollment.student) {
        studentName = `${enrollment.student.first_name} ${enrollment.student.last_name}`;
    }

    let studentEmail = '';
    if (enrollment.student?.email) {
        studentEmail = enrollment.student.email;
    } else if (enrollment.student?.user?.email) {
        studentEmail = enrollment.student.user.email;
    }

    let studentId = '';
    if (enrollment.student?.student_number) {
        studentId = enrollment.student.student_number;
    } else if (enrollment.student?.user?.idNumber) {
        studentId = enrollment.student.user.idNumber;
    }

    return {
        id: enrollment.id,
        regNo: `ENR-${enrollment.id.toString().padStart(6, '0')}`,
        name: studentName,
        email: studentEmail,
        studentId: studentId,
        course: enrollment.course?.code || '',
        courseName: enrollment.course?.name || '',
        department: enrollment.course?.department || '',
        credits: enrollment.total_units || 0,
        semester: enrollment.semester || '',
        academicYear: enrollment.academic_year || '',
        date: enrollment.createdAt,
        status: enrollment.status,
        amountPaid: 0,
        totalAmount: (enrollment.total_units || 0) * 1000,
        statusUpdatedAt: enrollment.updatedAt,
        enrollmentData: {
            fullName: studentName,
            gender: enrollment.gender || '',
            birthDate: enrollment.birth_date || '',
            birthPlace: enrollment.birth_place || '',
            nationality: enrollment.nationality || '',
            religion: enrollment.religion || '',
            civilStatus: enrollment.civil_status || '',
            address: enrollment.address || '',
            contactNumber: enrollment.phone_number || '',
            emergencyContact: enrollment.emergency_contact || ''
        }
    };
};

// 1. Get all pending enrollments (secured by integration key)
router.get('/pending', integrationAuth, async (req, res) => {
    try {
        // Silently fetch pending enrollments
        
        const pendingEnrollments = await Enrollment.findAll({
            where: { status: 'pending' },
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{ model: User, as: 'user' }]
                },
                {
                    model: Course,
                    as: 'course'
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Silently process enrollments
        const transformedEnrollments = pendingEnrollments.map(transformEnrollmentForRMS);

        res.json({
            success: true,
            count: transformedEnrollments.length,
            enrollments: transformedEnrollments
        });
    } catch (error) {
        console.error('Error fetching pending enrollments:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch pending enrollments',
            details: error.message 
        });
    }
});

// 2. Get all approved enrollments (secured)
router.get('/approved', integrationAuth, async (req, res) => {
    try {
        const approvedEnrollments = await Enrollment.findAll({
            where: { status: 'approved' },
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{ model: User, as: 'user' }]
                },
                {
                    model: Course,
                    as: 'course'
                }
            ],
            order: [['approved_at', 'DESC']]
        });

        // Transform enrollments and include registrar status if available
        const transformedEnrollments = await Promise.all(approvedEnrollments.map(async (enrollment) => {
            const transformed = transformEnrollmentForRMS(enrollment);
            
            // Try to get registrar status (if it exists)
            try {
                const registrarResponse = await axios.get(
                    `http://localhost:5001/api/enrollment-applications/by-enrollment/${enrollment.id}`,
                    { timeout: 5000 }
                );
                if (registrarResponse.data && registrarResponse.data.success) {
                    transformed.registrarStatus = registrarResponse.data.status;
                }
            } catch (error) {
                console.log(`Could not fetch registrar status for enrollment ${enrollment.id}:`, error.message);
                transformed.registrarStatus = 'pending_registrar_review';
            }
            
            return transformed;
        }));

        res.json({
            success: true,
            count: transformedEnrollments.length,
            enrollments: transformedEnrollments
        });
    } catch (error) {
        console.error('Error fetching approved enrollments:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch approved enrollments',
            details: error.message 
        });
    }
});

// 3. Get all rejected enrollments (secured)
router.get('/rejected', integrationAuth, async (req, res) => {
    try {
        const rejectedEnrollments = await Enrollment.findAll({
            where: { status: 'rejected' },
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{ model: User, as: 'user' }]
                },
                {
                    model: Course,
                    as: 'course'
                }
            ],
            order: [['updatedAt', 'DESC']]
        });

        const transformedEnrollments = rejectedEnrollments.map(transformEnrollmentForRMS);

        res.json({
            success: true,
            count: transformedEnrollments.length,
            enrollments: transformedEnrollments
        });
    } catch (error) {
        console.error('Error fetching rejected enrollments:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch rejected enrollments',
            details: error.message 
        });
    }
});

// 4. Get single enrollment by ID (secured)
router.get('/:id', integrationAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const enrollment = await Enrollment.findByPk(id, {
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{ model: User, as: 'user' }]
                },
                {
                    model: Course,
                    as: 'course'
                }
            ]
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                error: 'Enrollment not found'
            });
        }

        res.json({
            success: true,
            enrollment: transformEnrollmentForRMS(enrollment)
        });
    } catch (error) {
        console.error('Error fetching enrollment:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch enrollment',
            details: error.message 
        });
    }
});

// 5. Update enrollment status (secured)
router.put('/:id/status', integrationAuth, async (req, res) => {
    try {
        // Process status update silently
        
        const { id } = req.params;
        const { status, notes } = req.body;

        // Validate status
        if (!['pending', 'approved', 'rejected', 'enrolled', 'dropped'].includes(status)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid status. Must be one of: pending, approved, rejected, enrolled, dropped' 
            });
        }

        const enrollment = await Enrollment.findByPk(id, {
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{ model: User, as: 'user' }]
                },
                {
                    model: Course,
                    as: 'course'
                }
            ]
        });

        if (!enrollment) {
            return res.status(404).json({ 
                success: false, 
                error: 'Enrollment not found' 
            });
        }

        const updateData = { 
            status,
            notes: notes || `Status updated to ${status} by RMS system`
        };

        if (status === 'approved' || status === 'enrolled') {
            updateData.approved_at = new Date();
        }

        await enrollment.update(updateData);

        // Status updated successfully
        
        // If status is approved, send to registrar's unenrolled registration
        if (status === 'approved') {
            try {
                await sendToRegistrarUnenrolled(enrollment);
            } catch (error) {
                // Silently handle error - status update still succeeded
                logger.error(`Failed to send enrollment ${id} to registrar: ${error.message}`);
            }
        }

        // Return the updated enrollment data
        res.json({
            success: true,
            message: 'Enrollment status updated successfully',
            enrollment: transformEnrollmentForRMS(enrollment)
        });
    } catch (error) {
        console.error('Error updating enrollment status:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to update enrollment status',
            details: error.message 
        });
    }
});

// 6. Get enrollment statistics
router.get('/stats/overview', async (req, res) => {
    try {
        const [pending, approved, rejected, total] = await Promise.all([
            Enrollment.count({ where: { status: 'pending' } }),
            Enrollment.count({ where: { status: 'approved' } }),
            Enrollment.count({ where: { status: 'rejected' } }),
            Enrollment.count()
        ]);

        res.json({
            success: true,
            stats: {
                pending,
                approved,
                rejected,
                total
            }
        });
    } catch (error) {
        console.error('Error fetching enrollment stats:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch enrollment statistics',
            details: error.message 
        });
    }
});

module.exports = router;
