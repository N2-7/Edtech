const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const debugLogin = async () => {
  try {
    console.log('🔍 Debugging login process...');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech');
    
    // Test 1: Check if users exist
    const users = await User.find({});
    console.log(`👥 Found ${users.length} users in database`);
    
    // Test 2: Try to find admin user
    const admin = await User.findOne({ email: 'admin@edunexis.com' });
    if (admin) {
      console.log('👑 Admin user found:', admin.email);
      console.log('🔑 Password hash exists:', !!admin.password);
      
      // Test 3: Try to compare password
      const passwordCorrect = await bcrypt.compare('password123', admin.password);
      console.log('🔐 Password comparison result:', passwordCorrect ? '✅ CORRECT' : '❌ INCORRECT');
      
      if (passwordCorrect) {
        console.log('✅ Login should work for admin account!');
      } else {
        console.log('❌ Password comparison failed - this is the issue!');
      }
    } else {
      console.log('❌ Admin user not found');
    }
    
    // Test 4: Check user structure
    if (admin) {
      console.log('👤 Admin user structure:', {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        hasPassword: !!admin.password
      });
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  } finally {
    await mongoose.connection.close();
  }
};

debugLogin();
