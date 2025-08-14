const mysql = require('mysql2/promise');

async function setupSeparateDatabases() {
  let connection;
  
  try {
    console.log('🔧 Setting up separate databases...');
    
    // Connect to MySQL without specifying database
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Add password if needed
      port: 3306
    });
    
    console.log('✅ Connected to MySQL server');
    
    // Drop existing database
    console.log('🗑️ Dropping existing academic_management database...');
    await connection.execute('DROP DATABASE IF EXISTS academic_management');
    console.log('✅ Dropped academic_management database');
    
    // Create enrollment database
    console.log('📚 Creating enrollment_db database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS enrollment_db');
    console.log('✅ Created enrollment_db database');
    
    // Create MIS database
    console.log('📊 Creating mis_db database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS mis_db');
    console.log('✅ Created mis_db database');
    
    console.log('\n🎉 Database setup completed!');
    console.log('\n📋 Next Steps:');
    console.log('1. Update enrollment-system database config');
    console.log('2. Update mis-system database config');
    console.log('3. Run database sync for each system');
    console.log('4. Create admin users for each system');
    
  } catch (error) {
    console.error('❌ Error setting up databases:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
    process.exit(0);
  }
}

setupSeparateDatabases(); 