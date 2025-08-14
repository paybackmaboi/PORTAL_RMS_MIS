const { sequelize } = require('./database-config');
const Enrollment = require('./models/Enrollment');
const Course = require('./models/Course');
const User = require('./models/User');
const axios = require('axios');

async function sendEnrollmentToRMS() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Get the existing enrollment
    const enrollment = await Enrollment.findOne({
      where: { status: 'enrolled' },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'student_id', 'first_name', 'last_name', 'email']
        },
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'course_code', 'title', 'credits', 'department', 'semester', 'academic_year']
        }
      ]
    });

    if (!enrollment) {
      console.log('No enrollment found to send to RMS');
      return;
    }

    console.log('Found enrollment to send to RMS:');
    console.log(`Enrollment ID: ${enrollment.id}`);
    console.log(`Student: ${enrollment.student?.first_name} ${enrollment.student?.last_name}`);
    console.log(`Course: ${enrollment.course?.course_code} - ${enrollment.course?.title}`);

    // Prepare the data for RMS
    const enrollmentData = {
      fullName: `${enrollment.student?.first_name} ${enrollment.student?.last_name}`,
      email: enrollment.student?.email,
      studentId: enrollment.student?.student_id,
      course: enrollment.course?.course_code,
      courseName: enrollment.course?.title,
      department: enrollment.course?.department,
      credits: enrollment.course?.credits,
      semester: enrollment.course?.semester,
      academicYear: enrollment.course?.academic_year,
      enrollmentDate: enrollment.enrollment_date,
      status: 'pending_payment'
    };

    // Sample selected subjects (since we don't have the actual subjects from the original submission)
    const selectedSubjects = [
      {
        id: 1,
        code: 'IT101',
        name: 'Introduction to Information Technology',
        units: 3,
        type: 'Lecture'
      },
      {
        id: 2,
        code: 'IT102',
        name: 'Computer Programming 1',
        units: 3,
        type: 'Lecture'
      }
    ];

    // Send to RMS
    console.log('\nSending enrollment data to RMS...');
    const rmsResponse = await axios.post('http://localhost:5000/api/enrollment-applications', {
      studentId: enrollment.student_id,
      courseId: enrollment.course_id,
      academicYear: enrollment.course?.academic_year || '2025-2026',
      semester: enrollment.course?.semester || '1st Semester',
      enrollmentData: enrollmentData,
      selectedSubjects: selectedSubjects
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('Successfully sent to RMS:', rmsResponse.data);
    console.log('Enrollment data has been transferred to RMS All Registrations table');

  } catch (error) {
    console.error('Error sending enrollment to RMS:', error.message);
    if (error.response) {
      console.error('RMS Error details:', error.response.data);
    }
  } finally {
    await sequelize.close();
  }
}

sendEnrollmentToRMS();
