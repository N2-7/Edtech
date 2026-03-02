const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const verifyFix = async () => {
  try {
    console.log('🔍 Verifying instructor course fix...');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech');
    
    // Find instructor
    const instructor = await User.findOne({ email: 'instructor@edunexis.com' });
    if (!instructor) {
      console.log('❌ Instructor not found');
      return;
    }
    
    // Find ML course with instructor populated
    const mlCourse = await Course.findOne({ title: /machine learning/i }).populate('instructor', 'name email');
    if (!mlCourse) {
      console.log('❌ ML Course not found');
      return;
    }
    
    console.log('👨‍🏫 Instructor:', instructor.name);
    console.log('🤖 ML Course:', mlCourse.title);
    console.log('👨‍🏫 Course Instructor:', mlCourse.instructor.name);
    console.log('🆚 IDs Match:', instructor._id.toString() === mlCourse.instructor._id.toString());
    
    if (instructor._id.toString() === mlCourse.instructor._id.toString()) {
      console.log('✅ SUCCESS: Instructor can now see ML course!');
    } else {
      console.log('❌ FAILED: Still mismatched');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
};

verifyFix();
