import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  BookOpen,
  Users,
  Clock,
  Play,
  CheckCircle,
  ArrowLeft,
  User,
  Calendar,
  Award,
  Trash2,
  MessageCircle
} from 'lucide-react'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'
import CourseProgress from '../components/CourseProgress'
import CourseReviews from '../components/CourseReviews'
import AITutorChat from '../components/AITutorChat'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const CourseDetail = () => {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [generatingCertificate, setGeneratingCertificate] = useState(false)
  const [completingLecture, setCompletingLecture] = useState(null)
  const [activeAITutor, setActiveAITutor] = useState(null)

  useEffect(() => {
    fetchCourse()
  }, [id])

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/courses/${id}`)
      setCourse(res.data.course)
    } catch (error) {
      console.error('Error fetching course:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to enroll in this course')
      return
    }

    if (user?.role !== 'student') {
      toast.error('Only students can enroll in courses')
      return
    }

    setEnrolling(true)
    try {
      const res = await axios.post(`/api/otp/enroll/${id}/generate`)
      // Use React Router navigation instead of window.location.href
      navigate(`/otp-verification/${id}`)
    } catch (error) {
      console.error('Error initiating enrollment:', error)
      const message = error.response?.data?.message || 'Failed to initiate enrollment'
      toast.error(message)
    } finally {
      setEnrolling(false)
    }
  }

  const handleDeleteLecture = async (lectureId) => {
    if (!isInstructor && user?.role !== 'instructor' && user?.role !== 'admin') {
      toast.error('Only instructors can delete lectures')
      return
    }

    if (!window.confirm('Are you sure you want to delete this lecture? This action cannot be undone.')) {
      return
    }

    try {
      await axios.delete(`/api/courses/${id}/lectures/${lectureId}`)

      // Update course state to remove the deleted lecture
      setCourse(prev => ({
        ...prev,
        lectures: prev.lectures.filter(lecture => lecture._id !== lectureId)
      }))

      toast.success('Lecture deleted successfully')
    } catch (error) {
      console.error('Error deleting lecture:', error)
      toast.error('Failed to delete lecture')
    }
  }

  const handleGenerateCertificate = async () => {
    console.log('🔍 Frontend generating certificate for course:', id);

    setGeneratingCertificate(true)
    try {
      const res = await axios.post(`/api/certificates/generate/${id}`)

      console.log('📊 Certificate generation response:', res.data);

      toast.success('Certificate generated successfully!')
      // Use React Router navigation instead of window.location.href
      navigate(`/certificate/${res.data.certificate.id}`)
    } catch (error) {
      console.error('Error generating certificate:', error.response?.data);
      const message = error.response?.data?.message || 'Failed to generate certificate'
      toast.error(message)
    } finally {
      setGeneratingCertificate(false)
    }
  }

  // Save video progress
  const handleVideoTimeUpdate = (e, lectureId) => {
    if (!lectureId || !isEnrolled) return;
    localStorage.setItem(`videoProgress_${id}_${lectureId}`, e.target.currentTime);
  };

  // Resume video progress
  const handleVideoLoadedMetadata = (e, lectureId) => {
    if (!lectureId || !isEnrolled) return;
    const savedTime = localStorage.getItem(`videoProgress_${id}_${lectureId}`);
    if (savedTime && parseFloat(savedTime) > 0) {
      e.target.currentTime = parseFloat(savedTime);
    }
  };

  const handleMarkLectureComplete = async (lectureId) => {
    if (!isEnrolled) {
      toast.error('You must be enrolled to mark lectures as complete')
      return
    }

    console.log('🔍 Frontend marking lecture complete:', {
      courseId: id,
      lectureId,
      lectureIdType: typeof lectureId
    });

    setCompletingLecture(lectureId)
    try {
      const res = await axios.post(`/api/progress/course/${id}/lecture/${lectureId}/complete`)

      console.log('📊 Frontend received response:', res.data);

      if (res.data.progress.isCompleted) {
        toast.success('🎉 Congratulations! Course completed! You can now generate your certificate.')
        // Refresh course data to show updated progress
        fetchCourse()
      } else {
        toast.success('Lecture marked as complete!')
        // Refresh course data to show updated progress
        fetchCourse()
      }
    } catch (error) {
      console.error('Error marking lecture complete:', error)
      toast.error('Failed to mark lecture as complete')
    } finally {
      setCompletingLecture(null)
    }
  }

  const isEnrolled = course?.enrolledStudents?.some(student => student._id === user?.id)
  const isInstructor = course?.instructor?._id === user?.id
  const canManage = isInstructor || user?.role === 'admin'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Course not found</p>
        <Link to="/" className="btn btn-primary mt-4">
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft size={20} className="mr-2" />
        Back to Dashboard
      </Link>

      {/* Course Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center overflow-hidden">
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
            <BookOpen className="h-24 w-24 text-primary-600" />
          )}
        </div>

        <div className="p-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                  {course.category}
                </span>
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
              <p className="text-lg text-gray-600 mb-6">{course.description}</p>

              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center">
                  <User size={18} className="mr-2" />
                  <span>Instructor: {course.instructor?.name}</span>
                </div>
                <div className="flex items-center">
                  <Users size={18} className="mr-2" />
                  <span>{course.enrolledStudents?.length || 0} students</span>
                </div>
                <div className="flex items-center">
                  <Play size={18} className="mr-2" />
                  <span>{course.lectures?.length || 0} lectures</span>
                </div>
                <div className="flex items-center">
                  <Clock size={18} className="mr-2" />
                  <span>{course.totalDuration || 0} minutes</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={18} className="mr-2" />
                  <span>Created {new Date(course.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Enrollment Actions */}
            <div className="lg:w-80">
              <div className="card">
                {isEnrolled ? (
                  <div className="text-center">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">You're Enrolled!</h3>
                    <p className="text-gray-600 mb-4">You have access to all course materials.</p>
                    <button className="w-full btn btn-primary mb-3">
                      Start Learning
                    </button>
                    <button
                      onClick={handleGenerateCertificate}
                      className="w-full btn btn-secondary flex items-center justify-center gap-2"
                    >
                      <Award size={16} />
                      {generatingCertificate ? 'Generating...' : 'Generate Certificate'}
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Enroll in this Course</h3>
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling || !isAuthenticated || user?.role !== 'student'}
                      className="w-full btn btn-primary mb-3"
                    >
                      {enrolling ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Processing...</span>
                        </>
                      ) : (
                        'Enroll Now'
                      )}
                    </button>
                    {!isAuthenticated && (
                      <p className="text-sm text-gray-500 text-center">
                        <Link to="/login" className="text-primary-600 hover:underline">
                          Login
                        </Link>
                        {' '}to enroll in this course
                      </p>
                    )}
                    {isAuthenticated && user?.role !== 'student' && (
                      <p className="text-sm text-gray-500 text-center">
                        Only students can enroll in courses
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Tracking for Enrolled Students */}
          {isEnrolled && (
            <CourseProgress courseId={id} userId={user?.id} />
          )}

          {/* What You'll Learn */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">About This Course</h2>
            <p className="text-gray-600 leading-relaxed">
              {course.description}
            </p>
          </div>

          {/* Course Requirements */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Course Requirements</h2>
            <ul className="space-y-2">
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Basic computer skills and internet access</span>
              </li>
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Dedication to complete the course</span>
              </li>
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Willingness to learn and practice</span>
              </li>
            </ul>
          </div>

          {/* Target Audience */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Target Audience</h2>
            <ul className="space-y-2">
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Beginners who want to learn {course.category.toLowerCase()}</span>
              </li>
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Students looking to enhance their skills</span>
              </li>
              <li className="flex items-start">
                <CheckCircle size={20} className="text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">Professionals seeking career advancement</span>
              </li>
            </ul>
          </div>

          {/* Course Lectures */}
          {course.lectures && course.lectures.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Course Lectures</h2>
              <div className="space-y-4">
                {course.lectures.map((lecture, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col">
                      <div className="flex flex-col md:flex-row items-start justify-between">
                        <div className="flex-1 mb-4 md:mb-0">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{lecture.title}</h3>
                        <p className="text-gray-600 mb-3">{lecture.description}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock size={16} className="mr-1" />
                          <span>Duration: {lecture.duration} minutes</span>
                        </div>
                      </div>

                      {/* Video Player/Link and Actions */}
                      <div className="md:ml-4 w-full md:w-auto space-y-2 flex-shrink-0">
                        {lecture.videoType === 'upload' && lecture.videoFile ? (
                          <video
                            id={`video-${lecture._id || index}`}
                            controls
                            className="w-full sm:w-64 h-auto sm:h-36 rounded-lg bg-black"
                            src={`${API_URL}${lecture.videoFile}`}
                            type="video/mp4"
                            onTimeUpdate={(e) => handleVideoTimeUpdate(e, lecture._id || index)}
                            onLoadedMetadata={(e) => handleVideoLoadedMetadata(e, lecture._id || index)}
                          >
                            Your browser does not support the video tag.
                          </video>
                        ) : lecture.videoUrl ? (
                          <a
                            href={lecture.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary inline-flex items-center"
                          >
                            <Play size={16} className="mr-2" />
                            Watch Video
                          </a>
                        ) : (
                          <div className="text-gray-500 text-sm">No video available</div>
                        )}

                        {/* Mark as Complete Button - Only for enrolled students */}
                        {isEnrolled && (
                          <button
                            onClick={() => handleMarkLectureComplete(lecture._id || index)}
                            disabled={completingLecture === (lecture._id || index)}
                            className="w-full btn btn-secondary flex items-center justify-center gap-2"
                          >
                            {completingLecture === (lecture._id || index) ? (
                              <>
                                <LoadingSpinner size="small" />
                                <span>Completing...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle size={16} />
                                Mark as Complete
                              </>
                            )}
                          </button>
                        )}

                        {/* Delete Lecture Button - Only for instructors */}
                        {(user?.role === 'instructor' || user?.role === 'admin') && (
                          <button
                            onClick={() => handleDeleteLecture(lecture._id || index)}
                            className="w-full btn btn-danger flex items-center justify-center gap-2 mt-2"
                          >
                            <Trash2 size={16} />
                            <span>Delete Lecture</span>
                          </button>
                        )}
                        {/* Ask AI Tutor Button */}
                        <button
                          onClick={() => setActiveAITutor(activeAITutor === (lecture._id || index) ? null : (lecture._id || index))}
                          className="w-full btn flex items-center justify-center gap-2 mt-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                          <MessageCircle size={16} />
                          {activeAITutor === (lecture._id || index) ? 'Close AI Tutor' : 'Ask AI Tutor'}
                        </button>
                      </div>
                    </div>

                    {/* AI Tutor Chat */}
                    {activeAITutor === (lecture._id || index) && (
                      <div className="mt-4 border-t border-gray-200 pt-4">
                        <AITutorChat 
                          courseId={id} 
                          lectureId={lecture._id || index} 
                          videoId={`video-${lecture._id || index}`}
                          onClose={() => setActiveAITutor(null)} 
                        />
                      </div>
                    )}
                  </div>
                </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Instructor Info */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Instructor</h3>
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                <User size={20} className="text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{course.instructor?.name}</p>
                <p className="text-sm text-gray-500">{course.instructor?.email}</p>
              </div>
            </div>
            <p className="text-gray-600 text-sm">
              Experienced instructor with expertise in {course.category.toLowerCase()}.
            </p>
          </div>

          {/* Course Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Lectures</span>
                <span className="font-medium">{course.lectures?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Duration</span>
                <span className="font-medium">{course.totalDuration || 0} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Enrolled Students</span>
                <span className="font-medium">{course.enrolledStudents?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Category</span>
                <span className="font-medium">{course.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Level</span>
                <span className="font-medium">{course.level}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Course Reviews Section */}
        <div className="mt-8">
          <CourseReviews
            courseId={course._id}
            courseTitle={course.title}
            averageRating={course.averageRating || 0}
            totalReviews={course.totalReviews || 0}
          />
        </div>
      </div>
    </div>
  )
}

export default CourseDetail
