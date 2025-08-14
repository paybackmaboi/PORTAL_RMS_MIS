const express = require('express');
const { Enrollment, Student, Course, User } = require('../models');
const { logger } = require('../logging-config');

const router = express.Router();

// Get pending enrollments for RMS integration (public endpoint)
router.get('/pending', async (req, res) => {
    try {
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

        // Transform data to match RMS expected format
        const transformedEnrollments = pendingEnrollments.map(enrollment => {
            let studentName = enrollment.full_name;
            if (!studentName && enrollment.student) {
                studentName = `${enrollment.student.first_name} ${enrollment.student.last_name}`;
            }

            return {
                id: enrollment.id,
                regNo: `ENR-${enrollment.id.toString().padStart(6, '0')}`,
                name: studentName,
                email: enrollment.student?.user?.email || '',
                studentId: enrollment.student?.student_number || '',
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
        });

        res.json({
            success: true,
            count: transformedEnrollments.length,
            enrollments: transformedEnrollments
        });
    } catch (error) {
        logger.error('Error fetching pending enrollments for RMS:', error.message);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch pending enrollments',
            details: error.message 
        });
    }
});

// Update enrollment status for RMS integration (public endpoint)
router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;

        // Validate status
        if (!['pending', 'approved', 'rejected', 'enrolled', 'dropped'].includes(status)) {
            return res.status(400).json({ 
                success: false, 
                error: 'Invalid status. Must be one of: pending, approved, rejected, enrolled, dropped' 
            });
        }

        const enrollment = await Enrollment.findByPk(id);
        if (!enrollment) {
            return res.status(404).json({ 
                success: false, 
                error: 'Enrollment not found' 
            });
        }

        const updateData = { status };
        if (status === 'approved' || status === 'enrolled') {
            updateData.approved_at = new Date();
        }
        if (notes) {
            updateData.notes = notes;
        }

        await enrollment.update(updateData);

        logger.info(`Enrollment ${id} status updated to ${status} by RMS system`);

        res.json({
            success: true,
            message: 'Enrollment status updated successfully',
            enrollment: {
                id: enrollment.id,
                status: enrollment.status,
                updatedAt: enrollment.updatedAt
            }
        });
    } catch (error) {
        logger.error('Error updating enrollment status for RMS:', error.message);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to update enrollment status',
            details: error.message 
        });
    }
});

module.exports = router;
