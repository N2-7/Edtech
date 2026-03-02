const Course = require('../models/Course');
const User = require('../models/User');

// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      message: 'Courses retrieved successfully',
      courses
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error while fetching courses' });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email')
      .populate('enrolledStudents', 'name email');
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.status(200).json({
      message: 'Course retrieved successfully',
      course
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Server error while fetching course' });
  }
};

// Create new course (Instructor only)
const createCourse = async (req, res) => {
  try {
    const { title, description, category, thumbnail, thumbnailType, price, level } = req.body;
    
    let courseData = {
      title,
      description,
      category,
      instructor: req.user.id,
      price: price || 0,
      level: level || 'Beginner'
    };

    // Handle thumbnail upload or URL
    if (req.file && req.file.fieldname === 'thumbnail') {
      // Thumbnail file uploaded
      courseData.thumbnailFile = `/uploads/${req.file.filename}`;
      courseData.thumbnailType = 'upload';
      courseData.thumbnail = ''; // Clear URL if file is uploaded
    } else if (thumbnail) {
      // Thumbnail URL provided
      courseData.thumbnail = thumbnail;
      courseData.thumbnailType = 'url';
      courseData.thumbnailFile = ''; // Clear file if URL is provided
    }
    
    const course = await Course.create(courseData);
    
    const populatedCourse = await Course.findById(course._id)
      .populate('instructor', 'name email');
    
    res.status(201).json({
      message: 'Course created successfully',
      course: populatedCourse
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error while creating course' });
  }
};

// Update course (Instructor only)
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this course' });
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('instructor', 'name email');
    
    res.status(200).json({
      message: 'Course updated successfully',
      course: updatedCourse
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error while updating course' });
  }
};

// Delete course (Instructor or Admin only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this course' });
    }
    
    await Course.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error while deleting course' });
  }
};

// Add lecture to course (Instructor only)
const addLecture = async (req, res) => {
  try {
    const { title, description, videoUrl, duration } = req.body;
    const courseId = req.params.id;
    
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if user is the instructor or admin
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add lectures to this course' });
    }
    
    let lectureData = {
      title,
      description,
      duration: duration || 0
    };

    // Handle video upload or URL
    if (req.file) {
      // Video file uploaded
      lectureData.videoFile = `/uploads/${req.file.filename}`;
      lectureData.videoType = 'upload';
      lectureData.videoUrl = ''; // Clear URL if file is uploaded
    } else if (videoUrl) {
      // Video URL provided
      lectureData.videoUrl = videoUrl;
      lectureData.videoType = 'url';
      lectureData.videoFile = ''; // Clear file if URL is provided
    } else {
      return res.status(400).json({ message: 'Please provide either a video file or video URL' });
    }
    
    course.lectures.push(lectureData);
    await course.save();
    
    const updatedCourse = await Course.findById(courseId)
      .populate('instructor', 'name email');
    
    res.status(201).json({
      message: 'Lecture added successfully',
      course: updatedCourse
    });
  } catch (error) {
    console.error('Add lecture error:', error);
    res.status(500).json({ message: 'Server error while adding lecture' });
  }
};

// Upload video file (Instructor only)
const uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file uploaded' });
    }

    // Return uploaded file info
    res.status(200).json({
      message: 'Video uploaded successfully',
      fileName: req.file.filename,
      filePath: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    console.error('Upload video error:', error);
    res.status(500).json({ message: 'Server error while uploading video' });
  }
};

// Get instructor's courses
const getInstructorCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user.id })
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      message: 'Instructor courses retrieved successfully',
      courses
    });
  } catch (error) {
    console.error('Get instructor courses error:', error);
    res.status(500).json({ message: 'Server error while fetching instructor courses' });
  }
};

// Get student's enrolled courses
const getEnrolledCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'enrolledCourses',
      populate: {
        path: 'instructor',
        select: 'name email'
      }
    });
    
    res.status(200).json({
      message: 'Enrolled courses retrieved successfully',
      courses: user.enrolledCourses
    });
  } catch (error) {
    console.error('Get enrolled courses error:', error);
    res.status(500).json({ message: 'Server error while fetching enrolled courses' });
  }
};

// Upload course thumbnail image (Instructor only)
const uploadThumbnail = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    // Return uploaded file info
    res.status(200).json({
      message: 'Thumbnail uploaded successfully',
      fileName: req.file.filename,
      filePath: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    console.error('Upload thumbnail error:', error);
    res.status(500).json({ message: 'Server error while uploading thumbnail' });
  }
};

// Delete lecture
const deleteLecture = async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;
    const userId = req.user.id;

    // Find course and verify instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is the course instructor
    if (course.instructor.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete lecture' });
    }

    // Remove lecture from course
    course.lectures.pull({ _id: lectureId });
    await course.save();

    // Also remove from any progress records
    const Progress = require('../models/Progress');
    await Progress.updateMany(
      { course: courseId },
      { $pull: { completedLectures: { lecture: lectureId } } }
    );

    res.status(200).json({ message: 'Lecture deleted successfully' });
  } catch (error) {
    console.error('Delete lecture error:', error);
    res.status(500).json({ message: 'Server error while deleting lecture' });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addLecture,
  uploadVideo,
  uploadThumbnail,
  getInstructorCourses,
  getEnrolledCourses,
  deleteLecture
};
