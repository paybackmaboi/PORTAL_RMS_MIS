const { sequelize } = require('./database-config');
const { seedSubjects } = require('./seeders/subject-data');

const seedSubjectData = async () => {
  try {
    console.log('🚀 Starting subject data seeding...');
    
    // Sync database
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');
    
    // Seed subjects
    await seedSubjects();
    
    console.log('🎉 Subject data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding subject data:', error);
    process.exit(1);
  }
};

// Run the seeding
seedSubjectData();
