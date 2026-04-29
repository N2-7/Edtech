import React from 'react';

const QuizResults = ({ results, onRetake, onBackToDashboard }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent!';
    if (score >= 60) return 'Good job!';
    return 'Keep practicing!';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
      <div className="text-center">
        {/* Score Display */}
        <div className="mb-8">
          <div className={`text-6xl font-bold ${getScoreColor(results.score)}`}>
            {results.score}%
          </div>
          <div className="text-xl text-gray-600 mt-2">
            {getScoreMessage(results.score)}
          </div>
          <div className={`text-lg font-medium mt-2 ${results.passed ? 'text-green-600' : 'text-red-600'}`}>
            {results.passed ? '✓ PASSED' : '✗ FAILED'}
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="text-center p-6 bg-gray-50 rounded-lg">
            <div className="text-3xl font-bold text-gray-900">
              {results.totalQuestions}
            </div>
            <div className="text-sm text-gray-600 mt-1">Total Questions</div>
          </div>
          
          <div className="text-center p-6 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">
              {results.correctAnswers}
            </div>
            <div className="text-sm text-gray-600 mt-1">Correct Answers</div>
          </div>
          
          <div className="text-center p-6 bg-red-50 rounded-lg">
            <div className="text-3xl font-bold text-red-600">
              {results.wrongAnswers}
            </div>
            <div className="text-sm text-gray-600 mt-1">Wrong Answers</div>
          </div>
          
          <div className="text-center p-6 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">
              {results.score}%
            </div>
            <div className="text-sm text-gray-600 mt-1">Final Score</div>
          </div>
        </div>

        {/* Performance Message */}
        <div className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Performance Analysis</h3>
          <div className="text-gray-700">
            {results.score >= 80 && (
              <p>🎉 Outstanding performance! You have mastered this material.</p>
            )}
            {results.score >= 60 && results.score < 80 && (
              <p>👍 Good performance! You understand most concepts well.</p>
            )}
            {results.score < 60 && (
              <p>📚 Needs improvement. Review the material and try again.</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          {onRetake && (
            <button
              onClick={onRetake}
              className="btn btn-primary"
            >
              Retake Quiz
            </button>
          )}
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="btn btn-secondary"
            >
              Back to Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
