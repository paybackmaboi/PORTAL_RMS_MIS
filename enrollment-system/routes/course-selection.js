const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Subject = require('../models/Subject');

// Get all available programs/courses
router.get('/programs', async (req, res) => {
  try {
    const programs = await Course.findAll({
      where: { status: 'active' },
      attributes: ['id', 'code', 'name', 'description', 'total_units', 'duration_years']
    });
    
    res.json({
      success: true,
      data: programs
    });
  } catch (error) {
    console.error('Error fetching programs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch programs',
      error: error.message
    });
  }
});

// Get subjects by program, year level, and semester
router.get('/subjects/:programCode/:yearLevel/:semester', async (req, res) => {
  try {
    const { programCode, yearLevel, semester } = req.params;
    
    // Validate program exists
    const program = await Course.findOne({
      where: { code: programCode, status: 'active' }
    });
    
    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Program not found'
      });
    }
    
    // Get subjects for the specified year and semester
    const subjects = await Subject.findAll({
      where: {
        year_level: yearLevel,
        semester: semester,
        status: 'active'
      },
      attributes: [
        'id', 'code', 'name', 'description', 'units', 
        'subject_type', 'prerequisites', 'co_requisites', 'hours_per_week'
      ],
      order: [['code', 'ASC']]
    });
    
    // Calculate total units for this semester
    const totalUnits = subjects.reduce((sum, subject) => sum + parseFloat(subject.units), 0);
    
    res.json({
      success: true,
      data: {
        program: {
          code: program.code,
          name: program.name,
          total_units: program.total_units
        },
        year_level: yearLevel,
        semester: semester,
        subjects: subjects,
        semester_summary: {
          total_subjects: subjects.length,
          total_units: totalUnits
        }
      }
    });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subjects',
      error: error.message
    });
  }
});

// Get available year levels for a program
router.get('/year-levels/:programCode', async (req, res) => {
  try {
    const { programCode } = req.params;
    
    // Validate program exists
    const program = await Course.findOne({
      where: { code: programCode, status: 'active' }
    });
    
    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Program not found'
      });
    }
    
    // Get unique year levels from subjects
    const yearLevels = await Subject.findAll({
      attributes: ['year_level'],
      where: { status: 'active' },
      group: ['year_level'],
      order: [['year_level', 'ASC']]
    });
    
    const availableYears = yearLevels.map(yl => yl.year_level);
    
    res.json({
      success: true,
      data: {
        program: {
          code: program.code,
          name: program.name
        },
        available_year_levels: availableYears
      }
    });
  } catch (error) {
    console.error('Error fetching year levels:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch year levels',
      error: error.message
    });
  }
});

// Get available semesters for a program and year level
router.get('/semesters/:programCode/:yearLevel', async (req, res) => {
  try {
    const { programCode, yearLevel } = req.params;
    
    // Validate program exists
    const program = await Course.findOne({
      where: { code: programCode, status: 'active' }
    });
    
    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Program not found'
      });
    }
    
    // Get unique semesters for the specified year level
    const semesters = await Subject.findAll({
      attributes: ['semester'],
      where: { 
        year_level: yearLevel,
        status: 'active' 
      },
      group: ['semester'],
      order: [['semester', 'ASC']]
    });
    
    const availableSemesters = semesters.map(s => s.semester);
    
    res.json({
      success: true,
      data: {
        program: {
          code: program.code,
          name: program.name
        },
        year_level: yearLevel,
        available_semesters: availableSemesters
      }
    });
  } catch (error) {
    console.error('Error fetching semesters:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch semesters',
      error: error.message
    });
  }
});

// Get curriculum overview for a program
router.get('/curriculum/:programCode', async (req, res) => {
  try {
    const { programCode } = req.params;
    
    // Validate program exists
    const program = await Course.findOne({
      where: { code: programCode, status: 'active' }
    });
    
    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Program not found'
      });
    }
    
    // Get all subjects grouped by year and semester
    const subjects = await Subject.findAll({
      where: { status: 'active' },
      attributes: [
        'id', 'code', 'name', 'units', 'year_level', 'semester', 
        'subject_type', 'prerequisites'
      ],
      order: [
        ['year_level', 'ASC'],
        ['semester', 'ASC'],
        ['code', 'ASC']
      ]
    });
    
    // Group subjects by year and semester
    const curriculum = {};
    subjects.forEach(subject => {
      if (!curriculum[subject.year_level]) {
        curriculum[subject.year_level] = {};
      }
      if (!curriculum[subject.year_level][subject.semester]) {
        curriculum[subject.year_level][subject.semester] = [];
      }
      curriculum[subject.year_level][subject.semester].push(subject);
    });
    
    // Calculate totals for each year
    const yearTotals = {};
    Object.keys(curriculum).forEach(year => {
      yearTotals[year] = {
        total_subjects: 0,
        total_units: 0
      };
      
      Object.keys(curriculum[year]).forEach(semester => {
        const semesterSubjects = curriculum[year][semester];
        yearTotals[year].total_subjects += semesterSubjects.length;
        yearTotals[year].total_units += semesterSubjects.reduce((sum, s) => sum + parseFloat(s.units), 0);
      });
    });
    
    res.json({
      success: true,
      data: {
        program: {
          code: program.code,
          name: program.name,
          total_units: program.total_units,
          duration_years: program.duration_years
        },
        curriculum: curriculum,
        year_totals: yearTotals
      }
    });
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch curriculum',
      error: error.message
    });
  }
});

module.exports = router;
