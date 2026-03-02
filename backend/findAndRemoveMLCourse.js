const mongoose = require('mongoose');
const Course = require('./models/Course');
const User = require('./models/User');
require('dotenv').config();

const findAndRemoveMLCourse = async () => {
  try {
    console.log('Connected to MongoDB');
    
    // Find all courses
    const courses = await Course.find({});
    console.log('All courses in database:');
    courses.forEach(course => {
      console.log(`- ${course.title} (Category: ${course.category}, ID: ${course._id})`);
    });
    
    // Find ML course specifically
    const mlCourse = await Course.findOne({ category: 'Machine Learning' });
    if (mlCourse) {
      console.log('\nFound ML course:', mlCourse.title);
      console.log('Course ID:', mlCourse._id);
      
      // Remove ML course from all enrolled students
      console.log('Removing ML course from enrolled students...');
      await User.updateMany(
        { enrolledCourses: mlCourse._id },
        { $pull: { enrolledCourses: mlCourse._id } }
      );
      
      // Delete the ML course
      await Course.findByIdAndDelete(mlCourse._id);
      console.log('✅ ML course deleted successfully!');
      
    } else {
      console.log('\nNo ML course found');
    }
    
    // Verify removal
    const remainingCourses = await Course.find({});
    console.log('\nRemaining courses after removal:');
    remainingCourses.forEach(course => {
      console.log(`- ${course.title} (Category: ${course.category})`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech')
  .then(findAndRemoveMLCourse)
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
