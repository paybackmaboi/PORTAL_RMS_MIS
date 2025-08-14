const mysql = require('mysql2/promise');

async function setupMISDatabase() {
  let connection;
  
  try {
    console.log('🔧 Setting up MIS System Database...');
    
    // Connect to MySQL without specifying database
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root', // Add your MySQL password here if needed
    });

    // Create MIS database
    await connection.execute('CREATE DATABASE IF NOT EXISTS mis_db');
    console.log('✅ Created mis_db database');

    // Close connection and reconnect to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root',
      database: 'mis_db'
    });
    console.log('✅ Connected to mis_db database');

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

    // Create academic_years table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS academic_years (
        id INT AUTO_INCREMENT PRIMARY KEY,
        year VARCHAR(20) UNIQUE NOT NULL,
        semester ENUM('1st Semester', '2nd Semester', 'Summer') NOT NULL,
        start_date DATE,
        end_date DATE,
        is_current BOOLEAN DEFAULT FALSE,
        enrollment_open BOOLEAN DEFAULT FALSE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created academic_years table');

    // Create programs table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS programs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        program_code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        level ENUM('undergraduate', 'graduate', 'postgraduate') DEFAULT 'undergraduate',
        duration_years INT NOT NULL DEFAULT 4,
        total_units INT NOT NULL DEFAULT 120,
        department VARCHAR(100),
        coordinator VARCHAR(100),
        status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
        accreditation_status ENUM('accredited', 'candidate', 'not_accredited') DEFAULT 'not_accredited',
        established_date DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created programs table');

    // Create departments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS departments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(20) UNIQUE NOT NULL,
        description TEXT,
        head_faculty VARCHAR(100),
        contact_email VARCHAR(100),
        contact_phone VARCHAR(20),
        status ENUM('active', 'inactive') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Created departments table');

    // Create faculty table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS faculty (
        id INT AUTO_INCREMENT PRIMARY KEY,
        faculty_id VARCHAR(20) UNIQUE NOT NULL,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        department_id INT,
        position VARCHAR(100),
        hire_date DATE,
        status ENUM('active', 'inactive', 'on_leave') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
      )
    `);
    console.log('✅ Created faculty table');

    // Create reports table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        type VARCHAR(50) NOT NULL,
        parameters JSON,
        generated_by INT,
        status ENUM('pending', 'generating', 'completed', 'failed') DEFAULT 'pending',
        file_path VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);
    console.log('✅ Created reports table');

    // Create admin user for MIS system
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await connection.execute(`
      INSERT INTO users (student_id, first_name, last_name, email, password, role, phone, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, ['ADMIN001', 'System', 'Administrator', 'admin@university.edu', hashedPassword, 'admin', '1234567890', 'active']);
    
    console.log('✅ Created admin user for MIS system');
    
    console.log('\n🎉 MIS System Database Setup Complete!');
    console.log('📋 Database: mis_db');
    console.log('👤 Admin Login: admin@university.edu / admin123');
    
  } catch (error) {
    console.error('❌ Error setting up MIS database:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
    process.exit(0);
  }
}

setupMISDatabase(); 