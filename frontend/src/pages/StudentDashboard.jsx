import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BookOpen, Clock, Users, Award, Search, Filter, FileText } from 'lucide-react'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const StudentDashboard = () => {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [quizSubmissions, setQuizSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const categories = ['all', 'Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Other']

  useEffect(() => {
    fetchCourses()
    fetchEnrolledCourses()
    if (user && user.role === 'student') {
      fetchQuizzes()
      fetchQuizSubmissions()
    }
  }, [user])

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses')
      setCourses(res.data.courses)
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchEnrolledCourses = async () => {
    try {
      const res = await axios.get('/api/courses/student/enrolled')
      setEnrolledCourses(res.data.courses)
    } catch (error) {
      console.error('Error fetching enrolled courses:', error)
    }
  }

  const fetchQuizzes = async () => {
    try {
      console.log('🔍 Fetching quizzes for user:', user);
      const res = await axios.get('/api/quizzes/available');
      console.log('✅ Quizzes received:', res.data);
      setQuizzes(res.data.data || []);
    } catch (error) {
      console.error('❌ Error fetching quizzes:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Failed to fetch quizzes');
    }
  }

  const fetchQuizSubmissions = async () => {
    try {
      console.log('🔍 Fetching quiz submissions for student:', user);

      // Get all enrolled courses first
      const enrolledCoursesResponse = await axios.get('/api/courses/student/enrolled');
      const enrolledCourses = enrolledCoursesResponse.data.courses;

      // Fetch quizzes for each enrolled course to check if they've been submitted
      const allSubmissions = [];
      for (const course of enrolledCourses) {
        try {
          // Get available quizzes for this course
          const quizzesResponse = await axios.get(`/api/quizzes/available?courseId=${course._id}`);
          const availableQuizzes = quizzesResponse.data.data || [];

          // For each quiz, check if student has submitted it
          for (const quiz of availableQuizzes) {
            // Check if quiz has been submitted by checking localStorage or a submissions endpoint
            const submissionKey = `quiz_${quiz._id}_submitted`;
            const submittedQuiz = localStorage.getItem(submissionKey);

            if (submittedQuiz) {
              const submissionData = JSON.parse(submittedQuiz);
              allSubmissions.push({
                id: submissionData.id || quiz._id,
                quizId: quiz._id,
                quizTitle: quiz.title,
                courseTitle: course.title,
                submittedAt: new Date(submissionData.submittedAt),
                score: submissionData.score,
                totalQuestions: quiz.questions.length,
                correctAnswers: submissionData.correctAnswers,
                wrongAnswers: submissionData.wrongAnswers,
                timeSpent: submissionData.timeSpent || 0
              });
            }
          }
        } catch (error) {
          console.log(`❌ Error fetching submissions for course ${course.title}:`, error.message);
        }
      }

      setQuizSubmissions(allSubmissions);
      console.log('✅ Quiz submissions received:', allSubmissions.length);
    } catch (error) {
      console.error('❌ Error fetching quiz submissions:', error);
      toast.error('Failed to fetch quiz submissions');
    }
  }

  const handleEnroll = async (courseId) => {
    try {
      const res = await axios.post(`/api/otp/enroll/${courseId}/generate`)
      // Redirect to OTP verification page
      window.location.href = `/otp-verification/${courseId}`
    } catch (error) {
      console.error('Error initiating enrollment:', error)
      const message = error.response?.data?.message || 'Failed to initiate enrollment'
      toast.error(message)
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const isEnrolled = (courseId) => {
    return enrolledCourses.some(course => course._id === courseId)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600 mt-2">Explore and enroll in courses</p>
        </div>
        <Link
          to="/dashboard/certificates"
          className="btn btn-secondary flex items-center gap-2"
        >
          <Award size={18} />
          My Certificates
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Courses</p>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
              <p className="text-2xl font-bold text-gray-900">{enrolledCourses.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Quizzes</p>
              <p className="text-2xl font-bold text-gray-900">{quizzes.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Enrolled Courses */}
      {enrolledCourses.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Enrolled Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledCourses.map((course) => (
              <div key={course._id} className="card hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  {course.thumbnailType === 'upload' && course.thumbnailFile ? (
                    <img
                      src={`${API_URL}${course.thumbnailFile}`}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="h-12 w-12 text-primary-600" />
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs">
                      {course.category}
                    </span>
                    <span>{course.lectureCount || 0} lectures</span>
                  </div>

                  <div className="flex items-center text-sm text-gray-500">
                    <Users size={14} className="mr-1" />
                    <span>{course.instructor?.name}</span>
                  </div>

                  <div className="pt-3">
                    <Link
                      to={`/course/${course._id}`}
                      className="w-full btn btn-primary flex items-center justify-center"
                    >
                      Continue Learning
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Quizzes */}
      {quizzes.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Available Quizzes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="card hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-sm text-gray-500">
                      {quiz.questions.length} questions
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{quiz.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Course: {quiz.course.title}
                  </p>

                  <Link
                    to={`/dashboard/quiz/${quiz._id}`}
                    className="w-full btn btn-primary inline-flex items-center justify-center"
                  >
                    <FileText size={16} className="mr-2" />
                    Take Quiz
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quiz Submissions */}
      {quizSubmissions.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quiz Submissions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizSubmissions.map((submission) => (
              <div key={submission.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{submission.score}%</div>
                    <div className="text-sm text-gray-500">Score</div>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900 mb-2">{submission.quizTitle}</h3>
                <p className="text-sm text-gray-600 mb-4">{submission.courseTitle}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Questions:</span>
                    <span className="font-medium">{submission.totalQuestions}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Correct:</span>
                    <span className="font-medium text-green-600">{submission.correctAnswers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Wrong:</span>
                    <span className="font-medium text-red-600">{submission.wrongAnswers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">{submission.timeSpent} min</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${submission.score >= 60 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {submission.score >= 60 ? 'Passed' : 'Failed'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Courses */}
      <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold text-gray-900">Available Courses</h2>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 w-full sm:w-64"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No courses found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const enrolled = isEnrolled(course._id)
              return (
                <div key={course._id} className="card hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                    {course.thumbnailType === 'upload' && course.thumbnailFile ? (
                      <img
                        src={`${API_URL}${course.thumbnailFile}`}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="h-12 w-12 text-primary-600" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{course.description}</p>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs">
                        {course.category}
                      </span>
                      <span>{course.lectureCount || 0} lectures</span>
                    </div>

                    <div className="flex items-center text-sm text-gray-500">
                      <Users size={14} className="mr-1" />
                      <span>{course.instructor?.name}</span>
                    </div>

                    {enrolled ? (
                      <Link
                        to={`/course/${course._id}`}
                        className="w-full btn btn-secondary text-center font-medium py-2 px-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
                      >
                        <BookOpen size={16} className="mr-2" />
                        View Course
                      </Link>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course._id)}
                        className="w-full btn btn-primary font-medium py-2 px-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
                      >
                        <Users size={16} className="mr-2" />
                        Enroll Now
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard
