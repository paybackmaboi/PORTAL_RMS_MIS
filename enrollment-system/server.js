const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const { logger } = require('./logging-config');

const { sequelize, testConnection, createDatabase } = require('./database-config');
const { User, Student, Course, Enrollment, Document, Subject } = require('./models');
const authRoutes = require('./routes/auth');
const enrollmentRoutes = require('./routes/enrollment');
const courseRoutes = require('./routes/courses');
const studentRoutes = require('./routes/students');
const rmsIntegrationRoutes = require('./routes/rms-integration');
const rmsRoutes = require('./routes/rms');
const courseSelectionRoutes = require('./routes/course-selection');

const app = express();
const PORT = process.env.PORT || 5000;

// Enhanced security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3001',  // RMS frontend
    'http://localhost:5001'   // RMS backend
  ],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory if it doesn't exist
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  logger.success('Uploads directory created');
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Enrollment System API',
    version: '1.0.0',
    features: [
      'Student Registration & Authentication',
      'Course Management',
      'Enrollment Processing',
      'Document Upload',
      'Admin Dashboard',
      'Status Tracking'
    ]
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/enrollment', enrollmentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rms', rmsIntegrationRoutes);
app.use('/api/course-selection', courseSelectionRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Error:', error.message);
  
  if (error.name === 'MulterError') {
    return res.status(400).json({
      error: 'File upload error',
      details: error.message
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

// Database synchronization and server startup
const startServer = async () => {
  try {
    // Test database connection and create database if needed
    await testConnection();
    
    // Sync all models with database (force: true for development)
    await sequelize.sync({ force: false, alter: true });
    logger.success('Database synchronized successfully');
    
    // Start server
    app.listen(PORT, () => {
      logger.info(`Enrollment System server running on port ${PORT}`);
      logger.info(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer(); 