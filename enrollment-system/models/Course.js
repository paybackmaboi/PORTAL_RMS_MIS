const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  program_type: {
    type: DataTypes.ENUM('BSIT', 'BSCS', 'BSIS', 'Other'),
    allowNull: false,
    defaultValue: 'BSIT'
  },
  total_units: {
    type: DataTypes.DECIMAL(5, 1),
    allowNull: false,
    defaultValue: 0.0
  },
  duration_years: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 4
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active'
  },
  academic_year: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: '2024-2025'
  },
  semester: {
    type: DataTypes.ENUM('1st', '2nd', 'Summer'),
    allowNull: false,
    defaultValue: '1st'
  },
  max_enrollment: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  current_enrollment: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'courses',
  timestamps: true
});

module.exports = Course;
