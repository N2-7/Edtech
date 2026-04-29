const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Lecture title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Lecture description is required'],
    trim: true
  },
  videoUrl: {
    type: String,
    default: ''
  },
  videoFile: {
    type: String,
    default: ''
  },
  videoType: {
    type: String,
    enum: ['url', 'upload'],
    default: 'url'
  },
  duration: {
    type: Number, // in minutes
    default: 0
  },
  transcript: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Other']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  lectures: [lectureSchema],
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  thumbnail: {
    type: String,
    default: ''
  },
  thumbnailType: {
    type: String,
    enum: ['url', 'upload'],
    default: 'url'
  },
  thumbnailFile: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    default: 0
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Virtual for total lecture duration
courseSchema.virtual('totalDuration').get(function() {
  if (!this.lectures || this.lectures.length === 0) {
    return 0;
  }
  return this.lectures.reduce((total, lecture) => total + (lecture.duration || 0), 0);
});

// Virtual for number of lectures
courseSchema.virtual('lectureCount').get(function() {
  if (!this.lectures) {
    return 0;
  }
  return this.lectures.length;
});

// Ensure virtuals are included in JSON output
courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);
