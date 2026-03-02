const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const listUsers = async () => {
  try {
    console.log('👥 Current Users in Database:');
    console.log('================================');
    
    const users = await User.find({}).select('name email role createdAt');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. 👤 ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🔑 Role: ${user.role}`);
      console.log(`   📅 Created: ${user.createdAt.toLocaleDateString()}`);
      console.log('');
    });
    
    console.log(`📊 Total Users: ${users.length}`);
    
    // Check instructor specifically
    const instructor = users.find(user => user.email === 'instructor@edunexis.com');
    if (instructor) {
      console.log('✅ Instructor account found:');
      console.log(`   📧 Login: instructor@edunexis.com`);
      console.log(`   🔑 Password: password123`);
    } else {
      console.log('❌ Instructor account not found');
    }
    
  } catch (error) {
    console.error('❌ Error listing users:', error);
  } finally {
    mongoose.connection.close();
  }
};

listUsers();
