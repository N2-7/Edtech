const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
require('dotenv').config();

const checkInstructorCourses = async () => {
  try {
    console.log('🔍 Checking instructor dashboard course visibility...');
    
    // Find instructor
    const instructor = await User.findOne({ email: 'instructor@edunexis.com' });
    if (instructor) {
      console.log('👨‍🏫 Instructor found:', instructor.name, 'ID:', instructor._id);
      
      // Find all courses by this instructor
      const instructorCourses = await Course.find({ instructor: instructor._id });
      console.log('📚 Instructor courses found:', instructorCourses.length);
      
      instructorCourses.forEach((course, index) => {
        console.log(`  ${index + 1}. ${course.title}`);
        console.log(`     Instructor ID: ${course.instructor}`);
        console.log(`     Course ID: ${course._id}`);
      });
      
      // Check ML course specifically
      const mlCourse = await Course.findOne({ title: /machine learning/i });
      if (mlCourse) {
        console.log('🤖 ML Course found:', mlCourse.title);
        console.log('👨‍🏫 ML Course instructor ID:', mlCourse.instructor);
        console.log('🆚 Instructor ID match:', mlCourse.instructor.toString() === instructor._id.toString());
        
        if (mlCourse.instructor.toString() !== instructor._id.toString()) {
          console.log('❌ INSTRUCTOR MISMATCH - This is the problem!');
        } else {
          console.log('✅ Instructor matches - course should be visible');
        }
      } else {
        console.log('❌ ML Course not found');
      }
    } else {
      console.log('❌ Instructor not found');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

checkInstructorCourses();
