import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Plus, Users, Clock, Edit, Trash2, Play } from 'lucide-react'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-toastify'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showLectureForm, setShowLectureForm] = useState(false)
  
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: 'Programming',
    level: 'Beginner',
    thumbnail: '',
    thumbnailFile: null,
    thumbnailMethod: 'url' // 'url' or 'upload'
  })

  const [lectureForm, setLectureForm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    videoFile: null,
    durationHours: 0,
    durationMinutes: 0,
    durationSeconds: 0
  })

  const [uploadMethod, setUploadMethod] = useState('url') // 'url' or 'upload'

  const categories = ['Programming', 'Design', 'Business', 'Marketing', 'Data Science', 'Other']
  const levels = ['Beginner', 'Intermediate', 'Advanced']

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses/instructor/my-courses')
      setCourses(res.data.courses)
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData()
      formData.append('title', courseForm.title)
      formData.append('description', courseForm.description)
      formData.append('category', courseForm.category)
      formData.append('level', courseForm.level)
      
      if (courseForm.thumbnailMethod === 'upload' && courseForm.thumbnailFile) {
        formData.append('thumbnail', courseForm.thumbnailFile)
      } else if (courseForm.thumbnailMethod === 'url' && courseForm.thumbnail) {
        formData.append('thumbnail', courseForm.thumbnail)
      }
      
      const res = await axios.post('/api/courses', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setCourses([...courses, res.data.course])
      setShowCreateForm(false)
      setCourseForm({
        title: '',
        description: '',
        category: 'Programming',
        level: 'Beginner',
        thumbnail: '',
        thumbnailFile: null,
        thumbnailMethod: 'url'
      })
      toast.success('Course created successfully!')
    } catch (error) {
      console.error('Error creating course:', error)
      const message = error.response?.data?.message || 'Failed to create course'
      toast.error(message)
    }
  }

  const handleAddLecture = async (e) => {
    e.preventDefault()
    try {
      const totalMinutes = parseInt(lectureForm.durationHours || 0) * 60 + 
                           parseInt(lectureForm.durationMinutes || 0) + 
                           Math.round(parseInt(lectureForm.durationSeconds || 0) / 60);

      const formData = new FormData()
      formData.append('title', lectureForm.title)
      formData.append('description', lectureForm.description)
      formData.append('duration', totalMinutes || 1)
      
      if (uploadMethod === 'upload' && lectureForm.videoFile) {
        formData.append('video', lectureForm.videoFile)
      } else if (uploadMethod === 'url' && lectureForm.videoUrl) {
        formData.append('videoUrl', lectureForm.videoUrl)
      } else {
        toast.error('Please provide either a video file or video URL')
        return
      }

      const url = uploadMethod === 'upload' 
        ? `/api/courses/${selectedCourse._id}/lectures`
        : `/api/courses/${selectedCourse._id}/lectures`
        
      const res = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      const updatedCourses = courses.map(course => 
        course._id === selectedCourse._id ? res.data.course : course
      )
      setCourses(updatedCourses)
      setShowLectureForm(false)
      setLectureForm({
        title: '',
        description: '',
        videoUrl: '',
        videoFile: null,
        durationHours: 0,
        durationMinutes: 0,
        durationSeconds: 0
      })
      setUploadMethod('url')
      setSelectedCourse(null)
      toast.success('Lecture added successfully!')
    } catch (error) {
      console.error('Error adding lecture:', error)
      const message = error.response?.data?.message || 'Failed to add lecture'
      toast.error(message)
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return
    
    try {
      await axios.delete(`/api/courses/${courseId}`)
      setCourses(courses.filter(course => course._id !== courseId))
      toast.success('Course deleted successfully!')
    } catch (error) {
      console.error('Error deleting course:', error)
      const message = error.response?.data?.message || 'Failed to delete course'
      toast.error(message)
    }
  }

  const totalStudents = courses.reduce((total, course) => total + (course.enrolledStudents?.length || 0), 0)
  const totalLectures = courses.reduce((total, course) => total + (course.lectures?.length || 0), 0)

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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your courses and students</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/dashboard/quiz-manager"
            className="btn btn-secondary flex items-center"
          >
            <BookOpen size={20} className="mr-2" />
            Quiz Manager
          </Link>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary flex items-center"
          >
            <Plus size={20} className="mr-2" />
            Create Course
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Play className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Lectures</p>
              <p className="text-2xl font-bold text-gray-900">{totalLectures}</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Courses */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">My Courses</h2>
        
        {courses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">You haven't created any courses yet.</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary"
            >
              Create Your First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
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
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                      {course.level}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{course.lectures?.length || 0} lectures</span>
                    <span>{course.enrolledStudents?.length || 0} students</span>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Link
                      to={`/course/${course._id}`}
                      className="flex-1 btn btn-secondary text-center text-sm font-medium py-2 px-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
                    >
                      <BookOpen size={16} className="mr-2" />
                      View Course
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedCourse(course)
                        setShowLectureForm(true)
                      }}
                      className="flex-1 btn btn-primary text-center text-sm font-medium py-2 px-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
                    >
                      <Plus size={16} className="mr-2" />
                      Add Lecture
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors shadow-sm hover:shadow-md transform hover:scale-105"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Course</h3>
            
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                  className="input-field"
                  placeholder="Enter course title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                  className="input-field"
                  rows="3"
                  placeholder="Enter course description"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={courseForm.category}
                  onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                  className="input-field"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Level
                </label>
                <select
                  value={courseForm.level}
                  onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                  className="input-field"
                >
                  {levels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
              
              {/* Thumbnail Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Thumbnail
                </label>
                
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCourseForm({...courseForm, thumbnailMethod: 'url'})}
                      className={`px-3 py-1 rounded text-sm ${
                        courseForm.thumbnailMethod === 'url'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setCourseForm({...courseForm, thumbnailMethod: 'upload'})}
                      className={`px-3 py-1 rounded text-sm ${
                        courseForm.thumbnailMethod === 'upload'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      Upload File
                    </button>
                  </div>
                  
                  {courseForm.thumbnailMethod === 'url' ? (
                    <input
                      type="url"
                      value={courseForm.thumbnail}
                      onChange={(e) => setCourseForm({...courseForm, thumbnail: e.target.value})}
                      className="input-field"
                      placeholder="Enter thumbnail URL"
                    />
                  ) : (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCourseForm({...courseForm, thumbnailFile: e.target.files[0]})}
                      className="input-field"
                    />
                  )}
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn btn-primary"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Lecture Modal */}
      {showLectureForm && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Add Lecture to {selectedCourse.title}
            </h3>
            
            <form onSubmit={handleAddLecture} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lecture Title
                </label>
                <input
                  type="text"
                  required
                  value={lectureForm.title}
                  onChange={(e) => setLectureForm({...lectureForm, title: e.target.value})}
                  className="input-field"
                  placeholder="Enter lecture title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  required
                  value={lectureForm.description}
                  onChange={(e) => setLectureForm({...lectureForm, description: e.target.value})}
                  className="input-field"
                  rows="3"
                  placeholder="Enter lecture description"
                />
              </div>

              {/* Upload Method Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video Source
                </label>
                <div className="flex gap-4 mb-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="url"
                      checked={uploadMethod === 'url'}
                      onChange={(e) => setUploadMethod(e.target.value)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Video URL</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="upload"
                      checked={uploadMethod === 'upload'}
                      onChange={(e) => setUploadMethod(e.target.value)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Upload File</span>
                  </label>
                </div>
              </div>
              
              {/* Video URL Input */}
              {uploadMethod === 'url' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video URL
                  </label>
                  <input
                    type="url"
                    required
                    value={lectureForm.videoUrl}
                    onChange={(e) => setLectureForm({...lectureForm, videoUrl: e.target.value})}
                    className="input-field"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>
              )}

              {/* Video File Upload */}
              {uploadMethod === 'upload' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video File
                  </label>
                  <input
                    type="file"
                    required
                    accept="video/*"
                    onChange={(e) => setLectureForm({...lectureForm, videoFile: e.target.files[0]})}
                    className="input-field"
                  />
                  {lectureForm.videoFile && (
                    <p className="text-sm text-gray-600 mt-1">
                      Selected: {lectureForm.videoFile.name}
                    </p>
                  )}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Hours</label>
                    <input
                      type="number"
                      required
                      value={lectureForm.durationHours}
                      onChange={(e) => setLectureForm({...lectureForm, durationHours: Math.max(0, parseInt(e.target.value) || 0)})}
                      className="input-field"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Minutes</label>
                    <input
                      type="number"
                      required
                      value={lectureForm.durationMinutes}
                      onChange={(e) => setLectureForm({...lectureForm, durationMinutes: Math.max(0, Math.min(59, parseInt(e.target.value) || 0))})}
                      className="input-field"
                      placeholder="0"
                      min="0"
                      max="59"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Seconds</label>
                    <input
                      type="number"
                      required
                      value={lectureForm.durationSeconds}
                      onChange={(e) => setLectureForm({...lectureForm, durationSeconds: Math.max(0, Math.min(59, parseInt(e.target.value) || 0))})}
                      className="input-field"
                      placeholder="0"
                      min="0"
                      max="59"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowLectureForm(false)
                    setSelectedCourse(null)
                    setLectureForm({
                      title: '',
                      description: '',
                      videoUrl: '',
                      durationHours: 0,
                      durationMinutes: 0,
                      durationSeconds: 0
                    })
                  }}
                  className="flex-1 btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn btn-primary"
                >
                  Add Lecture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default InstructorDashboard
