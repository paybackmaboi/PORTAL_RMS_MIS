const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const { Enrollment, Student, Course, User, Subject } = require('../models');
const { logger } = require('../logging-config');

const router = express.Router();

// Get available subjects for enrollment (replaces old block-subjects)
router.get('/available-subjects', async (req, res) => {
    try {
        const { course_code, year_level, semester } = req.query;

        if (!course_code || !year_level || !semester) {
            return res.status(400).json({
                success: false,
                error: 'Missing required parameters: course_code, year_level, semester'
            });
        }

        // Normalize year level and semester
        const normalizedYearLevel = year_level
            .toLowerCase()
            .replace('year', '')
            .trim();

        const normalizedSemester = semester
            .toLowerCase()
            .replace('semester', '')
            .trim();

        console.log('Searching for subjects with:', {
            course_code,
            year_level: normalizedYearLevel,
            semester: normalizedSemester
        });

        // Find the course/program
        const course = await Course.findOne({
            where: { 
                code: course_code, 
                status: 'active' 
            }
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found'
            });
        }

        // Get subjects for the specified year and semester
        const subjects = await Subject.findAll({
            where: {
                year_level: normalizedYearLevel,
                semester: normalizedSemester,
                status: 'active'
            },
            attributes: [
                'id', 'code', 'name', 'description', 'units', 
                'subject_type', 'prerequisites', 'co_requisites', 'hours_per_week'
            ],
            order: [['code', 'ASC']]
        });

        if (subjects.length === 0) {
            return res.json({
                success: true,
                data: {
                    course: {
                        code: course.code,
                        name: course.name,
                        total_units: course.total_units
                    },
                    year_level: normalizedYearLevel,
                    semester: normalizedSemester,
                    subjects: [],
                    message: 'No subjects found for the selected criteria'
                }
            });
        }

        // Calculate total units for this semester
        const totalUnits = subjects.reduce((sum, subject) => sum + parseFloat(subject.units), 0);

        res.json({
            success: true,
            data: {
                course: {
                    code: course.code,
                    name: course.name,
                    total_units: course.total_units
                },
                year_level: normalizedYearLevel,
                semester: normalizedSemester,
                subjects: subjects,
                semester_summary: {
                    total_subjects: subjects.length,
                    total_units: totalUnits
                }
            }
        });
    } catch (error) {
        console.error('Error fetching available subjects:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch available subjects',
            details: error.message
        });
    }
});

// 1. Student submits new enrollment
router.post('/', auth, async (req, res) => {
    try {
        const { course_code, year_level, semester, academic_year, selected_subjects } = req.body;
        
        if (!course_code || !year_level || !semester || !academic_year) {
            return res.status(400).json({ 
                success: false,
                error: 'Missing required fields: course_code, year_level, semester, academic_year' 
            });
        }

        // Find the course/program
        const course = await Course.findOne({
            where: { 
                code: course_code, 
                status: 'active' 
            }
        });

        if (!course) {
            return res.status(400).json({ 
                success: false,
                error: 'Course not found' 
            });
        }

        // Validate that subjects exist for the selected criteria
        const availableSubjects = await Subject.findAll({
            where: {
                year_level: year_level.toLowerCase().replace('year', '').trim(),
                semester: semester.toLowerCase().replace('semester', '').trim(),
                status: 'active'
            }
        });

        if (availableSubjects.length === 0) {
            return res.status(400).json({ 
                success: false,
                error: 'No subjects available for the selected year level and semester' 
            });
        }

        // Calculate total units for selected subjects
        const selectedSubjectsData = availableSubjects.filter(subject => 
            selected_subjects.includes(subject.id)
        );
        
        const totalUnits = selectedSubjectsData.reduce((sum, s) => sum + parseFloat(s.units), 0);

        // Create enrollment with status 'pending'
        const enrollment = await Enrollment.create({
            student_id: req.user.id,
            course_id: course.id,
            year_level,
            semester,
            academic_year,
            status: 'pending',
            selected_subjects: selected_subjects || [],
            total_units: totalUnits,
            notes: req.body.notes || null
        });

        res.status(201).json({ 
            success: true, 
            enrollment,
            message: 'Enrollment submitted successfully',
            available_subjects: availableSubjects.length,
            total_units: enrollment.total_units
        });
    } catch (error) {
        console.error('Error submitting enrollment:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to submit enrollment',
            details: error.message 
        });
    }
});

// Get student enrollments
router.get('/student-enrollments', auth, async (req, res) => {
    try {
        const enrollments = await Enrollment.findAll({
            where: { student_id: req.user.id },
            include: [
                { 
                    model: Course, 
                    as: 'course',
                    attributes: ['id', 'code', 'name', 'description', 'total_units']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        // Get subjects for each enrollment
        const enrollmentsWithSubjects = await Promise.all(
            enrollments.map(async (enrollment) => {
                // Get all available subjects for the enrollment period
                const allSubjects = await Subject.findAll({
                    where: {
                        year_level: enrollment.year_level.toLowerCase().replace('year', '').trim(),
                        semester: enrollment.semester.toLowerCase().replace('semester', '').trim(),
                        status: 'active'
                    },
                    attributes: ['id', 'code', 'name', 'units', 'subject_type']
                });

                // Get selected subjects if they exist
                const selectedSubjects = enrollment.selected_subjects || [];
                const selectedSubjectsData = allSubjects.filter(subject => 
                    selectedSubjects.includes(subject.id)
                );

                return {
                    ...enrollment.toJSON(),
                    all_subjects: allSubjects,
                    selected_subjects: selectedSubjectsData,
                    total_available_subjects: allSubjects.length,
                    total_selected_subjects: selectedSubjectsData.length
                };
            })
        );

        res.json({ 
            success: true, 
            enrollments: enrollmentsWithSubjects 
        });
    } catch (error) {
        console.error('Error fetching student enrollments:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to fetch student enrollments',
            details: error.message 
        });
    }
});

// Get specific enrollment with full details
router.get('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        
        const enrollment = await Enrollment.findOne({
            where: { 
                id: id,
                student_id: req.user.id 
            },
            include: [
                { 
                    model: Course, 
                    as: 'course',
                    attributes: ['id', 'code', 'name', 'description', 'total_units']
                }
            ]
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                error: 'Enrollment not found'
            });
        }

        // Get all available subjects for the enrollment period
        const allSubjects = await Subject.findAll({
            where: {
                year_level: enrollment.year_level.toLowerCase().replace('year', '').trim(),
                semester: enrollment.semester.toLowerCase().replace('semester', '').trim(),
                status: 'active'
            },
            attributes: ['id', 'code', 'name', 'description', 'units', 'subject_type', 'prerequisites', 'co_requisites', 'hours_per_week'],
            order: [['code', 'ASC']]
        });

        // Get selected subjects if they exist
        const selectedSubjects = enrollment.selected_subjects || [];
        const selectedSubjectsData = allSubjects.filter(subject => 
            selectedSubjects.includes(subject.id)
        );

        // Calculate totals
        const totalAvailableUnits = allSubjects.reduce((sum, s) => sum + parseFloat(s.units), 0);
        const totalSelectedUnits = selectedSubjectsData.reduce((sum, s) => sum + parseFloat(s.units), 0);

        const enrollmentWithDetails = {
            ...enrollment.toJSON(),
            all_subjects: allSubjects,
            selected_subjects: selectedSubjectsData,
            summary: {
                total_available_subjects: allSubjects.length,
                total_selected_subjects: selectedSubjectsData.length,
                total_available_units: totalAvailableUnits,
                total_selected_units: totalSelectedUnits
            }
        };

        res.json({
            success: true,
            enrollment: enrollmentWithDetails
        });
    } catch (error) {
        console.error('Error fetching enrollment details:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch enrollment details',
            details: error.message
        });
    }
});

// Update enrollment (for students to modify subject selection)
router.put('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { selected_subjects, notes } = req.body;
        
        const enrollment = await Enrollment.findOne({
            where: { 
                id: id,
                student_id: req.user.id,
                status: 'pending' // Only allow updates for pending enrollments
            }
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                error: 'Enrollment not found or cannot be modified'
            });
        }

        // Validate selected subjects
        if (selected_subjects && Array.isArray(selected_subjects)) {
            const availableSubjects = await Subject.findAll({
                where: {
                    year_level: enrollment.year_level.toLowerCase().replace('year', '').trim(),
                    semester: enrollment.semester.toLowerCase().replace('semester', '').trim(),
                    status: 'active'
                }
            });

            const validSubjectIds = availableSubjects.map(s => s.id);
            const validSelectedSubjects = selected_subjects.filter(id => validSubjectIds.includes(id));

            if (validSelectedSubjects.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'At least one valid subject must be selected'
                });
            }

            // Calculate new total units
            const selectedSubjectsData = availableSubjects.filter(subject => 
                validSelectedSubjects.includes(subject.id)
            );
            const totalUnits = selectedSubjectsData.reduce((sum, s) => sum + parseFloat(s.units), 0);

            enrollment.selected_subjects = validSelectedSubjects;
            enrollment.total_units = totalUnits;
        }

        if (notes !== undefined) {
            enrollment.notes = notes;
        }

        await enrollment.save();

        res.json({
            success: true,
            enrollment: enrollment,
            message: 'Enrollment updated successfully'
        });
    } catch (error) {
        console.error('Error updating enrollment:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update enrollment',
            details: error.message
        });
    }
});

// Delete enrollment (for students to cancel pending enrollments)
router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        
        const enrollment = await Enrollment.findOne({
            where: { 
                id: id,
                student_id: req.user.id,
                status: 'pending' // Only allow deletion of pending enrollments
            }
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                error: 'Enrollment not found or cannot be deleted'
            });
        }

        await enrollment.destroy();

        res.json({
            success: true,
            message: 'Enrollment deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting enrollment:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete enrollment',
            details: error.message
        });
    }
});

// 2. Accounting views all pending enrollments
router.get('/pending', auth, authorize(['accounting']), async (req, res) => {
    try {
        const enrollments = await Enrollment.findAll({
            where: { status: 'pending' },
            include: [
                { model: Student, as: 'student' },
                { model: Course, as: 'course' }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, enrollments });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch pending enrollments' });
    }
});

// 3. Accounting approves/rejects an enrollment
router.patch('/:id/accounting', auth, authorize(['accounting']), async (req, res) => {
    try {
        const { id } = req.params;
        const { action, notes } = req.body;
        const enrollment = await Enrollment.findByPk(id);
        if (!enrollment || enrollment.status !== 'pending') {
            return res.status(404).json({ error: 'Enrollment not found or not pending' });
        }
        if (action === 'approve') {
            enrollment.status = 'accounting_approved';
        } else if (action === 'reject') {
            enrollment.status = 'rejected';
        } else {
            return res.status(400).json({ error: 'Invalid action' });
        }
        enrollment.accounting_notes = notes;
        await enrollment.save();
        res.json({ success: true, enrollment });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update enrollment status' });
    }
});

// 4. Registrar views all accounting-approved enrollments
router.get('/accounting-approved', auth, authorize(['admin', 'registrar']), async (req, res) => {
    try {
        const enrollments = await Enrollment.findAll({
            where: { status: 'accounting_approved' },
            include: [
                { model: Student, as: 'student' },
                { model: Course, as: 'course' }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, enrollments });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch accounting-approved enrollments' });
    }
});

// 5. Registrar reviews, edits, and completes enrollment
router.patch('/:id/registrar', auth, authorize(['admin', 'registrar']), async (req, res) => {
    try {
        const { id } = req.params;
        const { action, updated_personal_data, notes } = req.body;
        const enrollment = await Enrollment.findByPk(id);
        if (!enrollment || enrollment.status !== 'accounting_approved') {
            return res.status(404).json({ error: 'Enrollment not found or not accounting approved' });
        }
        if (updated_personal_data) {
            enrollment.personal_data = updated_personal_data;
        }
        if (action === 'enroll') {
            enrollment.status = 'enrolled';
        } else if (action === 'reject') {
            enrollment.status = 'rejected';
        } else {
            return res.status(400).json({ error: 'Invalid action' });
        }
        enrollment.registrar_notes = notes;
        await enrollment.save();
        res.json({ success: true, enrollment });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update enrollment status' });
    }
});

// Get pending enrollments for RMS integration (public endpoint)
router.get('/rms/pending', async (req, res) => {
    try {
        console.log('Fetching pending enrollments for RMS...');
        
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

        console.log(`Found ${pendingEnrollments.length} pending enrollments`);

        // Transform data to match RMS expected format
        const transformedEnrollments = pendingEnrollments.map(enrollment => {
            // Get student name from multiple possible sources
            let studentName = enrollment.full_name;
            if (!studentName && enrollment.student) {
                studentName = `${enrollment.student.first_name} ${enrollment.student.last_name}`;
            }

            // Get email from multiple possible sources
            let studentEmail = '';
            if (enrollment.student?.email) {
                studentEmail = enrollment.student.email;
            } else if (enrollment.student?.user?.email) {
                studentEmail = enrollment.student.user.email;
            }

            // Get student ID from multiple possible sources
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
                status: 'pending',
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
        console.error('Error in /rms/pending:', error);
        logger.error('Error fetching pending enrollments for RMS:', error.message);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch pending enrollments',
            details: error.message 
        });
    }
});

// Update enrollment status for RMS integration (public endpoint)
router.put('/rms/:id/status', async (req, res) => {
    try {
        console.log('Received status update request:', req.params, req.body);
        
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

        console.log(`Successfully updated enrollment ${id} status to ${status}`);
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
        console.error('Error in /rms/:id/status:', error);
        logger.error('Error updating enrollment status for RMS:', error.message);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to update enrollment status',
            details: error.message 
        });
    }
});

module.exports = router;