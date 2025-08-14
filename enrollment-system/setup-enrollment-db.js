const mysql = require('mysql2/promise');

async function setupEnrollmentDatabase() {
  let connection;
  
  try {
    console.log('🔧 Setting up Enrollment System Database...');
    
    // Connect to MySQL without specifying database
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root', // Add your MySQL password here if needed
    });

    // Create enrollment database
    await connection.execute('CREATE DATABASE IF NOT EXISTS enrollment_db');
    console.log('✅ Created enrollment_db database');

    // Close connection and reconnect to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root',
      database: 'enrollment_db'
    });
    console.log('✅ Connected to enrollment_db database');

    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id VARCHAR(20) UNIQUE NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('student', 'registrar', 'admin', 'faculty', 'cashier', 'accounting') DEFAULT 'student',
        phone VARCHAR(20),
        address TEXT,
        date_of_birth DATE,
        gender ENUM('male', 'female', 'other'),
        status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
        profile_image VARCHAR(255),
        last_login DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created users table');

    // Create courses table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_code VARCHAR(20) UNIQUE NOT NULL,
        title VARCHAR(100) NOT NULL,
        description TEXT,
        units INT NOT NULL DEFAULT 3,
        max_students INT DEFAULT 30,
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created courses table');

    // Create enrollments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        course_id INT NOT NULL,
        enrollment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status ENUM('enrolled', 'dropped', 'completed') DEFAULT 'enrolled',
        grade VARCHAR(2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        UNIQUE KEY unique_enrollment (user_id, course_id)
      )
    `);
    console.log('✅ Created enrollments table');

    // Create admin user for enrollment system
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await connection.execute(`
      INSERT INTO users (student_id, first_name, last_name, email, password, role, phone, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, ['ADMIN001', 'System', 'Administrator', 'admin@university.edu', hashedPassword, 'admin', '1234567890', 'active']);
    
    console.log('✅ Created admin user for enrollment system');
    
    console.log('\n🎉 Enrollment System Database Setup Complete!');
    console.log('📋 Database: enrollment_db');
    console.log('👤 Admin Login: admin@university.edu / admin123');
    
  } catch (error) {
    console.error('❌ Error setting up enrollment database:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
    process.exit(0);
  }
}

setupEnrollmentDatabase(); 