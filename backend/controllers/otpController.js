const OTP = require('../models/OTP');
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const { sendOTPEmail } = require('../utils/emailService');

// Generate and send OTP for course enrollment
const generateEnrollmentOTP = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is already enrolled
    if (course.enrolledStudents.includes(userId)) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    // Check if user is the instructor
    if (course.instructor.toString() === userId) {
      return res.status(400).json({ message: 'You cannot enroll in your own course' });
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate and save OTP
    const otpRecord = await OTP.createOTP(userId, courseId);

    // Send OTP email
    const emailSent = await sendOTPEmail(
      user.email,
      user.name,
      otpRecord.otp,
      course.title
    );

    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send OTP email' });
    }

    res.status(200).json({
      message: 'OTP sent to your email for enrollment verification',
      // Don't send the actual OTP in response for security
      emailSent: true
    });
  } catch (error) {
    console.error('Generate OTP error:', error);
    res.status(500).json({ message: 'Server error while generating OTP' });
  }
};

// Verify OTP and enroll in course
const verifyAndEnroll = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { otp } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!otp || otp.length !== 6) {
      return res.status(400).json({ message: 'Please provide a valid 6-digit OTP' });
    }

    // Find valid OTP record
    const otpRecord = await OTP.findOne({
      userId,
      courseId,
      isUsed: false
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'No OTP found for this enrollment request' });
    }

    // Verify OTP
    const isValidOTP = otpRecord.verifyOTP(otp);
    if (!isValidOTP) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Get course and user
    const course = await Course.findById(courseId);
    const user = await User.findById(userId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if already enrolled (double check)
    if (course.enrolledStudents.includes(userId)) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    // Enroll student in course
    course.enrolledStudents.push(userId);
    await course.save();

    // Add course to user's enrolled courses
    user.enrolledCourses.push(courseId);
    await user.save();

    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();

    // Optionally delete the OTP record after use
    await OTP.findByIdAndDelete(otpRecord._id);

    res.status(200).json({
      message: 'Congratulations! You have been successfully enrolled in the course',
      enrollment: {
        courseId: course._id,
        courseTitle: course.title,
        enrolledAt: new Date()
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error during enrollment verification' });
  }
};

// Resend OTP
const resendOTP = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete existing OTP and create new one
    await OTP.deleteMany({ userId, courseId });
    const otpRecord = await OTP.createOTP(userId, courseId);

    // Send OTP email
    const emailSent = await sendOTPEmail(
      user.email,
      user.name,
      otpRecord.otp,
      course.title
    );

    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to resend OTP email' });
    }

    res.status(200).json({
      message: 'OTP has been resent to your email',
      emailSent: true
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ message: 'Server error while resending OTP' });
  }
};

module.exports = {
  generateEnrollmentOTP,
  verifyAndEnroll,
  resendOTP
};
