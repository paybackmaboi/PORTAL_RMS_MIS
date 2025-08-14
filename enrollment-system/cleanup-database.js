const { sequelize } = require('./database-config');

const cleanupDatabase = async () => {
  try {
    console.log('🧹 Starting database cleanup...');
    
    // Tables to drop (unnecessary ones)
    const tablesToDrop = [
      'block_subjects',
      'block_subject_items', 
      'documents',
      'student_permanent_data',
      'study_schedules'
    ];
    
    console.log('📋 Tables to be dropped:');
    tablesToDrop.forEach(table => console.log(`  - ${table}`));
    
    // Drop each table
    for (const table of tablesToDrop) {
      try {
        await sequelize.query(`DROP TABLE IF EXISTS ${table}`);
        console.log(`✅ Dropped table: ${table}`);
      } catch (error) {
        console.log(`⚠️ Could not drop ${table}: ${error.message}`);
      }
    }
    
    // Show remaining tables
    const [results] = await sequelize.query('SHOW TABLES');
    const remainingTables = results.map(row => Object.values(row)[0]);
    
    console.log('\n🎉 Database cleanup completed!');
    console.log('📊 Remaining tables:');
    remainingTables.forEach(table => console.log(`  ✅ ${table}`));
    console.log(`\nTotal tables remaining: ${remainingTables.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during database cleanup:', error);
    process.exit(1);
  }
};

// Run the cleanup
cleanupDatabase();
