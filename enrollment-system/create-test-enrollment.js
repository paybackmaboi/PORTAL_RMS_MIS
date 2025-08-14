const { sequelize } = require('./database-config');
const { User, Student, Course, Enrollment } = require('./models');
const fetch = require('node-fetch'); // Add fetch polyfill

const createTestEnrollment = async () => {
  try {
    console.log('🚀 Creating test enrollment for Chirlyn...');

    // First, create a test user for Chirlyn
    const chirlynUser = await User.create({
      student_id: 'CHIRLYN001',
      first_name: 'Chirlyn',
      last_name: 'TestStudent',
      email: 'chirlyn@test.edu',
      password: 'test123', // In production, this should be hashed
      role: 'student',
      phone: '+1-555-0007',
      date_of_birth: '2000-08-15',
      gender: 'female',
      address: '123 Test Street, Test City',
      status: 'active'
    });

    console.log('✅ Created user for Chirlyn:', chirlynUser.id);

    // Create a test course if it doesn't exist
    let testCourse = await Course.findOne({
      where: { code: 'TEST101' }
    });

    if (!testCourse) {
      testCourse = await Course.create({
        code: 'TEST101',
        name: 'Test Course for Integration',
        description: 'A test course to verify RMS integration',
        units: 3,
        department: 'Computer Science',
        semester: '1st',
        academic_year: '2024-2025',
        max_enrollment: 50,
        current_enrollment: 0,
        status: 'active'
      });
      console.log('✅ Created test course:', testCourse.id);
    }

    // Create a student profile for Chirlyn
    const chirlynStudent = await Student.create({
      user_id: chirlynUser.id,
      student_number: 'CHIRLYN001',
      full_name: 'Chirlyn TestStudent',
      email: 'chirlyn@test.edu',
      contact_number: '+1-555-0007',
      gender: 'female',
      date_of_birth: '2000-08-15',
      place_of_birth: 'Test City',
      nationality: 'Filipino',
      religion: 'Catholic',
      civil_status: 'Single',
      address: '123 Test Street, Test City',
      course_id: testCourse.id,
      current_year_level: '1st',
      current_semester: '1st',
      academic_status: 'Regular',
      is_active: true
    });

    console.log('✅ Created student profile for Chirlyn:', chirlynStudent.id);

    // Create a test enrollment for Chirlyn with complete personal data
    const testEnrollment = await Enrollment.create({
      student_id: chirlynStudent.id,
      course_id: testCourse.id,
      year_level: '1st',
      academic_year: '2024-2025',
      semester: '1st',
      status: 'pending',
      submitted_at: new Date(),
      total_units: 3.0,
      // Store personal data in the dedicated fields
      full_name: 'Chirlyn TestStudent',
      gender: 'female',
      birth_date: '2000-08-15',
      birth_place: 'Test City',
      nationality: 'Filipino',
      religion: 'Catholic',
      civil_status: 'single',
      address: '123 Test Street, Test City',
      contact_number: '+1-555-0007',
      emergency_contact: 'Emergency Contact'
    });

    console.log('✅ Created test enrollment for Chirlyn:', testEnrollment.id);
    console.log('🎉 Test enrollment created successfully!');
    console.log('📋 Enrollment ID:', testEnrollment.id);
    console.log('👤 Student:', chirlynStudent.full_name);
    console.log('📚 Course:', testCourse.name);
    console.log('📅 Status: pending');

    // Test the RMS endpoint
    console.log('\n🧪 Testing RMS endpoint...');
    const testResponse = await fetch('http://localhost:5000/api/enrollment/rms/pending');
    if (testResponse.ok) {
      const data = await testResponse.json();
      console.log('✅ RMS endpoint working! Found enrollments:', data.count);
      if (data.enrollments && data.enrollments.length > 0) {
        console.log('📊 Sample enrollment data:');
        console.log(JSON.stringify(data.enrollments[0], null, 2));
      }
    } else {
      console.log('❌ RMS endpoint test failed');
    }

  } catch (error) {
    console.error('❌ Error creating test enrollment:', error);
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
};

// Run the script
createTestEnrollment();
