const { sequelize } = require('./database-config');
const Course = require('./models/Course');

const seedBSITProgram = async () => {
  try {
    console.log('🌱 Starting BSIT program seeding...');
    
    // Sync database
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced');
    
    // BSIT Program data
    const bsitProgram = {
      code: 'BSIT',
      name: 'Bachelor of Science in Information Technology',
      description: 'A four-year degree program that prepares students for careers in information technology, covering programming, networking, database management, and emerging technologies.',
      program_type: 'BSIT',
      total_units: 167.0,
      duration_years: 4,
      status: 'active',
      academic_year: '2024-2025',
      semester: '1st',
      max_enrollment: 100,
      current_enrollment: 0
    };
    
    // Insert or update BSIT program
    const [course, created] = await Course.findOrCreate({
      where: { code: 'BSIT' },
      defaults: bsitProgram
    });
    
    if (created) {
      console.log(`✅ Created BSIT program: ${course.name}`);
    } else {
      // Update existing program
      await course.update(bsitProgram);
      console.log(`✅ Updated BSIT program: ${course.name}`);
    }
    
    console.log('🎉 BSIT program seeding completed successfully!');
    console.log(`📊 Program: ${course.name}`);
    console.log(`📊 Total Units: ${course.total_units}`);
    console.log(`📊 Duration: ${course.duration_years} years`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding BSIT program:', error);
    process.exit(1);
  }
};

// Run the seeding
seedBSITProgram();
