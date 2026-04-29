import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  FileText
} from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import CourseProgress from '../components/CourseProgress';
import CourseReviews from '../components/CourseReviews';
import { toast } from 'react-toastify';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CourseDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [generatingCertificate, setGeneratingCertificate] = useState(false);
  const [completingLecture, setCompletingLecture] = useState(null);
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    fetchCourse();
    fetchQuizzes();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/courses/${id}`);
      setCourse(res.data.course);
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const res = await axios.get(`/api/quizzes/available?courseId=${id}`);
      setQuizzes(res.data.data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to enroll in this course');
      return;
    }

    if (user?.role !== 'student') {
      toast.error('Only students can enroll in courses');
      return;
    }

    setEnrolling(true);
    try {
      const res = await axios.post(`/api/courses/${id}/enroll`);
      toast.success('Enrolled successfully!');
      fetchCourse();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleGenerateCertificate = async () => {
    setGeneratingCertificate(true);
    try {
      const res = await axios.post(`/api/certificates/${id}/generate`);
      toast.success('Certificate generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate certificate');
    } finally {
      setGeneratingCertificate(false);
    }
  };

  const handleMarkLectureComplete = async (lectureId) => {
    setCompletingLecture(lectureId);
    try {
      const res = await axios.post(`/api/progress/course/${id}/lecture/${lectureId}/complete`);
      
      if (res.data.progress.isCompleted) {
        toast.success('🎉 Congratulations! Course completed! You can now generate your certificate.');
        fetchCourse();
      } else {
        toast.success('Lecture marked as complete!');
        fetchCourse();
      }
    } catch (error) {
      console.error('Error marking lecture complete:', error);
      toast.error('Failed to mark lecture as complete');
    } finally {
      setCompletingLecture(null);
    }
  };

  const handleTakeQuiz = (quizId) => {
    navigate(`/dashboard/quiz/${quizId}`);
  };

  const isEnrolled = course?.enrolledStudents?.some(student => student._id === user?.id);
  const isInstructor = course?.instructor?._id === user?.id;
  const canManage = isInstructor || user?.role === 'admin';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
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
    );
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
                  <Clock size={18} className="mr-2" />
                  <span>{course.totalDuration || 0} minutes</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={18} className="mr-2" />
                  <span>Created {new Date(course.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            <div className="lg:w-80">
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {course.isFree ? 'FREE' : `$${course.price}`}
                </div>
                
                {!isEnrolled && !canManage && (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full btn btn-primary mb-4"
                  >
                    {enrolling ? (
                      <span className="flex items-center justify-center gap-2">
                        <LoadingSpinner size="small" />
                        Enrolling...
                      </span>
                    ) : (
                      'Enroll Now'
                    )}
                  </button>
                )}
                
                {isEnrolled && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">
                        {course.progress?.completedLectures || 0}/{course.lectures?.length || 0}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${course.progress?.percentage || 0}%` }}
                      ></div>
                    </div>
                    <div className="text-center text-sm text-gray-600">
                      {course.progress?.percentage || 0}% Complete
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Section */}
      {isEnrolled && user?.role === 'student' && quizzes.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Quizzes</h2>
          <div className="space-y-4">
            {quizzes.map(quiz => (
              <div key={quiz._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">{quiz.title}</h3>
                  <p className="text-sm text-gray-600">
                    {quiz.questions.length} questions
                  </p>
                </div>
                <button
                  onClick={() => handleTakeQuiz(quiz._id)}
                  className="btn btn-primary"
                >
                  <FileText size={16} className="mr-2" />
                  Take Quiz
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Course Content</h2>
            
            {course.lectures && course.lectures.length > 0 ? (
              <div className="space-y-4">
                {course.lectures.map((lecture, index) => (
                  <div key={lecture._id || index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-2">
                          {lecture.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {lecture.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Clock size={14} className="mr-1" />
                            {lecture.duration || 0} minutes
                          </span>
                          {lecture.videoUrl && (
                            <span className="flex items-center">
                              <Play size={14} className="mr-1" />
                              Video available
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        {lecture.videoUrl && (
                          <a 
                            href={lecture.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn btn-primary inline-flex items-center"
                          >
                            <Play size={16} className="mr-2" />
                            Watch Video
                          </a>
                        )}
                        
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
                        
                        {canManage && (
                          <button
                            onClick={() => handleDeleteLecture(lecture._id || index)}
                            className="w-full btn btn-danger flex items-center justify-center gap-2 mt-2"
                          >
                            <Trash2 size={16} />
                            <span>Delete Lecture</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="h-12 w-12 mx-auto mb-4" />
                <p>No lectures available yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Instructor Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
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
          <div className="bg-white rounded-lg border border-gray-200 p-6">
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

          {/* Certificate */}
          {isEnrolled && course.progress?.isCompleted && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Certificate</h3>
              <div className="text-center">
                <Award className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Congratulations! You've completed this course.</p>
                <button
                  onClick={handleGenerateCertificate}
                  disabled={generatingCertificate}
                  className="btn btn-primary"
                >
                  {generatingCertificate ? (
                    <span className="flex items-center justify-center gap-2">
                      <LoadingSpinner size="small" />
                      Generating...
                    </span>
                  ) : (
                    'Generate Certificate'
                  )}
                </button>
              </div>
            </div>
          )}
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
  );
};

export default CourseDetail;
