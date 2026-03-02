const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  completedLectures: [{
    lecture: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    timeSpent: {
      type: Number, // in minutes
      default: 0
    }
  }],
  overallProgress: {
    type: Number, // percentage 0-100
    default: 0,
    min: 0,
    max: 100
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create compound index to ensure one progress record per user-course combination
progressSchema.index({ user: 1, course: 1 }, { unique: true });

// Method to update progress when a lecture is completed
progressSchema.methods.markLectureComplete = function(lectureId, timeSpent = 0) {
  const existingLecture = this.completedLectures.find(
    cl => cl.lecture.toString() === lectureId.toString()
  );

  if (!existingLecture) {
    this.completedLectures.push({
      lecture: lectureId,
      completedAt: new Date(),
      timeSpent: timeSpent
    });
  } else {
    existingLecture.timeSpent += timeSpent;
  }

  this.lastAccessedAt = new Date();
  this.calculateProgress();
};

// Method to calculate overall progress
progressSchema.methods.calculateProgress = async function() {
  try {
    // Import Course model here to avoid circular dependency
    const Course = mongoose.model('Course');
    const course = await Course.findById(this.course);
    
    if (!course || course.lectures.length === 0) {
      this.overallProgress = 0;
      this.isCompleted = false;
      return;
    }

    const totalLectures = course.lectures.length;
    const completedCount = this.completedLectures.length;
    this.overallProgress = Math.round((completedCount / totalLectures) * 100);

    console.log(`📊 Calculating progress for course ${this.course}:`, {
      totalLectures,
      completedCount,
      overallProgress: this.overallProgress
    });

    // Mark course as completed if all lectures are done
    if (this.overallProgress >= 100 && !this.isCompleted) {
      this.isCompleted = true;
      this.completedAt = new Date();
      console.log(`✅ Course completed for user ${this.user}, course ${this.course}`);
    } else if (this.overallProgress < 100 && this.isCompleted) {
      // If progress was somehow reduced below 100, unmark as completed
      this.isCompleted = false;
      this.completedAt = undefined;
      console.log(`❌ Course unmarked as completed for user ${this.user}, course ${this.course}`);
    }
  } catch (error) {
    console.error('Error calculating progress:', error);
  }
};

// Static method to find or create progress record
progressSchema.statics.findOrCreate = async function(userId, courseId) {
  try {
    let progress = await this.findOne({ user: userId, course: courseId })
      .populate('course', 'title lectures');
    
    if (!progress) {
      progress = new this({
        user: userId,
        course: courseId
      });
      await progress.save();
      progress = await this.findById(progress._id)
        .populate('course', 'title lectures');
    }
    
    return progress;
  } catch (error) {
    console.error('Error finding or creating progress:', error);
    throw error;
  }
};

module.exports = mongoose.model('Progress', progressSchema);
