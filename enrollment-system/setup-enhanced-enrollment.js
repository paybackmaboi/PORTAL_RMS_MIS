const { sequelize } = require('./database-config');
const { Subject, BlockSubject, BlockSubjectItem, Course, User, Student, Enrollment } = require('./models');
const { seedSubjects } = require('./seeders/subject-data');

const setupEnhancedEnrollment = async () => {
  try {
    console.log('🚀 Starting Enhanced Enrollment System Setup...');
    
    // Step 1: Sync database with all models
    console.log('📊 Syncing database models...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synced successfully');
    
    // Step 2: Check if courses exist, if not create some sample courses
    console.log('📚 Checking for existing courses...');
    const existingCourses = await Course.count();
    
    if (existingCourses === 0) {
      console.log('📝 Creating sample courses...');
      const sampleCourses = [
        {
          code: 'BSIT',
          name: 'Bachelor of Science in Information Technology',
          description: 'Focuses on computer systems, software development, and information management.',
          duration: '4 years',
          units: 144,
          department: 'Computer Science',
          status: 'active'
        },
        {
          code: 'BSBA',
          name: 'Bachelor of Science in Business Administration',
          description: 'Prepares students for leadership roles in business and management.',
          duration: '4 years',
          units: 144,
          department: 'Business Administration',
          status: 'active'
        },
        {
          code: 'BSA',
          name: 'Bachelor of Science in Accountancy',
          description: 'Focuses on accounting principles, financial reporting, and auditing.',
          duration: '4 years',
          units: 144,
          department: 'Accountancy',
          status: 'active'
        }
      ];
      
      await Course.bulkCreate(sampleCourses);
      console.log(`✅ Created ${sampleCourses.length} sample courses`);
    } else {
      console.log(`ℹ️ Found ${existingCourses} existing courses`);
    }
    
    // Step 3: Seed subject data
    console.log('🌱 Seeding subject data...');
    await seedSubjects();
    console.log('✅ Subject data seeded successfully');
    
    // Step 4: Verify the setup
    console.log('🔍 Verifying setup...');
    
    const subjectCount = await Subject.count();
    const blockSubjectCount = await BlockSubject.count();
    const blockSubjectItemCount = await BlockSubjectItem.count();
    
    console.log(`📊 Setup Summary:`);
    console.log(`   - Subjects: ${subjectCount}`);
    console.log(`   - Block Subjects: ${blockSubjectCount}`);
    console.log(`   - Block Subject Items: ${blockSubjectItemCount}`);
    
    // Step 5: Test the relationships
    console.log('🔗 Testing model relationships...');
    
    // Test fetching a block subject with its items and subjects
    const testBlockSubject = await BlockSubject.findOne({
      include: [
        {
          model: BlockSubjectItem,
          as: 'items',
          include: [
            {
              model: Subject,
              as: 'subject'
            }
          ]
        },
        {
          model: Course,
          as: 'course'
        }
      ]
    });
    
    if (testBlockSubject) {
      console.log(`✅ Relationship test successful - Found block subject: ${testBlockSubject.block_name}`);
      console.log(`   - Items: ${testBlockSubject.items?.length || 0}`);
      console.log(`   - Course: ${testBlockSubject.course?.name || 'N/A'}`);
    } else {
      console.log('⚠️ No block subjects found for testing relationships');
    }
    
    console.log('🎉 Enhanced Enrollment System Setup Completed Successfully!');
    console.log('');
    console.log('📋 Next Steps:');
    console.log('1. Start the backend server: npm start');
    console.log('2. Start the frontend: cd client && npm start');
    console.log('3. Navigate to /enhanced-enrollment to test the new system');
    console.log('4. Check the student dashboard for the "Enhanced Enrollment" option');
    
  } catch (error) {
    console.error('❌ Error during Enhanced Enrollment System setup:', error);
    throw error;
  }
};

// Run the setup if this file is executed directly
if (require.main === module) {
  setupEnhancedEnrollment()
    .then(() => {
      console.log('✅ Setup completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupEnhancedEnrollment };
