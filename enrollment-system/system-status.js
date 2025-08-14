const { sequelize } = require('./database-config');
const { Subject, BlockSubject, BlockSubjectItem, Course, User, Student, Enrollment } = require('./models');

const showSystemStatus = async () => {
  try {
    console.log('🔍 Enhanced Enrollment System - Status Report');
    console.log('=' .repeat(60));
    
    // Test database connection
    console.log('\n1. Database Connection...');
    try {
      await sequelize.authenticate();
      console.log('   ✅ Database connection established successfully');
    } catch (error) {
      console.log('   ❌ Database connection failed:', error.message);
      return;
    }
    
    // Check models
    console.log('\n2. Model Status...');
    const models = [
      { name: 'Users', model: User },
      { name: 'Students', model: Student },
      { name: 'Courses', model: Course },
      { name: 'Subjects', model: Subject },
      { name: 'BlockSubjects', model: BlockSubject },
      { name: 'BlockSubjectItems', model: BlockSubjectItem },
      { name: 'Enrollments', model: Enrollment }
    ];
    
    for (const { name, model } of models) {
      try {
        const count = await model.count();
        console.log(`   ✅ ${name}: ${count} records`);
      } catch (error) {
        console.log(`   ❌ ${name}: Error - ${error.message}`);
      }
    }
    
    // Check subject data
    console.log('\n3. Subject Data Analysis...');
    const subjectCount = await Subject.count();
    if (subjectCount > 0) {
      const departments = await Subject.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('department')), 'department']],
        raw: true
      });
      
      const yearLevels = await Subject.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('year_level')), 'year_level']],
        raw: true
      });
      
      const semesters = await Subject.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('semester')), 'semester']],
        raw: true
      });
      
      console.log(`   📊 Total Subjects: ${subjectCount}`);
      console.log(`   🏢 Departments: ${departments.length} (${departments.map(d => d.department).join(', ')})`);
      console.log(`   📅 Year Levels: ${yearLevels.length} (${yearLevels.map(yl => yl.year_level).join(', ')})`);
      console.log(`   📅 Semesters: ${semesters.length} (${semesters.map(s => s.semester).join(', ')})`);
    } else {
      console.log('   ⚠️ No subjects found - run seed-subjects.js');
    }
    
    // Check block subjects
    console.log('\n4. Block Subject Analysis...');
    const blockSubjectCount = await BlockSubject.count();
    if (blockSubjectCount > 0) {
      const blockSubjects = await BlockSubject.findAll({
        include: [
          {
            model: BlockSubjectItem,
            as: 'items'
          },
          {
            model: Course,
            as: 'course'
          }
        ]
      });
      
      console.log(`   📊 Total Block Subjects: ${blockSubjectCount}`);
      
      // Group by course
      const courseGroups = {};
      blockSubjects.forEach(block => {
        const courseName = block.course?.name || 'Unknown';
        if (!courseGroups[courseName]) {
          courseGroups[courseName] = [];
        }
        courseGroups[courseName].push(block);
      });
      
      Object.entries(courseGroups).forEach(([courseName, blocks]) => {
        console.log(`   🎓 ${courseName}: ${blocks.length} blocks`);
        blocks.forEach(block => {
          const itemCount = block.items?.length || 0;
          const totalUnits = block.items?.reduce((sum, item) => sum + parseFloat(item.subject?.units || 0), 0) || 0;
          console.log(`      - ${block.block_name}: ${itemCount} subjects, ${totalUnits} units`);
        });
      });
    } else {
      console.log('   ⚠️ No block subjects found - run setup-enhanced-enrollment.js');
    }
    
    // Check enrollments
    console.log('\n5. Enrollment Analysis...');
    const enrollmentCount = await Enrollment.count();
    if (enrollmentCount > 0) {
      const enrollments = await Enrollment.findAll({
        include: [
          {
            model: Course,
            as: 'course'
          },
          {
            model: Student,
            as: 'student'
          }
        ]
      });
      
      console.log(`   📊 Total Enrollments: ${enrollmentCount}`);
      
      // Group by status
      const statusGroups = {};
      enrollments.forEach(enrollment => {
        const status = enrollment.status || 'unknown';
        if (!statusGroups[status]) {
          statusGroups[status] = 0;
        }
        statusGroups[status]++;
      });
      
      Object.entries(statusGroups).forEach(([status, count]) => {
        console.log(`   📋 ${status.charAt(0).toUpperCase() + status.slice(1)}: ${count}`);
      });
    } else {
      console.log('   ℹ️ No enrollments found');
    }
    
    // System health check
    console.log('\n6. System Health Check...');
    const healthChecks = [];
    
    // Check if subjects exist
    if (subjectCount > 0) {
      healthChecks.push('✅ Subject data loaded');
    } else {
      healthChecks.push('❌ Subject data missing');
    }
    
    // Check if block subjects exist
    if (blockSubjectCount > 0) {
      healthChecks.push('✅ Block subjects configured');
    } else {
      healthChecks.push('❌ Block subjects missing');
    }
    
    // Check if courses exist
    const courseCount = await Course.count();
    if (courseCount > 0) {
      healthChecks.push('✅ Courses available');
    } else {
      healthChecks.push('❌ Courses missing');
    }
    
    // Check relationships
    try {
      const testBlock = await BlockSubject.findOne({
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
          }
        ]
      });
      
      if (testBlock && testBlock.items && testBlock.items.length > 0) {
        healthChecks.push('✅ Model relationships working');
      } else {
        healthChecks.push('⚠️ Model relationships need verification');
      }
    } catch (error) {
      healthChecks.push('❌ Model relationships error');
    }
    
    healthChecks.forEach(check => {
      console.log(`   ${check}`);
    });
    
    // Summary
    console.log('\n7. System Summary...');
    console.log('=' .repeat(60));
    
    const totalSubjects = await Subject.count();
    const totalBlockSubjects = await BlockSubject.count();
    const totalBlockItems = await BlockSubjectItem.count();
    const totalCourses = await Course.count();
    const totalEnrollments = await Enrollment.count();
    
    console.log(`📊 System Statistics:`);
    console.log(`   - Subjects: ${totalSubjects}`);
    console.log(`   - Block Subjects: ${totalBlockSubjects}`);
    console.log(`   - Block Items: ${totalBlockItems}`);
    console.log(`   - Courses: ${totalCourses}`);
    console.log(`   - Enrollments: ${totalEnrollments}`);
    
    // System status
    const systemStatus = totalSubjects > 0 && totalBlockSubjects > 0 && totalCourses > 0 ? '🟢 OPERATIONAL' : '🟡 SETUP REQUIRED';
    console.log(`\n🎯 System Status: ${systemStatus}`);
    
    if (systemStatus === '🟢 OPERATIONAL') {
      console.log('\n🎉 Enhanced Enrollment System is ready for use!');
      console.log('\n📋 Next Steps:');
      console.log('1. Start the backend server: npm start');
      console.log('2. Start the frontend: cd client && npm start');
      console.log('3. Navigate to /enhanced-enrollment to test the system');
      console.log('4. Check the student dashboard for the "Enhanced Enrollment" option');
    } else {
      console.log('\n⚠️ System setup required:');
      console.log('1. Run: node setup-enhanced-enrollment.js');
      console.log('2. Run: node test-enhanced-enrollment.js');
      console.log('3. Check the troubleshooting guide in SETUP_GUIDE.md');
    }
    
  } catch (error) {
    console.error('❌ Error during system status check:', error);
  }
};

// Run the status check if this file is executed directly
if (require.main === module) {
  showSystemStatus()
    .then(() => {
      console.log('\n✅ Status check completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Status check failed:', error);
      process.exit(1);
    });
}

module.exports = { showSystemStatus };
