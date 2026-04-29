const Review = require('../models/Review');
const Course = require('../models/Course');
const mongoose = require('mongoose');

class ReviewController {
  // Create a new review
  static async createReview(req, res) {
    try {
      const { courseId, rating, reviewText } = req.body;
      const userId = req.user.id;

      // Validate input
      if (!courseId || !rating || !reviewText) {
        return res.status(400).json({
          success: false,
          message: 'Course ID, rating, and review text are required'
        });
      }

      // Validate rating
      if (rating < 1 || rating > 5 || !Number.isInteger(Number(rating))) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be an integer between 1 and 5'
        });
      }

      // Validate review text
      if (reviewText.trim().length < 10) {
        return res.status(400).json({
          success: false,
          message: 'Review text must be at least 10 characters long'
        });
      }

      if (reviewText.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Review text cannot exceed 1000 characters'
        });
      }

      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      // Check if user is enrolled in the course
      if (!course.enrolledStudents.includes(userId)) {
        return res.status(403).json({
          success: false,
          message: 'You must be enrolled in this course to leave a review'
        });
      }

      // Check if user has already reviewed this course
      const existingReview = await Review.findOne({ user: userId, course: courseId });
      if (existingReview) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this course. You can edit your existing review.',
          existingReview: true,
          reviewId: existingReview._id
        });
      }

      // Create new review
      const review = new Review({
        user: userId,
        course: courseId,
        rating: Number(rating),
        reviewText: reviewText.trim()
      });

      await review.save();

      // Populate user details for response
      await review.populate('user', 'name email');

      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        review
      });

    } catch (error) {
      console.error('Error creating review:', error);
      
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'You have already reviewed this course'
        });
      }

      if (error.message.includes('inappropriate content')) {
        return res.status(400).json({
          success: false,
          message: 'Review contains inappropriate content'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create review'
      });
    }
  }

  // Update an existing review
  static async updateReview(req, res) {
    try {
      const { reviewId } = req.params;
      const { rating, reviewText } = req.body;
      const userId = req.user.id;

      // Validate input
      if (!rating || !reviewText) {
        return res.status(400).json({
          success: false,
          message: 'Rating and review text are required'
        });
      }

      // Validate rating
      if (rating < 1 || rating > 5 || !Number.isInteger(Number(rating))) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be an integer between 1 and 5'
        });
      }

      // Validate review text
      if (reviewText.trim().length < 10) {
        return res.status(400).json({
          success: false,
          message: 'Review text must be at least 10 characters long'
        });
      }

      if (reviewText.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Review text cannot exceed 1000 characters'
        });
      }

      // Find and update review
      const review = await Review.findOne({ _id: reviewId, user: userId });
      
      if (!review) {
        return res.status(404).json({
          success: false,
          message: 'Review not found or you do not have permission to edit it'
        });
      }

      review.rating = Number(rating);
      review.reviewText = reviewText.trim();
      review.isEdited = true;
      review.editedAt = new Date();

      await review.save();

      // Populate user details for response
      await review.populate('user', 'name email');

      res.json({
        success: true,
        message: 'Review updated successfully',
        review
      });

    } catch (error) {
      console.error('Error updating review:', error);
      
      if (error.message.includes('inappropriate content')) {
        return res.status(400).json({
          success: false,
          message: 'Review contains inappropriate content'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update review'
      });
    }
  }

  // Delete a review
  static async deleteReview(req, res) {
    try {
      const { reviewId } = req.params;
      const userId = req.user.id;

      const review = await Review.findOne({ _id: reviewId, user: userId });
      
      if (!review) {
        return res.status(404).json({
          success: false,
          message: 'Review not found or you do not have permission to delete it'
        });
      }

      await Review.findByIdAndDelete(reviewId);

      res.json({
        success: true,
        message: 'Review deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting review:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete review'
      });
    }
  }

  // Get reviews for a course
  static async getCourseReviews(req, res) {
    try {
      const { courseId } = req.params;
      const { page = 1, limit = 10, sort = 'latest' } = req.query;

      // Validate courseId
      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid course ID'
        });
      }

      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      // Build sort options
      let sortOptions = {};
      switch (sort) {
        case 'highest':
          sortOptions = { rating: -1, createdAt: -1 };
          break;
        case 'lowest':
          sortOptions = { rating: 1, createdAt: -1 };
          break;
        case 'latest':
        default:
          sortOptions = { createdAt: -1 };
          break;
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Get reviews
      const reviews = await Review.find({ course: courseId })
        .populate('user', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));

      // Get total count
      const totalReviews = await Review.countDocuments({ course: courseId });

      // Calculate pagination info
      const totalPages = Math.ceil(totalReviews / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      res.json({
        success: true,
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalReviews,
          limit: parseInt(limit),
          hasNextPage,
          hasPrevPage
        },
        courseStats: {
          averageRating: course.averageRating || 0,
          totalReviews: course.totalReviews || 0
        }
      });

    } catch (error) {
      console.error('Error getting course reviews:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get reviews'
      });
    }
  }

  // Get user's review for a specific course
  static async getUserReview(req, res) {
    try {
      const { courseId } = req.params;
      const userId = req.user.id;

      const review = await Review.findOne({ user: userId, course: courseId })
        .populate('user', 'name email');

      if (!review) {
        return res.json({
          success: true,
          review: null
        });
      }

      res.json({
        success: true,
        review
      });

    } catch (error) {
      console.error('Error getting user review:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get review'
      });
    }
  }

  // Get all reviews by a user
  static async getUserReviews(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 10 } = req.query;

      const skip = (page - 1) * limit;

      const reviews = await Review.find({ user: userId })
        .populate('course', 'title category thumbnail')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const totalReviews = await Review.countDocuments({ user: userId });

      res.json({
        success: true,
        reviews,
        totalReviews
      });

    } catch (error) {
      console.error('Error getting user reviews:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get reviews'
      });
    }
  }
}

module.exports = ReviewController;
