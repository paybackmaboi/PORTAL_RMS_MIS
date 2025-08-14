const { Sequelize } = require('sequelize');
require('dotenv').config();

// MIS System Database configuration
const sequelize = new Sequelize(
  'mis_db', // Fixed database name for MIS
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || 'root',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('MIS Database connection established successfully.');
  } catch (error) {
    console.error('Unable to connect to the MIS database:', error);
  }
};

module.exports = {
  sequelize,
  testConnection
}; 