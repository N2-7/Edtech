const mongoose = require('mongoose');
const Progress = require('./models/Progress');
const Course = require('./models/Course');
require('dotenv').config();

const simpleFixProgress = async () => {
  try {
    console.log('Connected to MongoDB');
    
    // Get all progress records
    const progressRecords = await Progress.find({});
    console.log(`Found ${progressRecords.length} progress records to fix`);
    
    for (const progress of progressRecords) {
      console.log(`\n🔧 Fixing progress for user ${progress.user}, course ${progress.course}`);
      console.log(`Before: ${progress.overallProgress}% completed, isCompleted: ${progress.isCompleted}`);
      
      // Get the course to find total lectures
      const course = await Course.findById(progress.course);
      if (!course) {
        console.log('❌ Course not found, skipping...');
        continue;
      }
      
      const totalLectures = course.lectures.length;
      const completedCount = progress.completedLectures.length;
      const newProgress = Math.round((completedCount / totalLectures) * 100);
      
      console.log(`📊 Course has ${totalLectures} lectures, completed: ${completedCount}`);
      console.log(`📊 New progress: ${newProgress}%`);
      
      // Update progress
      progress.overallProgress = newProgress;
      
      // Mark as completed if 100%
      if (newProgress >= 100 && !progress.isCompleted) {
        progress.isCompleted = true;
        progress.completedAt = new Date();
        console.log('✅ Marked as completed!');
      } else if (newProgress >= 100) {
        console.log('✅ Already marked as completed');
      } else {
        console.log('❌ Not yet completed');
      }
      
      await progress.save();
      
      console.log(`After: ${progress.overallProgress}% completed, isCompleted: ${progress.isCompleted}`);
    }
    
    console.log('\n✅ All progress records fixed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech')
  .then(simpleFixProgress)
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
