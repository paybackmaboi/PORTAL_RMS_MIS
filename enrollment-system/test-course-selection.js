const { sequelize } = require('./database-config');
const Course = require('./models/Course');
const Subject = require('./models/Subject');

const testCourseSelection = async () => {
  try {
    console.log('🧪 Testing Course Selection System...');
    
    // Test 1: Check if BSIT program exists
    console.log('\n📋 Test 1: Checking BSIT Program...');
    const bsitProgram = await Course.findOne({ where: { code: 'BSIT' } });
    if (bsitProgram) {
      console.log(`✅ BSIT Program found: ${bsitProgram.name}`);
      console.log(`   Total Units: ${bsitProgram.total_units}`);
      console.log(`   Duration: ${bsitProgram.duration_years} years`);
    } else {
      console.log('❌ BSIT Program not found');
    }
    
    // Test 2: Check subjects by year and semester
    console.log('\n📋 Test 2: Checking Subjects by Year and Semester...');
    
    // Test First Year, First Semester
    console.log('\n   First Year, First Semester:');
    const firstYearFirstSem = await Subject.findAll({
      where: { year_level: '1st', semester: '1st', status: 'active' }
    });
    console.log(`   ✅ Found ${firstYearFirstSem.length} subjects`);
    console.log(`   ✅ Total Units: ${firstYearFirstSem.reduce((sum, s) => sum + parseFloat(s.units), 0)}`);
    
    // Test First Year, Second Semester
    console.log('\n   First Year, Second Semester:');
    const firstYearSecondSem = await Subject.findAll({
      where: { year_level: '1st', semester: '2nd', status: 'active' }
    });
    console.log(`   ✅ Found ${firstYearSecondSem.length} subjects`);
    console.log(`   ✅ Total Units: ${firstYearSecondSem.reduce((sum, s) => sum + parseFloat(s.units), 0)}`);
    
    // Test First Year, Summer
    console.log('\n   First Year, Summer:');
    const firstYearSummer = await Subject.findAll({
      where: { year_level: '1st', semester: 'Summer', status: 'active' }
    });
    console.log(`   ✅ Found ${firstYearSummer.length} subjects`);
    console.log(`   ✅ Total Units: ${firstYearSummer.reduce((sum, s) => sum + parseFloat(s.units), 0)}`);
    
    // Test 3: Check all year levels
    console.log('\n📋 Test 3: Checking Available Year Levels...');
    const yearLevels = await Subject.findAll({
      attributes: ['year_level'],
      where: { status: 'active' },
      group: ['year_level'],
      order: [['year_level', 'ASC']]
    });
    console.log(`   ✅ Available Year Levels: ${yearLevels.map(yl => yl.year_level).join(', ')}`);
    
    // Test 4: Check all semesters
    console.log('\n📋 Test 4: Checking Available Semesters...');
    const semesters = await Subject.findAll({
      attributes: ['semester'],
      where: { status: 'active' },
      group: ['semester'],
      order: [['semester', 'ASC']]
    });
    console.log(`   ✅ Available Semesters: ${semesters.map(s => s.semester).join(', ')}`);
    
    // Test 5: Check total subjects and units
    console.log('\n📋 Test 5: Checking Total Curriculum...');
    const allSubjects = await Subject.findAll({ where: { status: 'active' } });
    const totalUnits = allSubjects.reduce((sum, s) => sum + parseFloat(s.units), 0);
    console.log(`   ✅ Total Subjects: ${allSubjects.length}`);
    console.log(`   ✅ Total Units: ${totalUnits}`);
    
    // Test 6: Check by department
    console.log('\n📋 Test 6: Checking Subjects by Department...');
    const departments = await Subject.findAll({
      attributes: ['department'],
      where: { status: 'active' },
      group: ['department']
    });
    
    departments.forEach(dept => {
      const deptSubjects = allSubjects.filter(s => s.department === dept.department);
      const deptUnits = deptSubjects.reduce((sum, s) => sum + parseFloat(s.units), 0);
      console.log(`   ✅ ${dept.department}: ${deptSubjects.length} subjects, ${deptUnits} units`);
    });
    
    console.log('\n🎉 Course Selection System Test Completed Successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - BSIT Program: ${bsitProgram ? '✅ Available' : '❌ Not Found'}`);
    console.log(`   - Total Subjects: ${allSubjects.length}`);
    console.log(`   - Total Units: ${totalUnits}`);
    console.log(`   - Year Levels: ${yearLevels.length}`);
    console.log(`   - Semesters: ${semesters.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error testing course selection system:', error);
    process.exit(1);
  }
};

// Run the test
testCourseSelection();
