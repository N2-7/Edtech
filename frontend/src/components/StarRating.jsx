import { Star } from 'lucide-react';
import { useState } from 'react';

const StarRating = ({ 
  rating, 
  onRatingChange, 
  readonly = false, 
  size = 'md',
  showValue = false,
  className = ''
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  const handleMouseEnter = (value) => {
    if (!readonly) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(0);
    }
  };

  const handleClick = (value) => {
    if (!readonly && onRatingChange) {
      onRatingChange(value);
    }
  };

  const renderStar = (index) => {
    const starValue = index + 1;
    const isFilled = starValue <= (hoverRating || rating);
    const isHalfFilled = !isFilled && starValue - 0.5 <= (hoverRating || rating);

    return (
      <Star
        key={index}
        className={`${sizeClasses[size]} ${
          readonly 
            ? 'cursor-default' 
            : 'cursor-pointer transition-colors'
        } ${
          isFilled
            ? 'fill-yellow-400 text-yellow-400'
            : isHalfFilled
            ? 'fill-yellow-200 text-yellow-200'
            : 'fill-gray-200 text-gray-300'
        } ${className}`}
        onMouseEnter={() => handleMouseEnter(starValue)}
        onMouseLeave={handleMouseLeave}
        onClick={() => handleClick(starValue)}
      />
    );
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[0, 1, 2, 3, 4].map(renderStar)}
      </div>
      {showValue && (
        <span className="ml-2 text-sm text-gray-600">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default StarRating;
