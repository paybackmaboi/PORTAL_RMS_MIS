const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Report = require('../models/Report');
const User = require('../models/User');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const { Op, sequelize } = require('sequelize');

const router = express.Router();

// Get all reports (admin, registrar)
router.get('/', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const reports = await Report.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'generator',
        attributes: ['first_name', 'last_name']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      reports: reports.rows,
      total: reports.count,
      totalPages: Math.ceil(reports.count / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Failed to get reports' });
  }
});

// Get user's reports
router.get('/my-reports', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const reports = await Report.findAndCountAll({
      where: { generated_by: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      reports: reports.rows,
      total: reports.count,
      totalPages: Math.ceil(reports.count / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({ error: 'Failed to get reports' });
  }
});

// Get single report
router.get('/:reportId', auth, async (req, res) => {
  try {
    const { reportId } = req.params;

    const report = await Report.findByPk(reportId, {
      include: [{
        model: User,
        as: 'generator',
        attributes: ['first_name', 'last_name']
      }]
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check access permissions
    if (report.generated_by !== req.user.id && !['admin', 'registrar'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ report });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to get report' });
  }
});

// Create new report
router.post('/', [
  auth,
  authorize('admin', 'registrar', 'faculty'),
  body('title').notEmpty().withMessage('Title is required'),
  body('type').isIn(['enrollment', 'academic', 'financial', 'faculty', 'student', 'department', 'custom']).withMessage('Invalid report type'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, type, category, parameters, access_level, recipients } = req.body;

    // Generate unique report code
    const reportCode = `RPT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const report = await Report.create({
      report_code: reportCode,
      title,
      description,
      type,
      category,
      parameters,
      generated_by: req.user.id,
      access_level: access_level || 'restricted',
      recipients,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Report created successfully',
      report
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// Update report
router.put('/:reportId', [
  auth,
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().isLength({ max: 1000 }).withMessage('Description too long'),
  body('access_level').optional().isIn(['public', 'department', 'admin', 'restricted']).withMessage('Invalid access level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { reportId } = req.params;
    const { title, description, parameters, access_level, recipients } = req.body;

    const report = await Report.findByPk(reportId);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check permissions
    if (report.generated_by !== req.user.id && !['admin', 'registrar'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await report.update({
      title: title || report.title,
      description: description || report.description,
      parameters: parameters || report.parameters,
      access_level: access_level || report.access_level,
      recipients: recipients || report.recipients
    });

    res.json({
      message: 'Report updated successfully',
      report
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

// Delete report
router.delete('/:reportId', auth, async (req, res) => {
  try {
    const { reportId } = req.params;

    const report = await Report.findByPk(reportId);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check permissions
    if (report.generated_by !== req.user.id && !['admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await report.destroy();

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// Generate report (mock implementation)
router.post('/:reportId/generate', auth, async (req, res) => {
  try {
    const { reportId } = req.params;
    const { parameters } = req.body;

    const report = await Report.findByPk(reportId);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Check permissions
    if (report.generated_by !== req.user.id && !['admin', 'registrar'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update report status to generating
    await report.update({
      status: 'generating',
      parameters: parameters || report.parameters
    });

    // Simulate report generation (in real implementation, this would be a background job)
    setTimeout(async () => {
      try {
        await report.update({
          status: 'completed',
          generation_date: new Date(),
          file_path: `/reports/${report.report_code}.pdf`,
          file_size: 1024000, // Mock file size
          file_type: 'pdf'
        });
      } catch (error) {
        console.error('Report generation error:', error);
        await report.update({ status: 'failed' });
      }
    }, 2000);

    res.json({
      message: 'Report generation started',
      report: {
        id: report.id,
        status: 'generating'
      }
    });
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// Get report statistics
router.get('/statistics/overview', [auth, authorize('admin', 'registrar')], async (req, res) => {
  try {
    const totalReports = await Report.count();
    const completedReports = await Report.count({ where: { status: 'completed' } });
    const pendingReports = await Report.count({ where: { status: 'pending' } });
    const failedReports = await Report.count({ where: { status: 'failed' } });

    // Get reports by type
    const reportsByType = await Report.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['type']
    });

    // Get recent reports
    const recentReports = await Report.findAll({
      where: {
        createdAt: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json({
      overview: {
        totalReports,
        completedReports,
        pendingReports,
        failedReports
      },
      reportsByType,
      recentReports
    });
  } catch (error) {
    console.error('Report statistics error:', error);
    res.status(500).json({ error: 'Failed to get report statistics' });
  }
});

module.exports = router; 