const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const AcademicYear = sequelize.define('AcademicYear', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  year: { type: DataTypes.STRING(10), allowNull: false, unique: true },
  semester: { type: DataTypes.ENUM('1st Semester', '2nd Semester', 'Summer'), allowNull: false },
  is_current: { type: DataTypes.BOOLEAN, defaultValue: false },
  enrollment_open: { type: DataTypes.BOOLEAN, defaultValue: false },
  start_date: { type: DataTypes.DATE, allowNull: true },
  end_date: { type: DataTypes.DATE, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('active', 'inactive', 'completed'), defaultValue: 'active' }
}, { tableName: 'academic_years', timestamps: true });

module.exports = AcademicYear; 