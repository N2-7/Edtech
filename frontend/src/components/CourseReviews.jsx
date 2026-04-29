import { useState, useEffect } from 'react';
import { MessageSquare, Star, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import ReviewForm from './ReviewForm';
import ReviewList from './ReviewList';
import StarRating from './StarRating';

const CourseReviews = ({ courseId, courseTitle, averageRating, totalReviews }) => {
  const { user, isAuthenticated } = useAuth();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    checkEnrollment();
    fetchUserReview();
  }, [courseId, isAuthenticated]);

  const checkEnrollment = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await axios.get(`/api/courses/${courseId}`);
      const course = response.data.course;
      
      // Robust enrollment check - handle both populated and unpopulated arrays
      const userId = user?.id;
      const enrolledStudents = course.enrolledStudents || [];
      
      // Check if user ID exists in enrolled students array
      // enrolledStudents might be populated objects or just IDs
      const isUserEnrolled = enrolledStudents.some(student => {
        const studentId = student._id || student; // Handle both populated and unpopulated
        return studentId === userId || studentId?.toString() === userId?.toString();
      });
      
      setIsEnrolled(isUserEnrolled);
    } catch (error) {
      console.error('Error checking enrollment:', error);
      // Set to false on error to be safe
      setIsEnrolled(false);
    }
  };

  const fetchUserReview = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`/api/reviews/user/${courseId}`);
      setUserReview(response.data.review);
    } catch (error) {
      console.error('Error fetching user review:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = (review) => {
    setUserReview(review);
    setShowReviewForm(false);
    // Refresh the review list by triggering a re-render
    window.dispatchEvent(new CustomEvent('reviewUpdated', { detail: { courseId } }));
  };

  const handleReviewEdit = (review) => {
    setUserReview(review);
    setShowReviewForm(true);
  };

  const handleReviewDelete = (reviewId) => {
    setUserReview(null);
    // Refresh the review list
    window.dispatchEvent(new CustomEvent('reviewUpdated', { detail: { courseId } }));
  };

  const handleReviewFormCancel = () => {
    setShowReviewForm(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
            <MessageSquare size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Course Reviews</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <StarRating rating={averageRating} readonly size="sm" showValue />
              <span className="hidden sm:inline">•</span>
              <span className="whitespace-nowrap">{totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}</span>
            </div>
          </div>
        </div>

        {/* Add Review Button */}
        {isAuthenticated && isEnrolled && (
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="flex flex-shrink-0 whitespace-nowrap items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <MessageSquare size={16} />
            <span>{userReview ? 'Edit Review' : 'Write Review'}</span>
          </button>
        )}
      </div>

      {/* Enrollment Message */}
      {isAuthenticated && !isEnrolled && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-yellow-600" />
            <div>
              <p className="text-sm font-medium text-yellow-800">
                Enroll in this course to write a review
              </p>
              <p className="text-xs text-yellow-600 mt-1">
                Only enrolled students can share their experience
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Review Form */}
      {showReviewForm && (
        <ReviewForm
          courseId={courseId}
          courseTitle={courseTitle}
          existingReview={userReview}
          onReviewSubmit={handleReviewSubmit}
          onCancel={handleReviewFormCancel}
        />
      )}

      {/* Reviews List */}
      <ReviewList
        courseId={courseId}
        currentUser={user}
        onReviewUpdate={handleReviewEdit}
        onReviewDelete={handleReviewDelete}
      />

      {/* Login Prompt */}
      {!isAuthenticated && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-600 mb-2">Login to write and read reviews</p>
          <p className="text-sm text-gray-500">
            Join our community to share your learning experience
          </p>
        </div>
      )}
    </div>
  );
};

export default CourseReviews;
