const { sequelize } = require('./database-config');
const { User, Student, Course, Enrollment } = require('./models');

const createSampleEnrollments = async () => {
  try {
    console.log('🚀 Creating sample enrollments for RMS testing...');

    // Create test courses if they don't exist
    const courses = [
      {
        code: 'BSIT',
        name: 'Bachelor of Science in Information Technology',
        description: 'Information Technology Program',
        units: 3,
        department: 'Computer Science',
        semester: '1st',
        academic_year: '2024-2025',
        max_enrollment: 50,
        current_enrollment: 0,
        status: 'active'
      },
      {
        code: 'BSBA',
        name: 'Bachelor of Science in Business Administration',
        description: 'Business Administration Program',
        units: 3,
        department: 'Business',
        semester: '1st',
        academic_year: '2024-2025',
        max_enrollment: 50,
        current_enrollment: 0,
        status: 'active'
      },
      {
        code: 'BSA',
        name: 'Bachelor of Science in Accountancy',
        description: 'Accountancy Program',
        units: 3,
        department: 'Business',
        semester: '1st',
        academic_year: '2024-2025',
        max_enrollment: 50,
        current_enrollment: 0,
        status: 'active'
      }
    ];

    const createdCourses = [];
    for (const courseData of courses) {
      let course = await Course.findOne({
        where: { code: courseData.code }
      });

      if (!course) {
        course = await Course.create(courseData);
        console.log(`✅ Created course: ${course.code} - ${course.name}`);
      } else {
        console.log(`✅ Course already exists: ${course.code} - ${course.name}`);
      }
      createdCourses.push(course);
    }

    // Create test students and enrollments
    const students = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.edu',
        studentNumber: 'STU001',
        course: createdCourses[0], // BSIT
        yearLevel: '1st',
        semester: '1st'
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@test.edu',
        studentNumber: 'STU002',
        course: createdCourses[1], // BSBA
        yearLevel: '2nd',
        semester: '1st'
      },
      {
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike.johnson@test.edu',
        studentNumber: 'STU003',
        course: createdCourses[2], // BSA
        yearLevel: '3rd',
        semester: '1st'
      },
      {
        firstName: 'Sarah',
        lastName: 'Wilson',
        email: 'sarah.wilson@test.edu',
        studentNumber: 'STU004',
        course: createdCourses[0], // BSIT
        yearLevel: '1st',
        semester: '1st'
      },
      {
        firstName: 'David',
        lastName: 'Brown',
        email: 'david.brown@test.edu',
        studentNumber: 'STU005',
        course: createdCourses[1], // BSBA
        yearLevel: '2nd',
        semester: '1st'
      }
    ];

    for (const studentData of students) {
      // Create user
      const user = await User.create({
        student_id: studentData.studentNumber,
        first_name: studentData.firstName,
        last_name: studentData.lastName,
        email: studentData.email,
        password: 'test123',
        role: 'student',
        phone: '+1-555-0001',
        date_of_birth: '2000-01-01',
        gender: 'male',
        address: '123 Test Street, Test City',
        status: 'active'
      });

      console.log(`✅ Created user: ${user.first_name} ${user.last_name}`);

      // Create student profile
      const student = await Student.create({
        user_id: user.id,
        student_number: studentData.studentNumber,
        first_name: studentData.firstName,
        last_name: studentData.lastName,
        email: studentData.email,
        phone_number: '+1-555-0001',
        date_of_birth: '2000-01-01',
        student_type: 'new',
        course_interest: studentData.course.name,
        status: 'active'
      });

      console.log(`✅ Created student profile: ${student.first_name} ${student.last_name}`);

      // Create enrollment
      const enrollment = await Enrollment.create({
        student_id: student.id,
        course_id: studentData.course.id,
        year_level: studentData.yearLevel,
        academic_year: '2024-2025',
        semester: studentData.semester,
        status: 'pending',
        submitted_at: new Date(),
        total_units: 3.0,
        // Personal data
        full_name: `${studentData.firstName} ${studentData.lastName}`,
        gender: 'male',
        birth_date: '2000-01-01',
        birth_place: 'Test City',
        nationality: 'Filipino',
        religion: 'Catholic',
        civil_status: 'single',
        address: '123 Test Street, Test City',
        phone_number: '+1-555-0001',
        emergency_contact: 'Emergency Contact'
      });

      console.log(`✅ Created enrollment for ${studentData.firstName} ${studentData.lastName} in ${studentData.course.code}`);
    }

    console.log('\n🎉 Sample enrollments created successfully!');
    console.log(`📊 Total courses: ${createdCourses.length}`);
    console.log(`👥 Total students: ${students.length}`);
    console.log(`📝 Total enrollments: ${students.length}`);

    // Test the RMS endpoint
    console.log('\n🧪 Testing RMS endpoint...');
    const fetch = require('node-fetch');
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
    console.error('❌ Error creating sample enrollments:', error);
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
};

// Run the script
createSampleEnrollments();
