import { useState, useEffect } from 'react'
import { Award, Clock, CheckCircle, PlayCircle } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'

const CourseProgress = ({ courseId, userId }) => {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingLecture, setUpdatingLecture] = useState(null)

  useEffect(() => {
    if (courseId && userId) {
      fetchProgress()
    }
  }, [courseId, userId])

  const fetchProgress = async () => {
    try {
      const res = await axios.get(`/api/progress/course/${courseId}`)
      setProgress(res.data.progress)
    } catch (error) {
      console.error('Error fetching progress:', error)
    } finally {
      setLoading(false)
    }
  }

  const markLectureComplete = async (lectureId) => {
    if (!progress) return

    // Check if already completed
    const isAlreadyCompleted = progress.completedLectures.some(
      cl => cl.lectureId === lectureId
    )

    if (isAlreadyCompleted) {
      toast.info('Lecture already marked as complete')
      return
    }

    setUpdatingLecture(lectureId)
    try {
      const res = await axios.post(`/api/progress/course/${courseId}/lecture/${lectureId}/complete`)
      setProgress(prev => ({
        ...prev,
        overallProgress: res.data.progress.overallProgress,
        isCompleted: res.data.progress.isCompleted,
        completedLectures: [
          ...prev.completedLectures,
          {
            lectureId,
            title: `Lecture ${prev.completedLectures.length + 1}`,
            duration: 0,
            completedAt: new Date(),
            timeSpent: 0
          }
        ]
      }))

      if (res.data.progress.isCompleted) {
        toast.success('🎉 Congratulations! Course completed! You can now generate your certificate.')
      } else {
        toast.success('Lecture marked as complete!')
      }
    } catch (error) {
      console.error('Error marking lecture complete:', error)
      toast.error('Failed to mark lecture as complete')
    } finally {
      setUpdatingLecture(null)
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    )
  }

  if (!progress) {
    return (
      <div className="text-center py-4 text-gray-500">
        <PlayCircle className="h-8 w-8 mx-auto mb-2" />
        <p>Start learning to track your progress</p>
      </div>
    )
  }

  const progressPercentage = progress.overallProgress || 0
  const isCompleted = progress.isCompleted

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Course Progress</h3>
          {isCompleted && (
            <div className="flex items-center gap-2 text-green-600">
              <Award className="h-5 w-5" />
              <span className="text-sm font-medium">Completed!</span>
            </div>
          )}
        </div>
        
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span className="font-medium">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                isCompleted ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-gray-900">{progress.completedLectures.length}</p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{progress.totalLectures}</p>
            <p className="text-sm text-gray-600">Total Lectures</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {progress.totalLectures - progress.completedLectures.length}
            </p>
            <p className="text-sm text-gray-600">Remaining</p>
          </div>
        </div>
      </div>

      {/* Completed Lectures */}
      {progress.completedLectures.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Completed Lectures</h3>
          <div className="space-y-3">
            {progress.completedLectures.map((lecture, index) => (
              <div key={lecture.lectureId} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-gray-900">{lecture.title}</p>
                    <p className="text-sm text-gray-600">
                      Completed {new Date(lecture.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {lecture.timeSpent > 0 && (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{lecture.timeSpent}m</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certificate Generation (if completed) */}
      {isCompleted && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200 p-6">
          <div className="text-center">
            <Award className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">🎉 Course Completed!</h3>
            <p className="text-gray-600 mb-4">
              Congratulations! You've successfully completed this course. You can now generate your certificate.
            </p>
            <button
              onClick={() => {
                // This would typically navigate to certificate generation
                window.location.href = `/certificates/generate/${courseId}`
              }}
              className="btn btn-primary"
            >
              Generate Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CourseProgress
