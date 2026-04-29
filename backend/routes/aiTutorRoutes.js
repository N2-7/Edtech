const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { askAITutor } = require('../controllers/aiTutorController');

// Route to ask AI tutor a question
router.post('/courses/:courseId/lectures/:lectureId/ask', protect, askAITutor);

module.exports = router;
