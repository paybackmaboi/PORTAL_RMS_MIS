const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');
const Department = require('./Department');

const Faculty = sequelize.define('Faculty', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  faculty_id: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: false
  },
  first_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  last_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Department,
      key: 'id'
    }
  },
  position: {
    type: DataTypes.ENUM('professor', 'associate_professor', 'assistant_professor', 'lecturer', 'instructor'),
    allowNull: false
  },
  qualification: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  specialization: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  hire_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  salary: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'on_leave', 'retired'),
    defaultValue: 'active'
  },
  office_location: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  office_hours: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  research_interests: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  publications: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'faculty',
  timestamps: true
});

// Associations
Faculty.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });
Department.hasMany(Faculty, { foreignKey: 'department_id', as: 'faculty' });

module.exports = Faculty; 