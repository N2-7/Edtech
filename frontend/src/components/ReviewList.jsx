import { useState, useEffect } from 'react';
import { Star, ThumbsUp, Calendar, User, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import StarRating from './StarRating';

const ReviewList = ({ courseId, currentUser, onReviewUpdate, onReviewDelete }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('latest');
  const [expandedReview, setExpandedReview] = useState(null);
  const [courseStats, setCourseStats] = useState({ averageRating: 0, totalReviews: 0 });

  useEffect(() => {
    fetchReviews();
  }, [courseId, page, sortBy]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/reviews/course/${courseId}`, {
        params: {
          page,
          limit: 5,
          sort: sortBy
        }
      });

      setReviews(response.data.reviews);
      setCourseStats(response.data.courseStats);
      setTotalPages(response.data.pagination.totalPages);

    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await axios.delete(`/api/reviews/${reviewId}`);
      toast.success('Review deleted successfully');
      
      // Remove review from state
      setReviews(reviews.filter(review => review._id !== reviewId));
      
      if (onReviewDelete) {
        onReviewDelete(reviewId);
      }

      // Refresh reviews to update stats
      fetchReviews();

    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error('Failed to delete review');
    }
  };

  const toggleExpanded = (reviewId) => {
    setExpandedReview(expandedReview === reviewId ? null : reviewId);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const truncateText = (text, maxLength = 200) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Rating Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center justify-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 w-full max-w-2xl mx-auto">
            <div className="text-center flex-shrink-0">
              <div className="text-4xl font-bold text-gray-900 mb-1">
                {courseStats.averageRating.toFixed(1)}
              </div>
              <StarRating rating={courseStats.averageRating} readonly size="md" />
              <div className="text-sm text-gray-600 mt-2 whitespace-nowrap">
                {courseStats.totalReviews} {courseStats.totalReviews === 1 ? 'review' : 'reviews'}
              </div>
            </div>
            
            {/* Rating Distribution */}
            <div className="space-y-2 w-full max-w-sm flex-1">
              {[5, 4, 3, 2, 1].map((star) => {
                const percentage = courseStats.totalReviews > 0 
                  ? (reviews.filter(r => Math.floor(r.rating) === star).length / courseStats.totalReviews) * 100 
                  : 0;
                
                return (
                  <div key={star} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600 w-3 text-right">{star}</span>
                    <Star size={14} className="fill-yellow-400 text-yellow-400" />
                    <div className="flex-1 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="bg-yellow-400 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500 w-10 text-right">
                      {Math.round(percentage)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sort Options */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-gray-900 whitespace-nowrap">
          Student Reviews ({courseStats.totalReviews})
        </h3>
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="latest">Latest First</option>
          <option value="highest">Highest Rating</option>
          <option value="lowest">Lowest Rating</option>
        </select>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-600">No reviews yet.</p>
          <p className="text-sm text-gray-500 mt-1">Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex-shrink-0 flex items-center justify-center mt-1">
                    <User size={20} className="text-gray-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {review.user?.name || 'Anonymous User'}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-gray-500">
                      <StarRating rating={review.rating} readonly size="sm" />
                      <span className="hidden sm:inline">•</span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Calendar size={12} className="flex-shrink-0" />
                        {formatDate(review.createdAt)}
                      </span>
                      {review.isEdited && (
                        <span className="text-xs text-gray-400 whitespace-nowrap">(edited)</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {currentUser && review.user?._id === currentUser.id && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => onReviewUpdate && onReviewUpdate(review)}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
                      title="Edit review"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteReview(review._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                      title="Delete review"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Review Content */}
              <div className="text-gray-700 leading-relaxed">
                {review.reviewText.length > 200 ? (
                  <>
                    {expandedReview === review._id 
                      ? review.reviewText 
                      : truncateText(review.reviewText)
                    }
                    {review.reviewText.length > 200 && (
                      <button
                        onClick={() => toggleExpanded(review._id)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium ml-2 inline-flex items-center gap-1"
                      >
                        {expandedReview === review._id ? (
                          <>
                            Show less <ChevronUp size={14} />
                          </>
                        ) : (
                          <>
                            Show more <ChevronDown size={14} />
                          </>
                        )}
                      </button>
                    )}
                  </>
                ) : (
                  review.reviewText
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* Loading More Indicator */}
      {loading && reviews.length > 0 && (
        <div className="flex justify-center py-4">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default ReviewList;
