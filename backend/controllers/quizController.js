const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const QuizSubmission = require('../models/QuizSubmission');

// Create a new quiz
const createQuiz = async (req, res) => {
  try {
    const { title, courseId, questions } = req.body;
    const instructorId = req.user.id;

    // Validate input
    if (!title || !courseId || !questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Quiz title, course ID, and at least one question are required'
      });
    }

    // Check if course exists and belongs to instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.instructor.toString() !== instructorId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only create quizzes for your own courses'
      });
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      if (!question.question || !question.options || question.options.length !== 4) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1}: Question text and 4 options are required`
        });
      }

      if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer > 3) {
        return res.status(400).json({
          success: false,
          message: `Question ${i + 1}: Correct answer must be between 0 and 3`
        });
      }
    }

    // Create quiz
    const quiz = new Quiz({
      title,
      course: courseId,
      instructor: instructorId,
      questions,
      isActive: true
    });

    await quiz.save();

    // Populate course and instructor details for response
    await quiz.populate('course', 'title');
    await quiz.populate('instructor', 'name email');

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: quiz
    });

  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating quiz'
    });
  }
};

// Get all quizzes for an instructor
const getInstructorQuizzes = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const { courseId } = req.query;

    let query = { instructor: instructorId };
    if (courseId) {
      query.course = courseId;
    }

    const quizzes = await Quiz.find(query)
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: quizzes
    });

  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching quizzes'
    });
  }
};

// Get a single quiz
const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const quiz = await Quiz.findById(id)
      .populate('course', 'title')
      .populate('instructor', 'name email');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if user has access to this quiz
    const course = await Course.findById(quiz.course._id);
    if (course.instructor.toString() !== userId && req.user.role !== 'admin' && !course.enrolledStudents.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this quiz'
      });
    }

    res.status(200).json({
      success: true,
      data: quiz
    });

  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching quiz'
    });
  }
};

// Update a quiz
const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, questions, isActive } = req.body;
    const instructorId = req.user.id;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if user owns this quiz
    if (quiz.instructor.toString() !== instructorId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own quizzes'
      });
    }

    // Update fields
    if (title) quiz.title = title;
    if (questions) {
      // Validate questions if provided
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        if (!question.question || !question.options || question.options.length !== 4) {
          return res.status(400).json({
            success: false,
            message: `Question ${i + 1}: Question text and 4 options are required`
          });
        }

        if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer > 3) {
          return res.status(400).json({
            success: false,
            message: `Question ${i + 1}: Correct answer must be between 0 and 3`
          });
        }
      }
      quiz.questions = questions;
    }
    if (typeof isActive === 'boolean') quiz.isActive = isActive;

    quiz.updatedAt = Date.now();
    await quiz.save();

    await quiz.populate('course', 'title');
    await quiz.populate('instructor', 'name email');

    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });

  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating quiz'
    });
  }
};

// Delete a quiz
const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const instructorId = req.user.id;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if user owns this quiz
    if (quiz.instructor.toString() !== instructorId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own quizzes'
      });
    }

    await Quiz.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting quiz'
    });
  }
};

// Get available quizzes for students
const getAvailableQuizzes = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { courseId } = req.query;

    // Get courses the student is enrolled in
    const enrolledCourses = await Course.find({ enrolledStudents: studentId }).select('_id');
    const courseIds = enrolledCourses.map(course => course._id);

    let query = {
      course: { $in: courseIds },
      isActive: true
    };

    if (courseId) {
      query.course = courseId;
    }

    const quizzes = await Quiz.find(query)
      .populate('course', 'title')
      .populate('instructor', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: quizzes
    });

  } catch (error) {
    console.error('Error fetching available quizzes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching available quizzes'
    });
  }
};

// Submit quiz answers
const submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const studentId = req.user.id;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Check if student is enrolled in the course
    const course = await Course.findById(quiz.course);
    if (!course.enrolledStudents.includes(studentId)) {
      return res.status(403).json({
        success: false,
        message: 'You must be enrolled in this course to take the quiz'
      });
    }

    // Validate answers
    if (!answers || answers.length !== quiz.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'All questions must be answered'
      });
    }

    // Calculate score
    let correctAnswers = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const totalQuestions = quiz.questions.length;
    const score = (correctAnswers / totalQuestions) * 100;
    const passed = score >= 60;

    // Save submission to database
    const submission = new QuizSubmission({
      quiz: id,
      student: studentId,
      course: quiz.course,
      score: Math.round(score * 100) / 100,
      totalQuestions,
      correctAnswers,
      answers,
      passed
    });

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        totalQuestions,
        correctAnswers,
        wrongAnswers: totalQuestions - correctAnswers,
        score: submission.score,
        passed
      }
    });

  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting quiz'
    });
  }
};

// Get all submissions for an instructor's quizzes
const getQuizSubmissions = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const { quizId, courseId } = req.query;

    // Find all quizzes owned by this instructor
    let quizQuery = { instructor: instructorId };
    if (quizId) quizQuery._id = quizId;
    if (courseId) quizQuery.course = courseId;

    const instructorQuizzes = await Quiz.find(quizQuery).select('_id');
    const quizIds = instructorQuizzes.map(q => q._id);

    // Fetch submissions for these quizzes
    const submissions = await QuizSubmission.find({ quiz: { $in: quizIds } })
      .populate('student', 'name email')
      .populate('quiz', 'title')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: submissions
    });

  } catch (error) {
    console.error('Error fetching quiz submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching submissions'
    });
  }
};

module.exports = {
  createQuiz,
  getInstructorQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getAvailableQuizzes,
  submitQuiz,
  getQuizSubmissions
};
