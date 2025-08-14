const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const StudySchedule = sequelize.define('StudySchedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  block_subject_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'block_subjects',
      key: 'id'
    }
  },
  subject_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'subjects',
      key: 'id'
    }
  },
  day_of_week: {
    type: DataTypes.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
    allowNull: false
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  room: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  instructor: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  schedule_type: {
    type: DataTypes.ENUM('Lecture', 'Laboratory', 'Lecture-Laboratory'),
    allowNull: false,
    defaultValue: 'Lecture'
  },
  academic_year: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: '2024-2025'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'cancelled'),
    allowNull: false,
    defaultValue: 'active'
  }
}, {
  tableName: 'study_schedules',
  timestamps: true,
  indexes: [
    {
      name: 'idx_study_schedule_block_subject',
      fields: ['block_subject_id']
    },
    {
      name: 'idx_study_schedule_subject',
      fields: ['subject_id']
    },
    {
      name: 'idx_study_schedule_day_time',
      fields: ['day_of_week', 'start_time', 'end_time']
    },
    {
      name: 'idx_study_schedule_room_time',
      fields: ['room', 'day_of_week', 'start_time', 'end_time']
    }
  ]
});

module.exports = StudySchedule;
