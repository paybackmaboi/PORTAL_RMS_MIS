const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const User = require('../models/User');
const Report = require('../models/Report');
const { Op } = require('sequelize');

const router = express.Router();

// Get all departments
router.get('/departments', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { department_code: { [Op.like]: `%${search}%` } }
      ];
    }
    if (status) whereClause.status = status;

    const departments = await Department.findAndCountAll({
      where: whereClause,
      include: [{
        model: Faculty,
        as: 'faculty',
        where: { status: 'active' },
        required: false
      }],
      order: [['name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      departments: departments.rows,
      total: departments.count,
      totalPages: Math.ceil(departments.count / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'Failed to get departments' });
  }
});

// Create new department
router.post('/departments', [
  auth,
  authorize('admin'),
  body('department_code').isLength({ min: 2, max: 10 }).withMessage('Department code must be 2-10 characters'),
  body('name').notEmpty().withMessage('Department name is required'),
  body('head_of_department').optional().notEmpty().withMessage('Head of department cannot be empty'),
  body('contact_email').optional().isEmail().withMessage('Valid email required'),
  body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      department_code,
      name,
      description,
      head_of_department,
      contact_email,
      contact_phone,
      location,
      budget,
      established_date
    } = req.body;

    // Check if department code already exists
    const existingDepartment = await Department.findOne({ where: { department_code } });
    if (existingDepartment) {
      return res.status(400).json({ error: 'Department code already exists' });
    }

    const department = await Department.create({
      department_code,
      name,
      description,
      head_of_department,
      contact_email,
      contact_phone,
      location,
      budget: budget || 0,
      established_date: established_date || new Date()
    });

    res.status(201).json({
      message: 'Department created successfully',
      department
    });
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ error: 'Failed to create department' });
  }
});

// Update department
router.put('/departments/:departmentId', [
  auth,
  authorize('admin'),
  body('name').optional().notEmpty().withMessage('Department name cannot be empty'),
  body('contact_email').optional().isEmail().withMessage('Valid email required'),
  body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { departmentId } = req.params;
    const {
      name,
      description,
      head_of_department,
      contact_email,
      contact_phone,
      location,
      budget,
      status
    } = req.body;

    const department = await Department.findByPk(departmentId);

    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    await department.update({
      name: name || department.name,
      description: description || department.description,
      head_of_department: head_of_department || department.head_of_department,
      contact_email: contact_email || department.contact_email,
      contact_phone: contact_phone || department.contact_phone,
      location: location || department.location,
      budget: budget || department.budget,
      status: status || department.status
    });

    res.json({
      message: 'Department updated successfully',
      department
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ error: 'Failed to update department' });
  }
});

// Get all faculty
router.get('/faculty', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { page = 1, limit = 10, search, department_id, position, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    if (department_id) whereClause.department_id = department_id;
    if (position) whereClause.position = position;
    if (status) whereClause.status = status;

    const faculty = await Faculty.findAndCountAll({
      where: whereClause,
      include: [{
        model: Department,
        as: 'department',
        attributes: ['id', 'name']
      }],
      order: [['last_name', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      faculty: faculty.rows,
      total: faculty.count,
      totalPages: Math.ceil(faculty.count / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({ error: 'Failed to get faculty' });
  }
});

// Create new faculty
router.post('/faculty', [
  auth,
  authorize('admin'),
  body('faculty_id').isLength({ min: 3, max: 20 }).withMessage('Faculty ID must be 3-20 characters'),
  body('first_name').notEmpty().withMessage('First name is required'),
  body('last_name').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('department_id').isInt({ min: 1 }).withMessage('Valid department ID is required'),
  body('position').isIn(['professor', 'associate_professor', 'assistant_professor', 'lecturer', 'instructor']).withMessage('Invalid position'),
  body('hire_date').isISO8601().withMessage('Valid hire date is required'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      faculty_id,
      first_name,
      last_name,
      email,
      phone,
      department_id,
      position,
      qualification,
      specialization,
      hire_date,
      salary,
      office_location,
      office_hours,
      research_interests,
      publications
    } = req.body;

    // Check if faculty ID already exists
    const existingFaculty = await Faculty.findOne({ where: { faculty_id } });
    if (existingFaculty) {
      return res.status(400).json({ error: 'Faculty ID already exists' });
    }

    // Check if email already exists
    const existingEmail = await Faculty.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Verify department exists
    const department = await Department.findByPk(department_id);
    if (!department) {
      return res.status(400).json({ error: 'Department not found' });
    }

    const faculty = await Faculty.create({
      faculty_id,
      first_name,
      last_name,
      email,
      phone,
      department_id,
      position,
      qualification,
      specialization,
      hire_date,
      salary,
      office_location,
      office_hours,
      research_interests,
      publications
    });

    res.status(201).json({
      message: 'Faculty created successfully',
      faculty
    });
  } catch (error) {
    console.error('Create faculty error:', error);
    res.status(500).json({ error: 'Failed to create faculty' });
  }
});

// Update faculty
router.put('/faculty/:facultyId', [
  auth,
  authorize('admin'),
  body('first_name').optional().notEmpty().withMessage('First name cannot be empty'),
  body('last_name').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email required'),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { facultyId } = req.params;
    const {
      first_name,
      last_name,
      email,
      phone,
      department_id,
      position,
      qualification,
      specialization,
      salary,
      status,
      office_location,
      office_hours,
      research_interests,
      publications
    } = req.body;

    const faculty = await Faculty.findByPk(facultyId);

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    await faculty.update({
      first_name: first_name || faculty.first_name,
      last_name: last_name || faculty.last_name,
      email: email || faculty.email,
      phone: phone || faculty.phone,
      department_id: department_id || faculty.department_id,
      position: position || faculty.position,
      qualification: qualification || faculty.qualification,
      specialization: specialization || faculty.specialization,
      salary: salary || faculty.salary,
      status: status || faculty.status,
      office_location: office_location || faculty.office_location,
      office_hours: office_hours || faculty.office_hours,
      research_interests: research_interests || faculty.research_interests,
      publications: publications || faculty.publications
    });

    res.json({
      message: 'Faculty updated successfully',
      faculty
    });
  } catch (error) {
    console.error('Update faculty error:', error);
    res.status(500).json({ error: 'Failed to update faculty' });
  }
});

// Get system statistics
router.get('/statistics', [auth, authorize('admin')], async (req, res) => {
  try {
    const totalStudents = await User.count({ where: { role: 'student' } });
    const totalFaculty = await Faculty.count();
    const totalDepartments = await Department.count();
    const totalReports = await Report.count();

    const activeFaculty = await Faculty.count({ where: { status: 'active' } });
    const activeDepartments = await Department.count({ where: { status: 'active' } });
    const completedReports = await Report.count({ where: { status: 'completed' } });

    // Get recent activities
    const recentFaculty = await Faculty.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    const recentDepartments = await Department.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json({
      overview: {
        totalStudents,
        totalFaculty,
        totalDepartments,
        totalReports
      },
      active: {
        activeFaculty,
        activeDepartments,
        completedReports
      },
      recent: {
        faculty: recentFaculty,
        departments: recentDepartments
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
});

// Bulk operations
router.post('/bulk-operations', [auth, authorize('admin')], async (req, res) => {
  try {
    const { operation, data } = req.body;

    switch (operation) {
      case 'import_departments':
        // Import departments from CSV/JSON
        const departmentResults = await Promise.all(
          data.map(async (dept) => {
            try {
              return await Department.create(dept);
            } catch (error) {
              return { error: error.message, data: dept };
            }
          })
        );
        res.json({ message: 'Bulk import completed', results: departmentResults });
        break;

      case 'import_faculty':
        // Import faculty from CSV/JSON
        const facultyResults = await Promise.all(
          data.map(async (faculty) => {
            try {
              return await Faculty.create(faculty);
            } catch (error) {
              return { error: error.message, data: faculty };
            }
          })
        );
        res.json({ message: 'Bulk import completed', results: facultyResults });
        break;

      default:
        res.status(400).json({ error: 'Invalid operation' });
    }
  } catch (error) {
    console.error('Bulk operations error:', error);
    res.status(500).json({ error: 'Failed to perform bulk operations' });
  }
});

module.exports = router; 