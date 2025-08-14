const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const StudentPermanentData = sequelize.define('StudentPermanentData', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'students',
      key: 'id'
    }
  },
  full_name: DataTypes.STRING(255),
  gender: DataTypes.ENUM('male', 'female', 'other'),
  birth_date: DataTypes.DATEONLY,
  birth_place: DataTypes.STRING(255),
  nationality: DataTypes.STRING(100),
  religion: DataTypes.STRING(100),
  civil_status: DataTypes.ENUM('single', 'married', 'widowed', 'divorced'),
  address: DataTypes.TEXT,
  email: DataTypes.STRING(255),
  phone_number: DataTypes.STRING(20),
  emergency_contact: DataTypes.STRING(255),
  father_name: DataTypes.STRING(255),
  father_occupation: DataTypes.STRING(255),
  father_contact: DataTypes.STRING(20),
  mother_name: DataTypes.STRING(255),
  mother_occupation: DataTypes.STRING(255),
  mother_contact: DataTypes.STRING(20),
  guardian_name: DataTypes.STRING(255),
  guardian_contact: DataTypes.STRING(20),
  elementary_school: DataTypes.STRING(255),
  elementary_year: DataTypes.STRING(10),
  high_school: DataTypes.STRING(255),
  high_school_year: DataTypes.STRING(10),
  senior_high_school: DataTypes.STRING(255),
  senior_high_year: DataTypes.STRING(10)
}, {
  tableName: 'student_permanent_data',
  timestamps: true
});

module.exports = StudentPermanentData;
