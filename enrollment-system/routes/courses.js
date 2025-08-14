const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const { Course } = require('../models');

const router = express.Router();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, department, semester, academicYear } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (department) whereClause.department = department;
    if (semester) whereClause.semester = semester;
    if (academicYear) whereClause.academic_year = academicYear;

    const courses = await Course.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      courses: courses.rows,
      total: courses.count,
      currentPage: parseInt(page),
      totalPages: Math.ceil(courses.count / limit)
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to get courses' });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to get course' });
  }
});

// Create course (admin/registrar only)
router.post('/', auth, authorize(['admin', 'registrar']), [
  body('code').notEmpty().withMessage('Course code is required'),
  body('name').notEmpty().withMessage('Course name is required'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('duration').optional().isString().withMessage('Duration must be a string'),
  body('units').optional().isInt({ min: 1 }).withMessage('Units must be a positive integer'),
  body('department').optional().isString().withMessage('Department must be a string'),
  body('semester').optional().isString().withMessage('Semester must be a string'),
  body('academicYear').optional().isString().withMessage('Academic year must be a string'),
  body('maxEnrollment').optional().isInt({ min: 1 }).withMessage('Max enrollment must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const courseData = req.body;

    // Check if course code already exists
    const existingCourse = await Course.findOne({
      where: { code: courseData.code }
    });

    if (existingCourse) {
      return res.status(400).json({ error: 'Course code already exists' });
    }

    const course = await Course.create(courseData);

    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update course (admin/registrar only)
router.put('/:id', auth, authorize(['admin', 'registrar']), [
  body('code').optional().notEmpty().withMessage('Course code cannot be empty'),
  body('name').optional().notEmpty().withMessage('Course name cannot be empty'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('duration').optional().isString().withMessage('Duration must be a string'),
  body('units').optional().isInt({ min: 1 }).withMessage('Units must be a positive integer'),
  body('department').optional().isString().withMessage('Department must be a string'),
  body('semester').optional().isString().withMessage('Semester must be a string'),
  body('academicYear').optional().isString().withMessage('Academic year must be a string'),
  body('maxEnrollment').optional().isInt({ min: 1 }).withMessage('Max enrollment must be a positive integer'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { id } = req.params;
    const updateData = req.body;

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if course code already exists (if updating code)
    if (updateData.code && updateData.code !== course.code) {
      const existingCourse = await Course.findOne({
        where: { code: updateData.code }
      });

      if (existingCourse) {
        return res.status(400).json({ error: 'Course code already exists' });
      }
    }

    await course.update(updateData);

    res.json({
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete course (admin/registrar only)
router.delete('/:id', auth, authorize(['admin', 'registrar']), async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if course has enrollments
    const enrollmentCount = await course.countEnrollments();
    if (enrollmentCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete course with existing enrollments',
        enrollmentCount 
      });
    }

    await course.destroy();

    res.json({
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Get course statistics
router.get('/:id/statistics', auth, authorize(['admin', 'registrar']), async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id, {
      include: [{
        model: require('../models/Enrollment'),
        as: 'enrollments',
        attributes: ['id', 'status', 'createdAt']
      }]
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const totalEnrollments = course.enrollments.length;
    const pendingEnrollments = course.enrollments.filter(e => e.status === 'pending').length;
    const approvedEnrollments = course.enrollments.filter(e => e.status === 'approved').length;
    const enrolledStudents = course.enrollments.filter(e => e.status === 'enrolled').length;

    res.json({
      course: {
        id: course.id,
        code: course.code,
        name: course.name
      },
      statistics: {
        totalEnrollments,
        pendingEnrollments,
        approvedEnrollments,
        enrolledStudents,
        maxEnrollment: course.max_enrollment,
        currentEnrollment: course.current_enrollment
      }
    });
  } catch (error) {
    console.error('Get course statistics error:', error);
    res.status(500).json({ error: 'Failed to get course statistics' });
  }
});

module.exports = router; 