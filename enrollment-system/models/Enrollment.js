const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const Enrollment = sequelize.define('Enrollment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'students',
      key: 'id'
    }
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
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'enrolled', 'dropped'),
    defaultValue: 'pending'
  },
  submitted_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  approved_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  approved_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Enhanced Enrollment Fields
  assigned_subjects: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON array of assigned subjects from block'
  },
  total_units: {
    type: DataTypes.DECIMAL(5, 1),
    allowNull: true,
    defaultValue: 0.0
  },
  // Personal Data
  full_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other'),
    allowNull: true
  },
  birth_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  birth_place: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  nationality: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  religion: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  civil_status: {
    type: DataTypes.ENUM('single', 'married', 'widowed', 'divorced'),
    allowNull: true
  },
  // Contact Information
  email: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  phone_number: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  emergency_contact: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  // Family Information
  father_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  father_occupation: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  father_contact: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  mother_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  mother_occupation: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  mother_contact: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  guardian_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  guardian_contact: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  // Educational Background
  elementary_school: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  elementary_year: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  high_school: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  high_school_year: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  senior_high_school: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  senior_high_year: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  // Legacy Fields (for backward compatibility)
  selected_subjects: {
    type: DataTypes.JSON,
    allowNull: true
  },
  enrollment_data: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'enrollments',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['student_id', 'course_id', 'year_level', 'academic_year', 'semester'],
      name: 'idx_enrollment_unique'
    }
  ]
});

module.exports = Enrollment;
