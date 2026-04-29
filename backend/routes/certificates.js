const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');

// Generate certificate for completed course
router.post('/generate/:courseId', protect, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    console.log('🔍 Certificate generation request:', {
      courseId,
      userId
    });

    // Check if course is completed
    const progress = await Progress.findOne({ 
      user: userId, 
      course: courseId,
      isCompleted: true 
    });

    console.log('📊 Progress check for certificate:', {
      found: !!progress,
      isCompleted: progress?.isCompleted,
      overallProgress: progress?.overallProgress,
      completedLectures: progress?.completedLectures?.length
    });

    if (!progress) {
      // Also check if there's any progress record at all
      const anyProgress = await Progress.findOne({ 
        user: userId, 
        course: courseId 
      });
      
      console.log('📊 Any progress found:', {
        found: !!anyProgress,
        overallProgress: anyProgress?.overallProgress,
        isCompleted: anyProgress?.isCompleted,
        completedLectures: anyProgress?.completedLectures?.length
      });

      // Fallback: Check if all lectures are completed even if isCompleted flag is not set
      if (anyProgress && anyProgress.completedLectures && anyProgress.completedLectures.length > 0) {
        const Course = mongoose.model('Course');
        const course = await Course.findById(courseId);
        
        if (course && course.lectures && anyProgress.completedLectures.length === course.lectures.length) {
          console.log('🔄 Fallback: All lectures completed but isCompleted flag not set. Updating progress...');
          
          // Update the progress to mark as completed
          anyProgress.isCompleted = true;
          anyProgress.completedAt = new Date();
          anyProgress.overallProgress = 100;
          await anyProgress.save();
          
          // Use this progress for certificate generation
          progress = anyProgress;
        } else {
          return res.status(400).json({
            success: false,
            message: 'Course must be completed before generating certificate',
            debug: {
              found: !!anyProgress,
              isCompleted: anyProgress?.isCompleted,
              overallProgress: anyProgress?.overallProgress,
              completedLectures: anyProgress?.completedLectures?.length,
              totalLectures: course?.lectures?.length || 0
            }
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: 'Course must be completed before generating certificate'
        });
      }
    }

    // Generate certificate
    const certificate = await Certificate.generateCertificate(userId, courseId);

    console.log('✅ Certificate generated successfully:', {
      certificateId: certificate.certificateId,
      verificationCode: certificate.verificationCode
    });

    res.json({
      success: true,
      message: 'Certificate generated successfully',
      certificate: {
        id: certificate._id,
        certificateId: certificate.certificateId,
        verificationCode: certificate.verificationCode,
        issuedDate: certificate.issuedDate,
        completionDate: certificate.completionDate,
        courseTitle: certificate.courseTitle,
        instructorName: certificate.instructorName,
        studentName: certificate.studentName,
        totalDuration: certificate.totalDuration,
        grade: certificate.grade
      }
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate certificate'
    });
  }
});

// Get user's certificates
router.get('/my-certificates', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    const certificates = await Certificate.find({ user: userId })
      .populate('course', 'title category level thumbnail thumbnailFile thumbnailType')
      .sort({ issuedDate: -1 });

    res.json({
      success: true,
      certificates: certificates.map(cert => ({
        id: cert._id,
        certificateId: cert.certificateId,
        verificationCode: cert.verificationCode,
        issuedDate: cert.issuedDate,
        completionDate: cert.completionDate,
        courseTitle: cert.courseTitle,
        instructorName: cert.instructorName,
        studentName: cert.studentName,
        totalDuration: cert.totalDuration,
        grade: cert.grade,
        course: cert.course
      }))
    });
  } catch (error) {
    console.error('Error fetching certificates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificates'
    });
  }
});

// Get certificate by ID
router.get('/:certificateId', protect, async (req, res) => {
  try {
    const { certificateId } = req.params;
    const userId = req.user.id;

    const certificate = await Certificate.findOne({ 
      _id: certificateId, 
      user: userId 
    })
      .populate('course', 'title category level description');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.json({
      success: true,
      certificate: {
        id: certificate._id,
        certificateId: certificate.certificateId,
        verificationCode: certificate.verificationCode,
        issuedDate: certificate.issuedDate,
        completionDate: certificate.completionDate,
        courseTitle: certificate.courseTitle,
        instructorName: certificate.instructorName,
        studentName: certificate.studentName,
        studentEmail: certificate.studentEmail,
        totalDuration: certificate.totalDuration,
        grade: certificate.grade,
        course: certificate.course
      }
    });
  } catch (error) {
    console.error('Error fetching certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificate'
    });
  }
});

// Download certificate as PDF (placeholder for now)
router.get('/:certificateId/download', protect, async (req, res) => {
  try {
    const { certificateId } = req.params;
    const userId = req.user.id;

    const certificate = await Certificate.findOne({ 
      _id: certificateId, 
      user: userId 
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    // For now, return certificate data that can be used to generate PDF on frontend
    res.json({
      success: true,
      certificateData: {
        certificateId: certificate.certificateId,
        verificationCode: certificate.verificationCode,
        issuedDate: certificate.issuedDate,
        completionDate: certificate.completionDate,
        courseTitle: certificate.courseTitle,
        instructorName: certificate.instructorName,
        studentName: certificate.studentName,
        totalDuration: certificate.totalDuration,
        grade: certificate.grade
      }
    });
  } catch (error) {
    console.error('Error downloading certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download certificate'
    });
  }
});

module.exports = router;
