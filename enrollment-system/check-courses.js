const { sequelize } = require('./database-config');
const Course = require('./models/Course');

async function checkAndSeedCourses() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Check if courses exist
    const courses = await Course.findAll();
    console.log(`Found ${courses.length} courses in database:`);
    courses.forEach(course => {
      console.log(`- ID: ${course.id}, Code: ${course.course_code}, Title: ${course.title}`);
    });

    // If no courses exist, seed some
    if (courses.length === 0) {
      console.log('No courses found. Seeding courses...');
      
      const courseData = [
        {
          course_code: 'BSIT',
          title: 'Bachelor of Science in Information Technology',
          description: 'Focuses on computer systems, software development, and information management.',
          credits: 144,
          department: 'Computer Science',
          level: 'undergraduate',
          semester: 'fall',
          academic_year: '2025-2026',
          capacity: 50,
          enrolled_count: 0,
          status: 'active',
          fee: 50000.00
        },
        {
          course_code: 'BSBA',
          title: 'Bachelor of Science in Business Administration',
          description: 'Prepares students for leadership roles in business and management.',
          credits: 144,
          department: 'Business Administration',
          level: 'undergraduate',
          semester: 'fall',
          academic_year: '2025-2026',
          capacity: 50,
          enrolled_count: 0,
          status: 'active',
          fee: 45000.00
        },
        {
          course_code: 'BSA',
          title: 'Bachelor of Science in Accountancy',
          description: 'Focuses on accounting principles, financial reporting, and auditing.',
          credits: 144,
          department: 'Accountancy',
          level: 'undergraduate',
          semester: 'fall',
          academic_year: '2025-2026',
          capacity: 40,
          enrolled_count: 0,
          status: 'active',
          fee: 48000.00
        },
        {
          course_code: 'BSED',
          title: 'Bachelor of Secondary Education',
          description: 'Prepares students to become effective secondary school teachers.',
          credits: 144,
          department: 'Education',
          level: 'undergraduate',
          semester: 'fall',
          academic_year: '2025-2026',
          capacity: 45,
          enrolled_count: 0,
          status: 'active',
          fee: 42000.00
        }
      ];

      for (const course of courseData) {
        await Course.create(course);
        console.log(`Created course: ${course.course_code}`);
      }

      console.log('Courses seeded successfully!');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkAndSeedCourses();
