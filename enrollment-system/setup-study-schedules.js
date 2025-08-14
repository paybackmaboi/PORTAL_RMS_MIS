const { sequelize } = require('./database-config');
const { seedStudySchedules } = require('./seeders/study-schedule-data');

const setupStudySchedules = async () => {
  try {
    console.log('🚀 Starting Study Schedule System Setup...');
    
    // Sync database models (this will create the study_schedules table)
    console.log('📊 Syncing database models...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synced successfully');
    
    // Seed study schedules
    console.log('📅 Seeding study schedules...');
    const totalSchedules = await seedStudySchedules();
    
    console.log('🎉 Study Schedule System setup completed successfully!');
    console.log(`📊 Total study schedules created: ${totalSchedules}`);
    
    // Verify the setup
    console.log('\n🔍 Verifying setup...');
    const { StudySchedule, BlockSubject, Subject } = require('./models');
    
    const scheduleCount = await StudySchedule.count();
    const blockSubjectCount = await BlockSubject.count();
    const subjectCount = await Subject.count();
    
    console.log(`✅ Study Schedules: ${scheduleCount}`);
    console.log(`✅ Block Subjects: ${blockSubjectCount}`);
    console.log(`✅ Subjects: ${subjectCount}`);
    
    // Show sample schedules
    console.log('\n📋 Sample Study Schedules:');
    const sampleSchedules = await StudySchedule.findAll({
      limit: 5,
      include: [
        {
          model: require('./models/BlockSubject'),
          as: 'blockSubject',
          include: [
            {
              model: require('./models/Course'),
              as: 'course'
            }
          ]
        },
        {
          model: Subject,
          as: 'subject'
        }
      ]
    });
    
    sampleSchedules.forEach(schedule => {
      console.log(`  📚 ${schedule.subject.name} - ${schedule.day_of_week} ${schedule.start_time}-${schedule.end_time} in ${schedule.room}`);
    });
    
    console.log('\n🎯 Setup verification completed!');
    console.log('✨ Your study schedule system is ready to use!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
};

// Run the setup if this file is executed directly
if (require.main === module) {
  setupStudySchedules()
    .then(() => {
      console.log('\n✅ Setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupStudySchedules };
