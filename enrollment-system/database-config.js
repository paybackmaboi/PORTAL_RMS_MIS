const { Sequelize } = require('sequelize');
require('dotenv').config();

// First, create a connection without specifying database to create it if it doesn't exist
const createDatabase = async () => {
  const tempSequelize = new Sequelize({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    dialect: 'mysql',
    logging: false
  });

  try {
    await tempSequelize.authenticate();
    console.log('✅ MySQL connection established successfully.');
    
    // Create database if it doesn't exist
    await tempSequelize.query(`CREATE DATABASE IF NOT EXISTS enroll_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log('✅ Database "enroll_db" created/verified successfully.');
    
    await tempSequelize.close();
  } catch (error) {
    console.error('❌ Unable to connect to MySQL or create database:', error);
    throw error;
  }
};

// Enrollment System Database configuration
const sequelize = new Sequelize(
  'enroll_db',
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
    await createDatabase();
    await sequelize.authenticate();
    console.log('✅ Enrollment Database connection established successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the enrollment database:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  testConnection,
  createDatabase
}; 