const { sequelize } = require('./database-config');
const { Subject, BlockSubject, BlockSubjectItem, Course, User, Student, Enrollment } = require('./models');

const testEnhancedEnrollment = async () => {
  try {
    console.log('🧪 Testing Enhanced Enrollment System...');
    
    // Test 1: Check if subjects exist
    console.log('\n1. Testing Subject Data...');
    const subjectCount = await Subject.count();
    console.log(`   ✅ Found ${subjectCount} subjects`);
    
    if (subjectCount > 0) {
      const sampleSubject = await Subject.findOne();
      console.log(`   📝 Sample subject: ${sampleSubject.code} - ${sampleSubject.name}`);
    }
    
    // Test 2: Check if block subjects exist
    console.log('\n2. Testing Block Subjects...');
    const blockSubjectCount = await BlockSubject.count();
    console.log(`   ✅ Found ${blockSubjectCount} block subjects`);
    
    if (blockSubjectCount > 0) {
      const sampleBlock = await BlockSubject.findOne({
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
      
      if (sampleBlock) {
        console.log(`   📝 Sample block: ${sampleBlock.block_name}`);
        console.log(`   📊 Items in block: ${sampleBlock.items?.length || 0}`);
        console.log(`   🎓 Course: ${sampleBlock.course?.name || 'N/A'}`);
      }
    }
    
    // Test 3: Check if courses exist
    console.log('\n3. Testing Courses...');
    const courseCount = await Course.count();
    console.log(`   ✅ Found ${courseCount} courses`);
    
    if (courseCount > 0) {
      const courses = await Course.findAll();
      courses.forEach(course => {
        console.log(`   📚 ${course.code}: ${course.name} (${course.department})`);
      });
    }
    
    // Test 4: Test block subject retrieval
    console.log('\n4. Testing Block Subject Retrieval...');
    const testCourse = await Course.findOne();
    if (testCourse) {
      const blockSubjects = await BlockSubject.findAll({
        where: { course_id: testCourse.id },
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
      
      console.log(`   🎯 Found ${blockSubjects.length} block subjects for ${testCourse.name}`);
      
      blockSubjects.forEach(block => {
        const totalUnits = block.items?.reduce((sum, item) => sum + parseFloat(item.subject.units), 0) || 0;
        console.log(`   📋 ${block.block_name} - ${block.items?.length || 0} subjects, ${totalUnits} units`);
      });
    }
    
    // Test 5: Test subject organization by department
    console.log('\n5. Testing Subject Organization...');
    const departments = await Subject.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('department')), 'department']],
      raw: true
    });
    
    console.log(`   🏢 Found ${departments.length} departments:`);
    departments.forEach(dept => {
      console.log(`      - ${dept.department}`);
    });
    
    // Test 6: Test year levels and semesters
    console.log('\n6. Testing Year Levels and Semesters...');
    const yearLevels = await Subject.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('year_level')), 'year_level']],
      raw: true
    });
    
    const semesters = await Subject.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('semester')), 'semester']],
      raw: true
    });
    
    console.log(`   📅 Year Levels: ${yearLevels.map(yl => yl.year_level).join(', ')}`);
    console.log(`   📅 Semesters: ${semesters.map(s => s.semester).join(', ')}`);
    
    // Test 7: Test subject types
    console.log('\n7. Testing Subject Types...');
    const subjectTypes = await Subject.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('subject_type')), 'subject_type']],
      raw: true
    });
    
    console.log(`   📝 Subject Types: ${subjectTypes.map(st => st.subject_type).join(', ')}`);
    
    // Test 8: Test total units calculation
    console.log('\n8. Testing Units Calculation...');
    const totalUnits = await Subject.sum('units');
    console.log(`   📊 Total units across all subjects: ${totalUnits || 0}`);
    
    // Test 9: Test block subject structure
    console.log('\n9. Testing Block Subject Structure...');
    const blockWithItems = await BlockSubject.findOne({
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
    
    if (blockWithItems) {
      console.log(`   🎯 Block: ${blockWithItems.block_name}`);
      console.log(`   📋 Items: ${blockWithItems.items?.length || 0}`);
      
      if (blockWithItems.items && blockWithItems.items.length > 0) {
        console.log(`   📝 Sample items:`);
        blockWithItems.items.slice(0, 3).forEach((item, index) => {
          console.log(`      ${index + 1}. ${item.subject.code} - ${item.subject.name} (${item.subject.units} units)`);
        });
      }
    }
    
    console.log('\n🎉 Enhanced Enrollment System Test Completed Successfully!');
    console.log('\n📋 System Status:');
    console.log(`   ✅ Subjects: ${subjectCount}`);
    console.log(`   ✅ Block Subjects: ${blockSubjectCount}`);
    console.log(`   ✅ Courses: ${courseCount}`);
    console.log(`   ✅ Departments: ${departments.length}`);
    console.log(`   ✅ Year Levels: ${yearLevels.length}`);
    console.log(`   ✅ Semesters: ${semesters.length}`);
    console.log(`   ✅ Subject Types: ${subjectTypes.length}`);
    
  } catch (error) {
    console.error('❌ Error during Enhanced Enrollment System test:', error);
    throw error;
  }
};

// Run the test if this file is executed directly
if (require.main === module) {
  testEnhancedEnrollment()
    .then(() => {
      console.log('\n✅ Test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testEnhancedEnrollment };
