const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { User, Student } = require('../models');
const { auth, authorize } = require('../middleware/auth');
const { sequelize } = require('../database-config');
const { logger } = require('../logging-config');

const router = express.Router();

// Register new student (Enhanced for flowchart)
router.post('/register', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    const { email, password } = req.body;
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    // Generate student number
    const studentNumber = `STU${Date.now()}`;
    // Create new user
    const user = await User.create({
      email,
      password: hashedPassword,
      role: 'student',
      is_active: true
    });
    // Use email prefix as first_name, 'Student' as last_name
    const emailPrefix = email.split('@')[0];
    let student;
    try {
      student = await Student.create({
        user_id: user.id,
        student_number: studentNumber,
        first_name: emailPrefix,
        last_name: 'Student',
        phone_number: null,
        date_of_birth: null,
        student_type: 'new',
        course_interest: null,
        status: 'active'
      });
    } catch (studentError) {
      await User.destroy({ where: { id: user.id } });
      logger.error('Student creation error:', studentError.message);
      return res.status(500).json({ error: 'Failed to create student profile: ' + studentError.message });
    }
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    res.status(201).json({
      message: 'Student registered successfully',
      user: {
        id: user.id,
        studentNumber: student.student_number,
        firstName: student.first_name,
        lastName: student.last_name,
        email: user.email,
        role: user.role,
        studentType: student.student_type
      },
      token
    });
  } catch (error) {
    logger.error('Registration error:', error.message);
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => err.message).join(', ');
      return res.status(400).json({ error: `Validation error: ${validationErrors}` });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Login (Enhanced for flowchart)
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    // Find user with student profile
    const user = await User.findOne({
      where: { email },
      include: [{
        model: Student,
        as: 'student'
      }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if account is active
    if (!user.is_active) {
      return res.status(401).json({ error: 'Account is deactivated. Please contact administrator.' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await user.update({ last_login: new Date() });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        studentNumber: user.student?.student_number,
        firstName: user.student?.first_name,
        lastName: user.student?.last_name,
        email: user.email,
        role: user.role,
        studentType: user.student?.student_type
      },
      token
    });
  } catch (error) {
    logger.error('Login error:', error.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Student,
        as: 'student'
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        student: user.student
      }
    });
  } catch (error) {
    logger.error('Get profile error:', error.message);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('phoneNumber').optional(),
  body('dateOfBirth').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { firstName, lastName, phoneNumber, dateOfBirth } = req.body;

    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Student,
        as: 'student'
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update student profile
    if (user.student) {
      await user.student.update({
        first_name: firstName || user.student.first_name,
        last_name: lastName || user.student.last_name,
        phone_number: phoneNumber || user.student.phone_number,
        date_of_birth: dateOfBirth || user.student.date_of_birth
      });
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        student: user.student
      }
    });
  } catch (error) {
    logger.error('Update profile error:', error.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/change-password', auth, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await user.update({ password: hashedPassword });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    logger.error('Change password error:', error.message);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Get enrollment status for student
router.get('/enrollment-status', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Student,
        as: 'student',
        include: [{
          model: require('../models/Enrollment'),
          as: 'enrollments',
          include: [{
            model: require('../models/Course'),
            as: 'course'
          }]
        }]
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      enrollments: user.student?.enrollments || []
    });
  } catch (error) {
    logger.error('Get enrollment status error:', error.message);
    res.status(500).json({ error: 'Failed to get enrollment status' });
  }
});

// Test endpoint to check database status
router.get('/test', async (req, res) => {
  try {
    // Test database connection
    await sequelize.authenticate();
    
    // Check if tables exist
    const tables = await sequelize.showAllSchemas();
    
    res.json({
      status: 'Database connected',
      tables: tables,
      message: 'Database is working properly'
    });
  } catch (error) {
    logger.error('Database test error:', error.message);
    res.status(500).json({
      error: 'Database connection failed',
      message: error.message
    });
  }
});

module.exports = router; 