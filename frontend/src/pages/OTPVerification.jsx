import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Mail, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'

const OTPVerification = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes in seconds
  const [canResend, setCanResend] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchCourse()
  }, [courseId])

  useEffect(() => {
    if (timeLeft > 0 && !success) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0) {
      setCanResend(true)
    }
  }, [timeLeft, success])

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/courses/${courseId}`)
      setCourse(res.data.course)
    } catch (error) {
      console.error('Error fetching course:', error)
    }
  }

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return
    
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    
    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`)
      if (prevInput) {
        prevInput.focus()
        const newOtp = [...otp]
        newOtp[index - 1] = ''
        setOtp(newOtp)
      }
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').slice(0, 6)
    const newOtp = pastedData.split('').concat(Array(6 - pastedData.length).fill(''))
    setOtp(newOtp)
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const otpValue = otp.join('')
    
    if (otpValue.length !== 6) {
      setError('Please enter all 6 digits')
      return
    }

    setVerifying(true)
    setError('')
    
    try {
      const res = await axios.post(`/api/otp/enroll/${courseId}/verify`, { otp: otpValue })
      setSuccess(true)
      
      // Redirect to course detail after 2 seconds
      setTimeout(() => {
        navigate(`/course/${courseId}`)
      }, 2000)
    } catch (error) {
      console.error('Error verifying OTP:', error)
      const message = error.response?.data?.message || 'Invalid or expired OTP'
      setError(message)
      // Clear OTP inputs on error
      setOtp(['', '', '', '', '', ''])
      document.getElementById('otp-0')?.focus()
    } finally {
      setVerifying(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    setError('')
    
    try {
      await axios.post(`/api/otp/enroll/${courseId}/resend`)
      setOtp(['', '', '', '', '', ''])
      setTimeLeft(300)
      setCanResend(false)
      document.getElementById('otp-0')?.focus()
    } catch (error) {
      console.error('Error resending OTP:', error)
      const message = error.response?.data?.message || 'Failed to resend OTP'
      setError(message)
    } finally {
      setResending(false)
    }
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-12 px-4">
        <div className="max-w-md w-full">
          <div className="card text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Enrollment Successful!</h2>
            <p className="text-gray-600 mb-4">
              You have been successfully enrolled in {course?.title}
            </p>
            <p className="text-sm text-gray-500">
              Redirecting to course page...
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-primary-100 rounded-full">
              <Mail className="h-12 w-12 text-primary-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Verify Your Email
          </h2>
          <p className="text-gray-600">
            Enter the 6-digit code sent to your email
          </p>
        </div>

        {/* Course Info */}
        {course && (
          <div className="card bg-blue-50 border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Course:</strong> {course.title}
            </p>
          </div>
        )}

        {/* OTP Form */}
        <div className="card">
          <form onSubmit={handleVerify} className="space-y-6">
            {/* OTP Input Fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Enter OTP Code
              </label>
              <div className="flex justify-center space-x-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-lg font-semibold border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Timer */}
            <div className="text-center">
              {timeLeft > 0 ? (
                <p className="text-sm text-gray-500">
                  Code expires in <span className="font-medium">{formatTime(timeLeft)}</span>
                </p>
              ) : (
                <p className="text-sm text-red-500">
                  Code has expired. Please request a new one.
                </p>
              )}
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              disabled={verifying || otp.join('').length !== 6}
              className="w-full btn btn-primary flex items-center justify-center"
            >
              {verifying ? (
                <>
                  <LoadingSpinner size="small" />
                  <span className="ml-2">Verifying...</span>
                </>
              ) : (
                'Verify & Enroll'
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={!canResend || resending}
                className="text-primary-600 hover:text-primary-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed flex items-center mx-auto"
              >
                {resending ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span className="ml-2">Resending...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} className="mr-2" />
                    {canResend ? 'Resend Code' : `Resend in ${formatTime(timeLeft)}`}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center mx-auto"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Course
          </button>
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-gray-500">
          <p>Check your email inbox (and spam folder) for the verification code.</p>
        </div>
      </div>
    </div>
  )
}

export default OTPVerification
