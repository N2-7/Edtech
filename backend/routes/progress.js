const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { protect } = require('../middleware/auth');

// Get user's progress for a specific course
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    let progress = await Progress.findOne({ user: userId, course: courseId })
      .populate('course', 'title lectures')
      .populate('completedLectures.lecture', 'title duration');

    if (!progress) {
      // Create initial progress record
      progress = await Progress.findOrCreate(userId, courseId);
    }

    res.json({
      success: true,
      progress: {
        courseId: progress.course._id,
        courseTitle: progress.course.title,
        overallProgress: progress.overallProgress,
        isCompleted: progress.isCompleted,
        completedAt: progress.completedAt,
        lastAccessedAt: progress.lastAccessedAt,
        totalLectures: progress.course.lectures.length,
        completedLectures: progress.completedLectures.map(cl => ({
          lectureId: cl.lecture._id,
          title: cl.lecture.title,
          duration: cl.lecture.duration,
          completedAt: cl.completedAt,
          timeSpent: cl.timeSpent
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch progress'
    });
  }
});

// Mark lecture as completed
router.post('/course/:courseId/lecture/:lectureId/complete', protect, async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;
    const userId = req.user.id;
    const { timeSpent = 0 } = req.body;

    console.log('🔍 Mark lecture complete request:', {
      courseId,
      lectureId,
      userId,
      timeSpent
    });

    let progress = await Progress.findOne({ user: userId, course: courseId });
    
    if (!progress) {
      progress = await Progress.findOrCreate(userId, courseId);
    }

    console.log('📊 Progress before marking lecture:', {
      completedLectures: progress.completedLectures.length,
      overallProgress: progress.overallProgress,
      isCompleted: progress.isCompleted
    });

    progress.markLectureComplete(lectureId, timeSpent);
    await progress.save();

    // Recalculate progress to ensure course completion is properly detected
    await progress.calculateProgress();
    await progress.save();

    console.log('📊 Progress after marking lecture:', {
      completedLectures: progress.completedLectures.length,
      overallProgress: progress.overallProgress,
      isCompleted: progress.isCompleted
    });

    res.json({
      success: true,
      message: 'Lecture marked as complete',
      progress: {
        overallProgress: progress.overallProgress,
        isCompleted: progress.isCompleted,
        completedLectures: progress.completedLectures.length
      }
    });
  } catch (error) {
    console.error('Error marking lecture complete:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark lecture as complete'
    });
  }
});

// Get all progress for the current user
router.get('/user', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    const progressRecords = await Progress.find({ user: userId })
      .populate('course', 'title instructor category level totalDuration')
      .populate('course.instructor', 'name')
      .sort({ lastAccessedAt: -1 });

    res.json({
      success: true,
      progress: progressRecords.map(record => ({
        courseId: record.course._id,
        courseTitle: record.course.title,
        instructor: record.course.instructor.name,
        category: record.course.category,
        level: record.course.level,
        overallProgress: record.overallProgress,
        isCompleted: record.isCompleted,
        completedAt: record.completedAt,
        lastAccessedAt: record.lastAccessedAt,
        totalLectures: record.course.lectures?.length || 0,
        completedLectures: record.completedLectures.length,
        totalDuration: record.course.totalDuration || 0
      }))
    });
  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user progress'
    });
  }
});

// Get completed courses for the current user
router.get('/completed', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    const completedCourses = await Progress.find({ 
      user: userId, 
      isCompleted: true 
    })
      .populate('course', 'title instructor category level totalDuration thumbnail thumbnailFile thumbnailType')
      .populate('course.instructor', 'name')
      .sort({ completedAt: -1 });

    res.json({
      success: true,
      completedCourses: completedCourses.map(record => ({
        courseId: record.course._id,
        courseTitle: record.course.title,
        instructor: record.course.instructor.name,
        category: record.course.category,
        level: record.course.level,
        completedAt: record.completedAt,
        totalDuration: record.course.totalDuration || 0,
        thumbnail: record.course.thumbnail,
        thumbnailFile: record.course.thumbnailFile,
        thumbnailType: record.course.thumbnailType
      }))
    });
  } catch (error) {
    console.error('Error fetching completed courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch completed courses'
    });
  }
});

module.exports = router;
