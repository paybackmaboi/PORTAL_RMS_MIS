const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const Report = require('../models/Report');
const { Op } = require('sequelize');

const router = express.Router();

// Get dashboard overview (admin, registrar)
router.get('/overview', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    // Get basic counts
    const totalStudents = await User.count({ where: { role: 'student' } });
    const totalFaculty = await Faculty.count({ where: { status: 'active' } });
    const totalDepartments = await Department.count({ where: { status: 'active' } });
    const totalReports = await Report.count();

    // Get recent activities
    const recentReports = await Report.findAll({
      where: {
        createdAt: {
          [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      },
      include: [{
        model: User,
        as: 'generator',
        attributes: ['first_name', 'last_name']
      }],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    // Get department statistics
    const departmentStats = await Department.findAll({
      attributes: [
        'id',
        'name',
        'student_count',
        'faculty_count',
        'budget'
      ],
      where: { status: 'active' },
      order: [['student_count', 'DESC']],
      limit: 5
    });

    // Get enrollment trends (mock data for now - will be integrated with enrollment system)
    const enrollmentTrends = [
      { month: 'Jan', count: 120 },
      { month: 'Feb', count: 135 },
      { month: 'Mar', count: 142 },
      { month: 'Apr', count: 138 },
      { month: 'May', count: 150 },
      { month: 'Jun', count: 165 }
    ];

    // Get financial overview (mock data)
    const financialOverview = {
      totalBudget: 2500000,
      spentBudget: 1800000,
      remainingBudget: 700000,
      departmentBudgets: departmentStats.map(dept => ({
        name: dept.name,
        budget: dept.budget,
        spent: dept.budget * 0.7 // Mock spent amount
      }))
    };

    res.json({
      overview: {
        totalStudents,
        totalFaculty,
        totalDepartments,
        totalReports
      },
      recentActivities: {
        reports: recentReports
      },
      departmentStats,
      enrollmentTrends,
      financialOverview
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({ error: 'Failed to get dashboard overview' });
  }
});

// Get department dashboard (department head)
router.get('/department/:departmentId', [auth, authorize('admin', 'registrar', 'faculty')], async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const department = await Department.findByPk(departmentId, {
      include: [{
        model: Faculty,
        as: 'faculty',
        where: { status: 'active' },
        required: false
      }]
    });

    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    // Get department-specific statistics
    const facultyCount = await Faculty.count({
      where: { 
        department_id: departmentId,
        status: 'active'
      }
    });

    const studentCount = await User.count({
      where: { 
        role: 'student',
        // This would be filtered by department in a real implementation
      }
    });

    // Get recent reports for this department
    const recentReports = await Report.findAll({
      where: {
        type: 'department',
        // Add department-specific filtering when implemented
      },
      include: [{
        model: User,
        as: 'generator',
        attributes: ['first_name', 'last_name']
      }],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json({
      department,
      statistics: {
        facultyCount,
        studentCount,
        budget: department.budget,
        budgetUtilization: 0.75 // Mock data
      },
      recentReports
    });
  } catch (error) {
    console.error('Department dashboard error:', error);
    res.status(500).json({ error: 'Failed to get department dashboard' });
  }
});

// Get faculty dashboard
router.get('/faculty', [auth, authorize('faculty')], async (req, res) => {
  try {
    const faculty = await Faculty.findOne({
      where: { email: req.user.email },
      include: [{
        model: Department,
        as: 'department'
      }]
    });

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty profile not found' });
    }

    // Get faculty-specific reports
    const facultyReports = await Report.findAll({
      where: {
        generated_by: req.user.id
      },
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Mock course data (will be integrated with scheduling system)
    const courses = [
      { id: 1, name: 'Introduction to Computer Science', students: 25, status: 'active' },
      { id: 2, name: 'Data Structures', students: 20, status: 'active' },
      { id: 3, name: 'Advanced Programming', students: 18, status: 'active' }
    ];

    res.json({
      faculty,
      statistics: {
        totalCourses: courses.length,
        totalStudents: courses.reduce((sum, course) => sum + course.students, 0),
        reportsGenerated: facultyReports.length
      },
      courses,
      recentReports: facultyReports
    });
  } catch (error) {
    console.error('Faculty dashboard error:', error);
    res.status(500).json({ error: 'Failed to get faculty dashboard' });
  }
});

// Get analytics data
router.get('/analytics', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Get time period
    let startDate;
    const endDate = new Date();
    
    switch (period) {
      case 'week':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get analytics data
    const newStudents = await User.count({
      where: {
        role: 'student',
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    const newFaculty = await Faculty.count({
      where: {
        hire_date: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    const reportsGenerated = await Report.count({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    // Get department growth
    const departmentGrowth = await Department.findAll({
      attributes: [
        'name',
        'student_count',
        'faculty_count',
        'budget'
      ],
      where: { status: 'active' },
      order: [['student_count', 'DESC']]
    });

    res.json({
      period,
      analytics: {
        newStudents,
        newFaculty,
        reportsGenerated,
        departmentGrowth
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics data' });
  }
});

module.exports = router; 