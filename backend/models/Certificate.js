const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  certificateId: {
    type: String,
    required: true,
    unique: true
  },
  issuedDate: {
    type: Date,
    default: Date.now
  },
  completionDate: {
    type: Date,
    required: true
  },
  totalDuration: {
    type: Number, // in minutes
    required: true
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'Pass'],
    default: 'Pass'
  },
  instructorName: {
    type: String,
    required: true
  },
  courseTitle: {
    type: String,
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  studentEmail: {
    type: String,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationCode: {
    type: String,
    unique: true,
    required: true
  }
}, {
  timestamps: true
});

// Generate unique certificate ID
certificateSchema.pre('save', async function(next) {
  if (!this.certificateId) {
    const Certificate = mongoose.model('Certificate');
    const count = await Certificate.countDocuments();
    this.certificateId = `CERT-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  }
  
  if (!this.verificationCode) {
    this.verificationCode = this.generateVerificationCode();
  }
  
  next();
});

// Method to generate verification code
certificateSchema.methods.generateVerificationCode = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Static method to generate certificate
certificateSchema.statics.generateCertificate = async function(userId, courseId) {
  try {
    const User = mongoose.model('User');
    const Course = mongoose.model('Course');
    const Progress = mongoose.model('Progress');
    
    const user = await User.findById(userId);
    const course = await Course.findById(courseId).populate('instructor', 'name');
    const progress = await Progress.findOne({ user: userId, course: courseId });
    
    if (!user || !course || !progress || !progress.isCompleted) {
      throw new Error('Cannot generate certificate: Course not completed or invalid data');
    }
    
    // Check if certificate already exists
    const existingCertificate = await this.findOne({ user: userId, course: courseId });
    if (existingCertificate) {
      return existingCertificate;
    }
    
    // Generate certificate ID and verification code
    const Certificate = mongoose.model('Certificate');
    const count = await Certificate.countDocuments();
    const certificateId = `CERT-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
    
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let verificationCode = '';
    for (let i = 0; i < 8; i++) {
      verificationCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    const certificate = new this({
      user: userId,
      course: courseId,
      certificateId: certificateId,
      verificationCode: verificationCode,
      completionDate: progress.completedAt,
      totalDuration: course.totalDuration || 0,
      instructorName: course.instructor.name,
      courseTitle: course.title,
      studentName: user.name,
      studentEmail: user.email
    });
    
    console.log('🔍 Creating certificate with:', {
      certificateId,
      verificationCode,
      userId,
      courseId
    });
    
    await certificate.save();
    return certificate;
  } catch (error) {
    console.error('Error generating certificate:', error);
    throw error;
  }
};

module.exports = mongoose.model('Certificate', certificateSchema);
