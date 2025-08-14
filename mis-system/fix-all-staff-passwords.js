const bcrypt = require('bcryptjs');
const User = require('./models/User');
const { sequelize } = require('./database-config');

// Common passwords for staff accounts - you can modify these
const staffPasswords = {
  'candido@gmail.com': 'candido123',
  'bufete@gmail.com': 'lord123',
  // Add more staff accounts here as needed
};

async function fixAllStaffPasswords() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MIS database');

    // Get all staff users (non-admin, non-student)
    const staffUsers = await User.findAll({
      where: {
        role: ['registrar', 'cashier', 'faculty', 'accounting']
      }
    });

    console.log(`Found ${staffUsers.length} staff users`);

    for (const user of staffUsers) {
      const email = user.email;
      const password = staffPasswords[email];

      if (password) {
        console.log(`Fixing password for ${email} (${user.role})`);
        
        // Hash the correct password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Update the user's password
        await user.update({ password: hashedPassword });
        
        // Test the password
        const isValid = await user.comparePassword(password);
        console.log(`✅ ${email} password test result:`, isValid);
      } else {
        console.log(`⚠️  No password defined for ${email}`);
      }
    }

    console.log('✅ All staff passwords have been processed');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

fixAllStaffPasswords();