const mysql = require('mysql2/promise');

async function checkDatabaseStructure() {
  let connection;
  
  try {
    console.log('🔍 Checking database structure...');
    
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root',
      database: 'enrollment_db'
    });

    // Check enrollments table structure
    const [enrollmentColumns] = await connection.execute('DESCRIBE enrollments');
    console.log('\n📋 Enrollments table structure:');
    enrollmentColumns.forEach(col => {
      console.log(`- ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? `(${col.Key})` : ''}`);
    });

    // Check if there are any existing enrollments
    const [enrollments] = await connection.execute('SELECT * FROM enrollments LIMIT 5');
    console.log(`\n📊 Found ${enrollments.length} existing enrollments`);
    
    if (enrollments.length > 0) {
      console.log('Sample enrollment data:');
      enrollments.forEach((enrollment, index) => {
        console.log(`Enrollment ${index + 1}:`, enrollment);
      });
    }

  } catch (error) {
    console.error('❌ Error checking database structure:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
    process.exit(0);
  }
}

checkDatabaseStructure();
