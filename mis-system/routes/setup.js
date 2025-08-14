const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const User = require('../models/User');
const AcademicYear = require('../models/AcademicYear');
const Program = require('../models/Program');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authentication
router.use(auth, authorize('admin'));

// Get setup status
router.get('/status', async (req, res) => {
  try {
    const [academicYear, programs, users] = await Promise.all([
      AcademicYear.findOne({ where: { is_current: true } }),
      Program.count(),
      User.count({ where: { role: { [Op.in]: ['registrar', 'cashier'] } } })
    ]);

    res.json({
      academicYear: academicYear ? true : false,
      programs: programs > 0,
      staff: users > 0,
      isComplete: academicYear && programs > 0 && users > 0
    });
  } catch (error) {
    console.error('Setup status error:', error);
    res.status(500).json({ error: 'Failed to get setup status' });
  }
});

// Academic Year Management
router.post('/academic-year', [
  body('year').notEmpty().withMessage('Academic year is required'),
  body('semester').isIn(['1st Semester', '2nd Semester', 'Summer']).withMessage('Invalid semester'),
  body('enrollment_open').isBoolean().withMessage('Enrollment status must be boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { year, semester, enrollment_open, start_date, end_date, description } = req.body;

    // If setting as current, deactivate others
    if (req.body.is_current) {
      await AcademicYear.update(
        { is_current: false },
        { where: { is_current: true } }
      );
    }

    const academicYear = await AcademicYear.create({
      year,
      semester,
      is_current: req.body.is_current || false,
      enrollment_open,
      start_date: start_date ? new Date(start_date) : null,
      end_date: end_date ? new Date(end_date) : null,
      description
    });

    res.json({ 
      message: 'Academic year created successfully',
      academicYear 
    });
  } catch (error) {
    console.error('Academic year creation error:', error);
    res.status(500).json({ error: 'Failed to create academic year' });
  }
});

router.get('/academic-year', async (req, res) => {
  try {
    const academicYears = await AcademicYear.findAll({
      order: [['year', 'DESC'], ['semester', 'ASC']]
    });
    res.json({ academicYears });
  } catch (error) {
    console.error('Academic year fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch academic years' });
  }
});

// Program Management
router.post('/programs', [
  body('program_code').notEmpty().withMessage('Program code is required'),
  body('name').notEmpty().withMessage('Program name is required'),
  body('level').isIn(['undergraduate', 'graduate', 'postgraduate']).withMessage('Invalid level'),
  body('duration_years').isInt({ min: 1, max: 10 }).withMessage('Duration must be between 1-10 years'),
  body('total_units').isInt({ min: 1 }).withMessage('Total units must be positive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      program_code,
      name,
      description,
      level,
      duration_years,
      total_units,
      department,
      coordinator,
      accreditation_status,
      established_date
    } = req.body;

    const program = await Program.create({
      program_code,
      name,
      description,
      level,
      duration_years,
      total_units,
      department,
      coordinator,
      accreditation_status: accreditation_status || 'not_accredited',
      established_date: established_date ? new Date(established_date) : null
    });

    res.json({ 
      message: 'Program created successfully',
      program 
    });
  } catch (error) {
    console.error('Program creation error:', error);
    res.status(500).json({ error: 'Failed to create program' });
  }
});

router.get('/programs', async (req, res) => {
  try {
    const programs = await Program.findAll({
      order: [['name', 'ASC']]
    });
    res.json({ programs });
  } catch (error) {
    console.error('Program fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch programs' });
  }
});

// User Management (Staff Creation)
router.post('/users', [
  body('first_name').notEmpty().withMessage('First name is required'),
  body('last_name').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['registrar', 'cashier', 'faculty', 'accounting']).withMessage('Role must be registrar, cashier, faculty, or accounting'),
  body('staff_id').notEmpty().withMessage('Staff ID is required')
], async (req, res) => {
  try {
    console.log('Received user creation request:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      first_name,
      last_name,
      email,
      password,
      role,
      staff_id,
      phone,
      department
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email },
          { student_id: staff_id }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email or staff ID already exists' });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Creating user with data:', {
      student_id: staff_id,
      first_name,
      last_name,
      email,
      role,
      phone,
      status: 'active'
    });

    const user = await User.create({
      student_id: staff_id,
      first_name,
      last_name,
      email,
      password: hashedPassword, // pass hashed password
      role,
      phone,
      status: 'active'
    });

    console.log('User created successfully:', {
      id: user.id,
      email: user.email,
      role: user.role,
      passwordHashLength: user.password ? user.password.length : 0
    });

    res.json({ 
      message: 'Staff user created successfully',
      user: {
        id: user.id,
        staff_id: user.student_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({
      where: {
        role: { [Op.in]: ['registrar', 'cashier', 'faculty', 'accounting'] }
      },
      attributes: ['id', 'student_id', 'first_name', 'last_name', 'email', 'role', 'phone', 'status', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    res.json({ users });
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router; 