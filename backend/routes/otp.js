const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  generateEnrollmentOTP,
  verifyAndEnroll,
  resendOTP
} = require('../controllers/otpController');

// Student only routes
router.post('/enroll/:courseId/generate', protect, authorize('student'), generateEnrollmentOTP);
router.post('/enroll/:courseId/verify', protect, authorize('student'), verifyAndEnroll);
router.post('/enroll/:courseId/resend', protect, authorize('student'), resendOTP);

module.exports = router;
