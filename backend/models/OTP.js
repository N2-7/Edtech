const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course ID is required']
  },
  otp: {
    type: String,
    required: [true, 'OTP is required']
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiry time is required'],
    default: Date.now,
    expires: 300 // Auto-delete after 5 minutes (300 seconds)
  },
  isUsed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient queries
otpSchema.index({ userId: 1, courseId: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Static method to generate OTP
otpSchema.statics.generateOTP = function() {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Static method to create and save OTP
otpSchema.statics.createOTP = async function(userId, courseId) {
  // Delete any existing OTP for this user and course
  await this.deleteMany({ userId, courseId });
  
  // Generate new OTP
  const otp = this.generateOTP();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
  
  // Save new OTP
  const newOTP = await this.create({
    userId,
    courseId,
    otp,
    expiresAt
  });
  
  return newOTP;
};

// Instance method to verify OTP
otpSchema.methods.verifyOTP = function(enteredOTP) {
  return this.otp === enteredOTP && 
         this.expiresAt > new Date() && 
         !this.isUsed;
};

module.exports = mongoose.model('OTP', otpSchema);
