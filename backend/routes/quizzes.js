const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getInstructorQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getAvailableQuizzes,
  submitQuiz,
  getQuizSubmissions
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');

// Instructor routes
router.post('/', protect, authorize('instructor', 'admin'), createQuiz);
router.get('/instructor', protect, authorize('instructor', 'admin'), getInstructorQuizzes);
router.get('/instructor/submissions', protect, authorize('instructor', 'admin'), getQuizSubmissions);
router.put('/:id', protect, authorize('instructor', 'admin'), updateQuiz);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteQuiz);

// Student routes (must come before /:id)
router.get('/available', protect, authorize('student'), getAvailableQuizzes);

// Generic routes (must come last)
router.get('/:id', protect, getQuizById);
router.post('/:id/submit', protect, authorize('student'), submitQuiz);

module.exports = router;
