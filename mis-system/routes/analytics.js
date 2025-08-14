const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const Report = require('../models/Report');
const { Op, Sequelize } = require('sequelize');
const { sequelize } = require('../database-config');

const router = express.Router();

// Get enrollment analytics
router.get('/enrollment', [auth, authorize('admin', 'registrar')], async (req, res) => {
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

    // Get enrollment data by month
    const enrollmentData = await User.findAll({
      where: {
        role: 'student',
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: [
        [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'month'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['month'],
      order: [['month', 'ASC']]
    });

    // Get total students
    const totalStudents = await User.count({ where: { role: 'student' } });

    // Get new students in period
    const newStudents = await User.count({
      where: {
        role: 'student',
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    // Mock course enrollment data (will be integrated with enrollment system)
    const courseEnrollmentData = [
      { course: 'Computer Science', enrolled: 150, capacity: 200 },
      { course: 'Mathematics', enrolled: 120, capacity: 150 },
      { course: 'Physics', enrolled: 80, capacity: 100 },
      { course: 'Chemistry', enrolled: 95, capacity: 120 },
      { course: 'Biology', enrolled: 110, capacity: 130 }
    ];

    res.json({
      period,
      overview: {
        totalStudents,
        newStudents,
        growthRate: ((newStudents / totalStudents) * 100).toFixed(2)
      },
      enrollmentTrends: enrollmentData,
      courseEnrollment: courseEnrollmentData
    });
  } catch (error) {
    console.error('Enrollment analytics error:', error);
    res.status(500).json({ error: 'Failed to get enrollment analytics' });
  }
});

// Get faculty analytics
router.get('/faculty', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { period = 'year' } = req.query;
    
    // Get time period
    let startDate;
    const endDate = new Date();
    
    switch (period) {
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
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    }

    // Get faculty statistics
    const totalFaculty = await Faculty.count();
    const activeFaculty = await Faculty.count({ where: { status: 'active' } });
    const newFaculty = await Faculty.count({
      where: {
        hire_date: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    // Get faculty by position
    const facultyByPosition = await Faculty.findAll({
      attributes: [
        'position',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      where: { status: 'active' },
      group: ['position']
    });

    // Get faculty by department
    const facultyByDepartment = await Faculty.findAll({
      attributes: [
        'department_id',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      include: [{
        model: Department,
        as: 'department',
        attributes: ['name']
      }],
      where: { status: 'active' },
      group: ['department_id']
    });

    // Get salary statistics
    const salaryStats = await Faculty.findAll({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('salary')), 'averageSalary'],
        [sequelize.fn('MIN', sequelize.col('salary')), 'minSalary'],
        [sequelize.fn('MAX', sequelize.col('salary')), 'maxSalary']
      ],
      where: { status: 'active' }
    });

    res.json({
      period,
      overview: {
        totalFaculty,
        activeFaculty,
        newFaculty,
        averageSalary: salaryStats[0]?.dataValues?.averageSalary || 0
      },
      facultyByPosition,
      facultyByDepartment,
      salaryStatistics: salaryStats[0]?.dataValues || {}
    });
  } catch (error) {
    console.error('Faculty analytics error:', error);
    res.status(500).json({ error: 'Failed to get faculty analytics' });
  }
});

// Get department analytics
router.get('/departments', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const departments = await Department.findAll({
      where: { status: 'active' },
      include: [{
        model: Faculty,
        as: 'faculty',
        where: { status: 'active' },
        required: false
      }]
    });

    // Calculate department statistics
    const departmentStats = departments.map(dept => ({
      id: dept.id,
      name: dept.name,
      facultyCount: dept.faculty?.length || 0,
      studentCount: dept.student_count,
      budget: dept.budget,
      budgetUtilization: 0.75, // Mock data
      averageSalary: dept.faculty?.length > 0 
        ? dept.faculty.reduce((sum, faculty) => sum + parseFloat(faculty.salary), 0) / dept.faculty.length
        : 0
    }));

    // Get budget overview
    const totalBudget = departments.reduce((sum, dept) => sum + parseFloat(dept.budget), 0);
    const totalSpent = totalBudget * 0.75; // Mock data

    // Get department performance metrics
    const performanceMetrics = departments.map(dept => ({
      name: dept.name,
      efficiency: Math.random() * 100, // Mock efficiency score
      productivity: Math.random() * 100, // Mock productivity score
      satisfaction: Math.random() * 100 // Mock satisfaction score
    }));

    res.json({
      departments: departmentStats,
      budgetOverview: {
        totalBudget,
        totalSpent,
        remainingBudget: totalBudget - totalSpent,
        utilizationRate: (totalSpent / totalBudget * 100).toFixed(2)
      },
      performanceMetrics
    });
  } catch (error) {
    console.error('Department analytics error:', error);
    res.status(500).json({ error: 'Failed to get department analytics' });
  }
});

// Get financial analytics
router.get('/financial', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { period = 'year' } = req.query;
    
    // Get time period
    let startDate;
    const endDate = new Date();
    
    switch (period) {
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
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    }

    // Get department budgets
    const departments = await Department.findAll({
      where: { status: 'active' },
      attributes: ['id', 'name', 'budget']
    });

    // Mock financial data (in real implementation, this would come from financial system)
    const revenueData = [
      { month: 'Jan', revenue: 250000, expenses: 200000 },
      { month: 'Feb', revenue: 280000, expenses: 220000 },
      { month: 'Mar', revenue: 300000, expenses: 240000 },
      { month: 'Apr', revenue: 320000, expenses: 260000 },
      { month: 'May', revenue: 350000, expenses: 280000 },
      { month: 'Jun', revenue: 380000, expenses: 300000 }
    ];

    const expenseBreakdown = [
      { category: 'Faculty Salaries', amount: 1200000, percentage: 40 },
      { category: 'Administrative', amount: 600000, percentage: 20 },
      { category: 'Facilities', amount: 450000, percentage: 15 },
      { category: 'Technology', amount: 300000, percentage: 10 },
      { category: 'Other', amount: 450000, percentage: 15 }
    ];

    const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
    const totalExpenses = revenueData.reduce((sum, item) => sum + item.expenses, 0);
    const netIncome = totalRevenue - totalExpenses;

    res.json({
      period,
      overview: {
        totalRevenue,
        totalExpenses,
        netIncome,
        profitMargin: ((netIncome / totalRevenue) * 100).toFixed(2)
      },
      revenueData,
      expenseBreakdown,
      departmentBudgets: departments.map(dept => ({
        name: dept.name,
        budget: dept.budget,
        spent: dept.budget * 0.75, // Mock spent amount
        remaining: dept.budget * 0.25
      }))
    });
  } catch (error) {
    console.error('Financial analytics error:', error);
    res.status(500).json({ error: 'Failed to get financial analytics' });
  }
});

// Get academic performance analytics
router.get('/academic', [auth, authorize('admin', 'registrar', 'faculty')], async (req, res) => {
  try {
    // Mock academic performance data (will be integrated with grading system)
    const gradeDistribution = [
      { grade: 'A', count: 150, percentage: 25 },
      { grade: 'B', count: 200, percentage: 33 },
      { grade: 'C', count: 180, percentage: 30 },
      { grade: 'D', count: 50, percentage: 8 },
      { grade: 'F', count: 20, percentage: 4 }
    ];

    const coursePerformance = [
      { course: 'Computer Science', averageGrade: 85.5, passRate: 92 },
      { course: 'Mathematics', averageGrade: 78.2, passRate: 88 },
      { course: 'Physics', averageGrade: 82.1, passRate: 90 },
      { course: 'Chemistry', averageGrade: 79.8, passRate: 85 },
      { course: 'Biology', averageGrade: 81.3, passRate: 87 }
    ];

    const semesterTrends = [
      { semester: 'Fall 2023', averageGPA: 3.2, enrollment: 1200 },
      { semester: 'Spring 2024', averageGPA: 3.3, enrollment: 1250 },
      { semester: 'Summer 2024', averageGPA: 3.1, enrollment: 800 },
      { semester: 'Fall 2024', averageGPA: 3.4, enrollment: 1300 }
    ];

    const retentionRates = [
      { year: '2020', rate: 85 },
      { year: '2021', rate: 87 },
      { year: '2022', rate: 89 },
      { year: '2023', rate: 91 },
      { year: '2024', rate: 93 }
    ];

    res.json({
      gradeDistribution,
      coursePerformance,
      semesterTrends,
      retentionRates,
      summary: {
        averageGPA: 3.25,
        overallPassRate: 88.5,
        totalStudents: 600,
        totalCourses: 25
      }
    });
  } catch (error) {
    console.error('Academic analytics error:', error);
    res.status(500).json({ error: 'Failed to get academic analytics' });
  }
});

// Get system usage analytics
router.get('/system-usage', [auth, authorize('admin', 'registrar')], async (req, res) => {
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
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get report generation statistics
    const reportsGenerated = await Report.count({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    const reportsByType = await Report.findAll({
      where: {
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['type']
    });

    // Mock system usage data
    const userActivity = [
      { day: 'Mon', activeUsers: 150, reportsGenerated: 25 },
      { day: 'Tue', activeUsers: 180, reportsGenerated: 30 },
      { day: 'Wed', activeUsers: 200, reportsGenerated: 35 },
      { day: 'Thu', activeUsers: 175, reportsGenerated: 28 },
      { day: 'Fri', activeUsers: 160, reportsGenerated: 22 },
      { day: 'Sat', activeUsers: 80, reportsGenerated: 10 },
      { day: 'Sun', activeUsers: 60, reportsGenerated: 5 }
    ];

    const systemPerformance = {
      averageResponseTime: 250, // ms
      uptime: 99.8, // percentage
      totalRequests: 15000,
      errorRate: 0.2 // percentage
    };

    res.json({
      period,
      overview: {
        totalReports: reportsGenerated,
        averageDailyUsers: 143,
        systemUptime: systemPerformance.uptime
      },
      reportsByType,
      userActivity,
      systemPerformance
    });
  } catch (error) {
    console.error('System usage analytics error:', error);
    res.status(500).json({ error: 'Failed to get system usage analytics' });
  }
});

module.exports = router; 