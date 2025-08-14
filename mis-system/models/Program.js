const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const Program = sequelize.define('Program', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  program_code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  level: { type: DataTypes.ENUM('undergraduate', 'graduate', 'postgraduate'), defaultValue: 'undergraduate' },
  duration_years: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 4 },
  total_units: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 120 },
  department: { type: DataTypes.STRING(100), allowNull: true },
  coordinator: { type: DataTypes.STRING(100), allowNull: true },
  status: { type: DataTypes.ENUM('active', 'inactive', 'suspended'), defaultValue: 'active' },
  accreditation_status: { type: DataTypes.ENUM('accredited', 'candidate', 'not_accredited'), defaultValue: 'not_accredited' },
  established_date: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'programs', timestamps: true });

module.exports = Program; 