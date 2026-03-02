const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createDemoAccounts = async () => {
  try {
    console.log('🔍 Creating demo accounts...');
    
    const demoAccounts = [
      {
        name: 'Admin User',
        email: 'admin@edunexis.com',
        password: 'password123',
        role: 'admin'
      },
      {
        name: 'Instructor User',
        email: 'instructor@edunexis.com',
        password: 'password123',
        role: 'instructor'
      },
      {
        name: 'Student User',
        email: 'student@edunexis.com',
        password: 'password123',
        role: 'student'
      }
    ];

    for (const account of demoAccounts) {
      try {
        // Delete existing user to ensure clean creation
        await User.deleteOne({ email: account.email });
        
        // Create new user with fresh password
        const newUser = new User(account);
        await newUser.save();
        console.log(`✅ Created new ${account.role} account: ${account.email}`);
        
        // Verify the password works
        const testUser = await User.findOne({ email: account.email });
        const bcrypt = require('bcryptjs');
        const isMatch = await bcrypt.compare(account.password, testUser.password);
        console.log(`🔑 Password verification for ${account.email}: ${isMatch ? 'PASS' : 'FAIL'}`);
        
      } catch (error) {
        console.error(`❌ Error creating ${account.email}:`, error.message);
      }
    }
    
    console.log('');
    console.log('🎉 Demo Accounts Created:');
    console.log('');
    console.log('👑 Admin Account:');
    console.log('📧 Email: admin@edunexis.com');
    console.log('🔑 Password: password123');
    console.log('👤 Role: admin');
    console.log('');
    console.log('👨‍🏫 Instructor Account:');
    console.log('📧 Email: instructor@edunexis.com');
    console.log('🔑 Password: password123');
    console.log('👤 Role: instructor');
    console.log('');
    console.log('👨‍🎓 Student Account:');
    console.log('📧 Email: student@edunexis.com');
    console.log('🔑 Password: password123');
    console.log('👤 Role: student');
    console.log('');
    console.log('✅ All demo accounts are ready for testing!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

createDemoAccounts();
