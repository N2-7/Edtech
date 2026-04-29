const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be an integer between 1 and 5'
    }
  },
  reviewText: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 1000
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate reviews from same user for same course
reviewSchema.index({ user: 1, course: 1 }, { unique: true });

// Static method to calculate average rating for a course
reviewSchema.statics.calculateAverageRating = async function(courseId) {
  const stats = await this.aggregate([
    {
      $match: { course: courseId }
    },
    {
      $group: {
        _id: '$course',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('Course').findByIdAndUpdate(courseId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10, // Round to 1 decimal
      totalReviews: stats[0].totalReviews
    });
  } else {
    await mongoose.model('Course').findByIdAndUpdate(courseId, {
      averageRating: 0,
      totalReviews: 0
    });
  }

  return stats[0] || { averageRating: 0, totalReviews: 0 };
};

// Post-save middleware to update course rating
reviewSchema.post('save', async function() {
  await this.constructor.calculateAverageRating(this.course);
});

// Post-remove middleware to update course rating
reviewSchema.post('remove', async function() {
  await this.constructor.calculateAverageRating(this.course);
});

// Pre-save middleware to validate content
reviewSchema.pre('save', function(next) {
  // Check for inappropriate content (basic validation)
  const inappropriateWords = ['spam', 'fake', 'scam', 'fraud'];
  const reviewText = this.reviewText.toLowerCase();
  
  for (const word of inappropriateWords) {
    if (reviewText.includes(word)) {
      return next(new Error('Review contains inappropriate content'));
    }
  }

  next();
});

module.exports = mongoose.model('Review', reviewSchema);
