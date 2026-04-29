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
      {/* Premium Course Progress */}
      <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-sm border border-blue-100 p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-100/50 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center gap-8 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-1">Your Learning Journey</h3>
          <p className="text-sm text-gray-600 mb-6">Keep going! You're making great progress towards your certificate.</p>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-md">
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-white/60 text-center hover:-translate-y-1 transition-transform">
              <p className="text-2xl font-black text-blue-600">{progress.completedLectures.length}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Done</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-white/60 text-center hover:-translate-y-1 transition-transform">
              <p className="text-2xl font-black text-indigo-600">{progress.totalLectures}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Total</p>
            </div>
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-white/60 text-center hover:-translate-y-1 transition-transform">
              <p className="text-2xl font-black text-amber-500">{progress.totalLectures - progress.completedLectures.length}</p>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Left</p>
            </div>
          </div>
        </div>
      </div>

      {/* Completed Lectures List */}
      {progress.completedLectures.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
            <div className="p-2.5 bg-green-100/80 rounded-xl">
              <CheckCircle className="text-green-600 h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mt-1 flex items-center">Completed Modules</h3>
              <p className="text-sm text-gray-500">Review your past accomplishments</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {progress.completedLectures.map((lecture, index) => (
              <div key={lecture.lectureId} className="group flex items-center justify-between p-4 bg-gray-50/50 hover:bg-green-50/50 border border-gray-100 hover:border-green-200 rounded-xl transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm border border-gray-200 font-bold text-gray-400 group-hover:bg-green-500 group-hover:text-white group-hover:border-green-600 transition-colors">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 group-hover:text-green-900 transition-colors">{lecture.title}</p>
                    <div className="text-xs text-gray-500 mt-1 flex items-center flex-wrap gap-2">
                      <span className="flex items-center gap-1">
                        <CheckCircle size={12} className="text-green-500" />
                        {new Date(lecture.completedAt).toLocaleDateString()}
                      </span>
                      {lecture.timeSpent > 0 && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-blue-400" />
                            {lecture.timeSpent} mins
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-2 bg-white rounded-full shadow-sm text-green-500 opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-300">
                  <CheckCircle className="h-5 w-5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}

export default CourseProgress
