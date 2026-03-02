const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const checkAdminAccount = async () => {
  try {
    console.log('🔍 Checking admin account...');
    
    // Find admin account
    const admin = await User.findOne({ email: 'edunexis3@gmail.com' });
    
    if (!admin) {
      console.log('❌ Admin account not found. Creating new one...');
      
      // Create new admin account
      const newAdmin = new User({
        name: 'Admin User',
        email: 'edunexis3@gmail.com',
        password: 'password123',
        role: 'admin'
      });
      
      await newAdmin.save();
      console.log('✅ New admin account created!');
      
    } else {
      console.log('✅ Admin account found!');
      console.log('📧 Email:', admin.email);
      console.log('👤 Name:', admin.name);
      console.log('🔑 Current Role:', admin.role);
      
      // Reset password to ensure it works
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      admin.password = hashedPassword;
      await admin.save();
      
      console.log('🔑 Password has been reset to: password123');
    }
    
    console.log('');
    console.log('👑 Admin Login Credentials:');
    console.log('📧 Email: edunexis3@gmail.com');
    console.log('🔑 Password: password123');
    console.log('👤 Role: admin');
    console.log('');
    console.log('✅ Try logging in now!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

checkAdminAccount();
