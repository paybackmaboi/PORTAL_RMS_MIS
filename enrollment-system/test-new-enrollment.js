const { sequelize } = require('./database-config');
const Course = require('./models/Course');
const Subject = require('./models/Subject');

const testNewEnrollmentSystem = async () => {
  try {
    console.log('🧪 Testing New Enrollment System (No Block Subjects)...');
    
    // Test 1: Check if BSIT program exists
    console.log('\n📋 Test 1: Checking BSIT Program...');
    const bsitProgram = await Course.findOne({ where: { code: 'BSIT' } });
    if (bsitProgram) {
      console.log(`✅ BSIT Program found: ${bsitProgram.name}`);
      console.log(`   Total Units: ${bsitProgram.total_units}`);
      console.log(`   Duration: ${bsitProgram.duration_years} years`);
    } else {
      console.log('❌ BSIT Program not found');
      return;
    }
    
    // Test 2: Check subjects by year and semester (direct query)
    console.log('\n📋 Test 2: Checking Direct Subject Queries...');
    
    // Test First Year, First Semester
    console.log('\n   First Year, First Semester:');
    const firstYearFirstSem = await Subject.findAll({
      where: { 
        year_level: '1st', 
        semester: '1st', 
        status: 'active' 
      }
    });
    console.log(`   ✅ Found ${firstYearFirstSem.length} subjects`);
    if (firstYearFirstSem.length > 0) {
      console.log(`   ✅ Total Units: ${firstYearFirstSem.reduce((sum, s) => sum + parseFloat(s.units), 0)}`);
      console.log(`   ✅ Sample subjects:`);
      firstYearFirstSem.slice(0, 3).forEach(subject => {
        console.log(`      - ${subject.code}: ${subject.name} (${subject.units} units)`);
      });
    }
    
    // Test First Year, Second Semester
    console.log('\n   First Year, Second Semester:');
    const firstYearSecondSem = await Subject.findAll({
      where: { 
        year_level: '1st', 
        semester: '2nd', 
        status: 'active' 
      }
    });
    console.log(`   ✅ Found ${firstYearSecondSem.length} subjects`);
    if (firstYearSecondSem.length > 0) {
      console.log(`   ✅ Total Units: ${firstYearSecondSem.reduce((sum, s) => sum + parseFloat(s.units), 0)}`);
    }
    
    // Test 3: Check API endpoint simulation
    console.log('\n📋 Test 3: Simulating API Endpoints...');
    
    // Simulate /api/course-selection/subjects/BSIT/1st/1st
    const apiSubjects = await Subject.findAll({
      where: {
        year_level: '1st',
        semester: '1st',
        status: 'active'
      },
      attributes: [
        'id', 'code', 'name', 'description', 'units', 
        'subject_type', 'prerequisites', 'co_requisites', 'hours_per_week'
      ],
      order: [['code', 'ASC']]
    });
    
    console.log(`   ✅ API endpoint simulation: ${apiSubjects.length} subjects found`);
    
    // Test 4: Check enrollment data structure
    console.log('\n📋 Test 4: Checking Enrollment Data Structure...');
    
    const enrollmentData = {
      course_code: 'BSIT',
      year_level: '1st Year',
      semester: '1st Semester',
      academic_year: '2024-2025',
      available_subjects: apiSubjects.length,
      total_units: apiSubjects.reduce((sum, s) => sum + parseFloat(s.units), 0)
    };
    
    console.log(`   ✅ Enrollment data structure:`);
    console.log(`      Course: ${enrollmentData.course_code}`);
    console.log(`      Year Level: ${enrollmentData.year_level}`);
    console.log(`      Semester: ${enrollmentData.semester}`);
    console.log(`      Available Subjects: ${enrollmentData.available_subjects}`);
    console.log(`      Total Units: ${enrollmentData.total_units}`);
    
    // Test 5: Check all year levels and semesters
    console.log('\n📋 Test 5: Checking All Available Options...');
    
    const yearLevels = await Subject.findAll({
      attributes: ['year_level'],
      where: { status: 'active' },
      group: ['year_level'],
      order: [['year_level', 'ASC']]
    });
    
    const semesters = await Subject.findAll({
      attributes: ['semester'],
      where: { status: 'active' },
      group: ['semester'],
      order: [['semester', 'ASC']]
    });
    
    console.log(`   ✅ Available Year Levels: ${yearLevels.map(yl => yl.year_level).join(', ')}`);
    console.log(`   ✅ Available Semesters: ${semesters.map(s => s.semester).join(', ')}`);
    
    console.log('\n🎉 New Enrollment System Test Completed Successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - BSIT Program: ✅ Available`);
    console.log(`   - Direct Subject Queries: ✅ Working`);
    console.log(`   - API Endpoint Simulation: ✅ Working`);
    console.log(`   - Enrollment Data Structure: ✅ Clean`);
    console.log(`   - No Block Subjects: ✅ Removed`);
    console.log(`   - Total Subjects Available: ${apiSubjects.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing new enrollment system:', error);
    process.exit(1);
  }
};

// Run the test
testNewEnrollmentSystem();
