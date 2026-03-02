const mongoose = require('mongoose');
const Progress = require('./models/Progress');
const Course = require('./models/Course');
const User = require('./models/User');
require('dotenv').config();

const checkProgress = async () => {
  try {
    console.log('Connected to MongoDB');
    
    // Get all student users
    const students = await User.find({ role: 'student' });
    console.log(`Found ${students.length} student users`);
    
    for (const student of students) {
      console.log(`\n👤 Student: ${student.email} (${student.name})`);
      
      // Get all progress for this student
      const progressRecords = await Progress.find({ user: student._id })
        .populate('course', 'title lectures');
      
      if (progressRecords.length === 0) {
        console.log('  ❌ No progress records found');
        continue;
      }
      
      for (const progress of progressRecords) {
        console.log(`\n  📚 Course: ${progress.course.title}`);
        console.log(`  📊 Progress: ${progress.overallProgress}%`);
        console.log(`  ✅ Completed: ${progress.isCompleted}`);
        console.log(`  📝 Completed Lectures: ${progress.completedLectures.length}/${progress.course.lectures.length}`);
        console.log(`  🕐 Completed At: ${progress.completedAt || 'Not completed'}`);
        
        // Show lecture details
        if (progress.completedLectures.length > 0) {
          console.log('  📋 Completed Lecture IDs:');
          progress.completedLectures.forEach((cl, index) => {
            console.log(`    ${index + 1}. Lecture ID: ${cl.lecture} (completed: ${cl.completedAt})`);
          });
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech')
  .then(checkProgress)
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
