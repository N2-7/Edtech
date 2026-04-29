import { useState, useEffect } from 'react';
import { Star, MessageSquare, X, Edit2, Save } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import StarRating from './StarRating';

const ReviewForm = ({ 
  courseId, 
  courseTitle, 
  existingReview = null, 
  onReviewSubmit, 
  onCancel 
}) => {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [reviewText, setReviewText] = useState(existingReview?.reviewText || '');
  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(!!existingReview);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setReviewText(existingReview.reviewText);
      setIsEditing(true);
    }
  }, [existingReview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (reviewText.trim().length < 10) {
      toast.error('Review must be at least 10 characters long');
      return;
    }

    if (reviewText.length > 1000) {
      toast.error('Review cannot exceed 1000 characters');
      return;
    }

    setSubmitting(true);

    try {
      let response;
      
      if (isEditing && existingReview) {
        // Update existing review
        response = await axios.put(`/api/reviews/${existingReview._id}`, {
          rating,
          reviewText: reviewText.trim()
        });
        toast.success('Review updated successfully');
      } else {
        // Create new review
        response = await axios.post('/api/reviews', {
          courseId,
          rating,
          reviewText: reviewText.trim()
        });
        toast.success('Review submitted successfully');
      }

      if (onReviewSubmit) {
        onReviewSubmit(response.data.review);
      }

    } catch (error) {
      console.error('Error submitting review:', error);
      
      if (error.response?.status === 400) {
        const message = error.response.data.message;
        if (message.includes('already reviewed')) {
          toast.error('You have already reviewed this course');
        } else if (message.includes('enrolled')) {
          toast.error('You must be enrolled in this course to leave a review');
        } else if (message.includes('inappropriate')) {
          toast.error('Review contains inappropriate content');
        } else {
          toast.error(message);
        }
      } else {
        toast.error('Failed to submit review');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const getCharacterCountColor = () => {
    const length = reviewText.length;
    if (length < 10) return 'text-red-500';
    if (length > 1000) return 'text-red-500';
    if (length > 900) return 'text-yellow-500';
    return 'text-gray-500';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg">
            {isEditing ? <Edit2 size={20} className="text-blue-600" /> : <MessageSquare size={20} className="text-blue-600" />}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isEditing ? 'Edit Your Review' : 'Write a Review'}
            </h3>
            <p className="text-sm text-gray-600">{courseTitle}</p>
          </div>
        </div>
        {onCancel && (
          <button
            onClick={handleCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Rating Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rating <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-3">
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              size="lg"
              readonly={false}
            />
            <span className="text-sm text-gray-600">
              {rating > 0 ? `${rating} of 5 stars` : 'Select a rating'}
            </span>
          </div>
        </div>

        {/* Review Text Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Review <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your experience with this course. What did you like? What could be improved?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors"
            rows="5"
            maxLength={1000}
            disabled={submitting}
          />
          <div className="flex items-center justify-between mt-1">
            <span className={`text-xs ${getCharacterCountColor()}`}>
              {reviewText.length}/1000 characters (minimum 10)
            </span>
            {reviewText.length < 10 && (
              <span className="text-xs text-red-500">
                Too short - minimum 10 characters required
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || rating === 0 || reviewText.trim().length < 10}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{isEditing ? 'Updating...' : 'Submitting...'}</span>
              </>
            ) : (
              <>
                <Save size={16} />
                <span>{isEditing ? 'Update Review' : 'Submit Review'}</span>
              </>
            )}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={submitting}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Review Guidelines */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600">
          <strong>Review Guidelines:</strong> Be honest, specific, and helpful. 
          Focus on the course content, instructor, and learning experience. 
          Inappropriate content will be removed.
        </p>
      </div>
    </div>
  );
};

export default ReviewForm;
