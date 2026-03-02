const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const fixInstructorCourse = async () => {
  try {
    console.log('🔧 Fixing instructor course assignment...');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech');
    
    // Find instructor
    const instructor = await User.findOne({ email: 'instructor@edunexis.com' });
    if (!instructor) {
      console.log('❌ Instructor not found');
      return;
    }
    
    console.log('👨‍🏫 Instructor ID:', instructor._id);
    
    // Find ML course
    const mlCourse = await Course.findOne({ title: /machine learning/i });
    if (!mlCourse) {
      console.log('❌ ML Course not found');
      return;
    }
    
    console.log('🤖 Current ML Course instructor:', mlCourse.instructor);
    console.log('🆚 Should be instructor ID:', instructor._id);
    
    // Update course to use correct instructor
    if (mlCourse.instructor.toString() !== instructor._id.toString()) {
      console.log('🔄 Updating ML course instructor...');
      
      await Course.updateOne(
        { _id: mlCourse._id },
        { instructor: instructor._id }
      );
      
      console.log('✅ ML Course instructor updated!');
      
      // Verify update
      const updatedCourse = await Course.findById(mlCourse._id);
      console.log('👨‍🏫 New instructor:', updatedCourse.instructor);
    } else {
      console.log('✅ Instructor already assigned correctly');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
};

fixInstructorCourse();
