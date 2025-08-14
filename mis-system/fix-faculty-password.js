const bcrypt = require('bcryptjs');
const User = require('./models/User');
const { sequelize } = require('./database-config');

async function fixFacultyPassword() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MIS database');

    // Find the faculty user
    const facultyUser = await User.findOne({ 
      where: { email: 'bufete@gmail.com' } 
    });

    if (!facultyUser) {
      console.log('❌ Faculty user not found');
      return;
    }

    console.log('Found faculty user:', facultyUser.email);

    // Hash the correct password
    const correctPassword = 'lord123';
    const hashedPassword = await bcrypt.hash(correctPassword, 10);

    // Update the user's password
    await facultyUser.update({ password: hashedPassword });

    console.log('✅ Faculty password updated successfully');

    // Test the password
    const isValid = await facultyUser.comparePassword(correctPassword);
    console.log('Password test result:', isValid);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

fixFacultyPassword();