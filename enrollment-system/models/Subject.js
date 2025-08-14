const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const Subject = sequelize.define('Subject', {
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
  units: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: false,
    defaultValue: 3.0
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  year_level: {
    type: DataTypes.ENUM('1st', '2nd', '3rd', '4th'),
    allowNull: false
  },
  semester: {
    type: DataTypes.ENUM('1st', '2nd', 'Summer'),
    allowNull: false
  },
  subject_type: {
    type: DataTypes.ENUM('Lecture', 'Laboratory', 'Lecture-Laboratory', 'Thesis', 'Practicum', 'Internship'),
    defaultValue: 'Lecture'
  },
  prerequisites: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  co_requisites: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  hours_per_week: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active'
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'subjects',
  timestamps: true
});

module.exports = Subject;
