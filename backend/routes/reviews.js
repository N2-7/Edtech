const express = require('express');
const ReviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Create a new review
router.post('/', ReviewController.createReview);

// Get user's review for a specific course
router.get('/user/:courseId', ReviewController.getUserReview);

// Get all reviews by current user
router.get('/user', ReviewController.getUserReviews);

// Get reviews for a course (public - no auth needed for this one)
router.get('/course/:courseId', ReviewController.getCourseReviews);

// Update a review
router.put('/:reviewId', ReviewController.updateReview);

// Delete a review
router.delete('/:reviewId', ReviewController.deleteReview);

module.exports = router;
