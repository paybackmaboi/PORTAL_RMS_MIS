const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const { User, Student, Enrollment } = require('../models');
const { StudentPermanentData } = require('../models');

const router = express.Router();

// Get all students (admin/registrar only)
router.get('/', auth, authorize(['admin', 'registrar']), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, studentType } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (studentType) whereClause.student_type = studentType;

    const students = await Student.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'email', 'role', 'is_active', 'last_login']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      students: students.rows,
      total: students.count,
      currentPage: parseInt(page),
      totalPages: Math.ceil(students.count / limit)
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: 'Failed to get students' });
  }
});

// Get student by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await Student.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'role', 'is_active', 'last_login']
        },
        {
          model: Enrollment,
          as: 'enrollments',
          include: [{
            model: require('../models/Course'),
            as: 'course',
            attributes: ['id', 'code', 'name', 'department']
          }]
        }
      ]
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if user can access this student
    if (req.user.role === 'student' && req.user.id !== student.user_id) {
      return res.status(403).json({ error: 'Not authorized to view this student' });
    }

    res.json({ student });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: 'Failed to get student' });
  }
});

// Create student (admin/registrar only)
router.post('/', auth, authorize(['admin', 'registrar']), [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phoneNumber').optional().isMobilePhone().withMessage('Valid phone number is required'),
  body('dateOfBirth').optional().isISO8601().withMessage('Valid date is required'),
  body('studentType').optional().isIn(['new', 'returning']).withMessage('Valid student type is required'),
  body('courseInterest').optional().isString().withMessage('Course interest must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { 
      firstName, 
      lastName, 
      email, 
      password, 
      phoneNumber, 
      dateOfBirth, 
      studentType, 
      courseInterest 
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Generate student number
    const studentNumber = `STU${Date.now()}`;

    // Create new user
    const user = await User.create({
      email,
      password,
      role: 'student'
    });

    // Create student profile
    const student = await Student.create({
      user_id: user.id,
      student_number: studentNumber,
      first_name: firstName,
      last_name: lastName,
      phone_number: phoneNumber,
      date_of_birth: dateOfBirth,
      student_type: studentType || 'new',
      course_interest: courseInterest
    });

    res.status(201).json({
      message: 'Student created successfully',
      student: {
        id: student.id,
        studentNumber: student.student_number,
        firstName: student.first_name,
        lastName: student.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// Update student
router.put('/:id', auth, [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('phoneNumber').optional().isMobilePhone().withMessage('Valid phone number is required'),
  body('dateOfBirth').optional().isISO8601().withMessage('Valid date is required'),
  body('studentType').optional().isIn(['new', 'returning']).withMessage('Valid student type is required'),
  body('courseInterest').optional().isString().withMessage('Course interest must be a string'),
  body('status').optional().isIn(['active', 'inactive', 'suspended']).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { id } = req.params;
    const updateData = req.body;

    const student = await Student.findByPk(id, {
      include: [{
        model: User,
        as: 'user'
      }]
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if user can update this student
    if (req.user.role === 'student' && req.user.id !== student.user_id) {
      return res.status(403).json({ error: 'Not authorized to update this student' });
    }

    // Only allow updating certain fields for students
    const allowedFields = ['first_name', 'last_name', 'phone_number', 'date_of_birth', 'course_interest'];
    const filteredData = {};
    
    if (req.user.role === 'student') {
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      });
    } else {
      // Admin/registrar can update more fields
      Object.assign(filteredData, updateData);
    }

    await student.update(filteredData);

    res.json({
      message: 'Student updated successfully',
      student
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Failed to update student' });
  }
});

// Delete student (admin/registrar only)
router.delete('/:id', auth, authorize(['admin', 'registrar']), async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id, {
      include: [{
        model: User,
        as: 'user'
      }]
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if student has enrollments
    const enrollmentCount = await student.countEnrollments();
    if (enrollmentCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete student with existing enrollments',
        enrollmentCount 
      });
    }

    // Delete student and associated user
    await student.destroy();
    await student.user.destroy();

    res.json({
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

// Get student statistics
router.get('/:id/statistics', auth, authorize(['admin', 'registrar']), async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'role', 'is_active', 'last_login']
        },
        {
          model: Enrollment,
          as: 'enrollments',
          attributes: ['id', 'status', 'createdAt']
        }
      ]
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const totalEnrollments = student.enrollments.length;
    const pendingEnrollments = student.enrollments.filter(e => e.status === 'pending').length;
    const approvedEnrollments = student.enrollments.filter(e => e.status === 'approved').length;
    const enrolledCourses = student.enrollments.filter(e => e.status === 'enrolled').length;

    res.json({
      student: {
        id: student.id,
        studentNumber: student.student_number,
        firstName: student.first_name,
        lastName: student.last_name,
        email: student.user.email
      },
      statistics: {
        totalEnrollments,
        pendingEnrollments,
        approvedEnrollments,
        enrolledCourses
      }
    });
  } catch (error) {
    console.error('Get student statistics error:', error);
    res.status(500).json({ error: 'Failed to get student statistics' });
  }
});

// Get permanent data for a student
router.get('/:id/permanent-data', auth, async (req, res) => {
  try {
    const student = await Student.findOne({ where: { id: req.params.id } });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    // Authorization check
    if (req.user.role === 'student' && req.user.id !== student.user_id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const data = await StudentPermanentData.findOne({ where: { student_id: student.id } });
    res.json({ permanentData: data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch permanent data' });
  }
});

// Create or update permanent data for a student
router.post('/:id/permanent-data', auth, async (req, res) => {
  try {
    const student = await Student.findOne({ where: { id: req.params.id } });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    // Authorization check
    if (req.user.role === 'student' && req.user.id !== student.user_id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    let data = await StudentPermanentData.findOne({ where: { student_id: student.id } });
    if (data) {
      await data.update(req.body);
    } else {
      data = await StudentPermanentData.create({ ...req.body, student_id: student.id });
    }
    res.json({ success: true, permanentData: data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save permanent data' });
  }
});


module.exports = router; 