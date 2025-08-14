const { sequelize } = require('./database-config');
const User = require('./models/User');

async function checkAndSeedUsers() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Check if users exist
    const users = await User.findAll();
    console.log(`Found ${users.length} users in database:`);
    users.forEach(user => {
      console.log(`- ID: ${user.id}, Email: ${user.email}, Role: ${user.role}`);
    });

    // Check if user with ID 1 exists
    const user1 = await User.findByPk(1);
    if (!user1) {
      console.log('User with ID 1 not found. Creating default user...');
      
      await User.create({
        id: 1,
        email: 'default@example.com',
        password: 'password123',
        first_name: 'Default',
        last_name: 'User',
        role: 'student',
        student_id: '2025-0001'
      });

      console.log('Default user created successfully!');
    } else {
      console.log('User with ID 1 exists.');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

checkAndSeedUsers();
