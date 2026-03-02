const mongoose = require('mongoose');
const Progress = require('./models/Progress');
require('dotenv').config();

const fixProgress = async () => {
  try {
    console.log('Connected to MongoDB');
    
    // Get all progress records
    const progressRecords = await Progress.find({});
    console.log(`Found ${progressRecords.length} progress records to fix`);
    
    for (const progress of progressRecords) {
      console.log(`\n🔧 Fixing progress for user ${progress.user}, course ${progress.course}`);
      console.log(`Before: ${progress.overallProgress}% completed, isCompleted: ${progress.isCompleted}`);
      
      // Recalculate progress
      await progress.calculateProgress();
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
  .then(fixProgress)
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
