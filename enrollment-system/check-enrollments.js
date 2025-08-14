const { sequelize } = require('./database-config');
const Enrollment = require('./models/Enrollment');
const Course = require('./models/Course');
const User = require('./models/User');

async function checkEnrollments() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Check all enrollments
    const enrollments = await Enrollment.findAll({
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
      ],
      order: [['created_at', 'DESC']]
    });

    console.log(`Found ${enrollments.length} enrollments in database:`);
    
    enrollments.forEach(enrollment => {
      console.log(`\nEnrollment ID: ${enrollment.id}`);
      console.log(`Status: ${enrollment.status}`);
      console.log(`Enrollment Date: ${enrollment.enrollment_date}`);
      console.log(`Student: ${enrollment.student?.first_name} ${enrollment.student?.last_name} (${enrollment.student?.email})`);
      console.log(`Course: ${enrollment.course?.course_code} - ${enrollment.course?.title}`);
      console.log(`Department: ${enrollment.course?.department}`);
      console.log(`Credits: ${enrollment.course?.credits}`);
      console.log(`Semester: ${enrollment.course?.semester} ${enrollment.course?.academic_year}`);
      console.log(`Payment Status: ${enrollment.payment_status}`);
      console.log(`Amount Paid: ${enrollment.amount_paid}`);
      console.log(`Total Amount: ${enrollment.total_amount}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkEnrollments();
