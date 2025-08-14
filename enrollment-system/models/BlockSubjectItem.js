const { DataTypes } = require('sequelize');
const { sequelize } = require('../database-config');

const BlockSubjectItem = sequelize.define('BlockSubjectItem', {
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
  is_required: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  order_index: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'block_subject_items',
  timestamps: true
});

module.exports = BlockSubjectItem;
