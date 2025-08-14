const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');
const User = require('./User');

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  report_code: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('enrollment', 'academic', 'financial', 'faculty', 'student', 'department', 'custom'),
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  parameters: {
    type: DataTypes.JSON,
    allowNull: true
  },
  generated_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'generating', 'completed', 'failed'),
    defaultValue: 'pending'
  },
  file_path: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  file_type: {
    type: DataTypes.ENUM('pdf', 'excel', 'csv', 'json'),
    allowNull: true
  },
  generation_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  expiry_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_scheduled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  schedule_frequency: {
    type: DataTypes.ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly'),
    allowNull: true
  },
  last_generated: {
    type: DataTypes.DATE,
    allowNull: true
  },
  access_level: {
    type: DataTypes.ENUM('public', 'department', 'admin', 'restricted'),
    defaultValue: 'restricted'
  },
  recipients: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'reports',
  timestamps: true
});

// Associations
Report.belongsTo(User, { foreignKey: 'generated_by', as: 'generator' });
User.hasMany(Report, { foreignKey: 'generated_by', as: 'reports' });

module.exports = Report; 