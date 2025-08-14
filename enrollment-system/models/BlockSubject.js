const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const BlockSubject = sequelize.define('BlockSubject', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  block_code: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  block_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  year_level: {
    type: DataTypes.ENUM('1st', '2nd', '3rd', '4th'),
    allowNull: false
  },
  semester: {
    type: DataTypes.ENUM('1st', '2nd', 'Summer'),
    allowNull: false
  },
  academic_year: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: '2024-2025'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  total_units: {
    type: DataTypes.DECIMAL(5, 1),
    allowNull: false,
    defaultValue: 0.0
  },
  max_students: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  current_students: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'full'),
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
  tableName: 'block_subjects',
  timestamps: true
});

module.exports = BlockSubject;
