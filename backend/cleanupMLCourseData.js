const mongoose = require('mongoose');
const Progress = require('./models/Progress');
const Certificate = require('./models/Certificate');
require('dotenv').config();

const cleanupMLCourseData = async () => {
  try {
    console.log('Connected to MongoDB');
    
    // Find and remove progress records for ML course
    const mlProgressRecords = await Progress.find({}).populate('course', 'title category');
    const mlProgress = mlProgressRecords.filter(record => 
      record.course && record.course.category === 'Machine Learning'
    );
    
    if (mlProgress.length > 0) {
      console.log(`Found ${mlProgress.length} progress records for ML course`);
      for (const record of mlProgress) {
        await Progress.findByIdAndDelete(record._id);
        console.log(`Deleted progress record for user: ${record.user}`);
      }
    } else {
      console.log('No progress records found for ML course');
    }
    
    // Find and remove certificates for ML course
    const mlCertificates = await Certificate.find({}).populate('course', 'title category');
    const mlCerts = mlCertificates.filter(cert => 
      cert.course && cert.course.category === 'Machine Learning'
    );
    
    if (mlCerts.length > 0) {
      console.log(`Found ${mlCerts.length} certificates for ML course`);
      for (const cert of mlCerts) {
        await Certificate.findByIdAndDelete(cert._id);
        console.log(`Deleted certificate for user: ${cert.user}`);
      }
    } else {
      console.log('No certificates found for ML course');
    }
    
    console.log('✅ ML course data cleanup completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edtech')
  .then(cleanupMLCourseData)
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
