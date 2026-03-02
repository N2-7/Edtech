import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Award, Download, Calendar, Clock, User, ExternalLink } from 'lucide-react'
import axios from 'axios'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-toastify'

const MyCertificates = () => {
  const { user } = useAuth()
  const [certificates, setCertificates] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCertificates()
  }, [])

  const fetchCertificates = async () => {
    try {
      const res = await axios.get('/api/certificates/my-certificates')
      setCertificates(res.data.certificates)
    } catch (error) {
      console.error('Error fetching certificates:', error)
      toast.error('Failed to fetch certificates')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Certificates</h1>
        <p className="text-gray-600">View and download your course completion certificates</p>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <Award className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Certificates Yet</h3>
            <p className="text-gray-600 mb-6">
              Complete courses to earn certificates. Keep learning to build your collection!
            </p>
            <Link to="/dashboard" className="btn btn-primary">
              Browse Courses
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((certificate) => (
            <div key={certificate.id} className="card hover:shadow-lg transition-shadow">
              {/* Certificate Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg">
                <div className="flex items-center justify-between mb-2">
                  <Award className="h-8 w-8 text-yellow-300" />
                  <span className="bg-white/20 px-2 py-1 rounded text-xs font-medium">
                    {certificate.grade}
                  </span>
                </div>
                <h3 className="font-semibold text-lg line-clamp-2 mb-1">
                  {certificate.courseTitle}
                </h3>
                <p className="text-sm opacity-90">Certificate of Completion</p>
              </div>

              {/* Certificate Body */}
              <div className="p-4 space-y-4">
                {/* Student Info */}
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{certificate.studentName}</p>
                    <p className="text-xs text-gray-500">Student</p>
                  </div>
                </div>

                {/* Course Details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>Completed: {formatDate(certificate.completionDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>Duration: {formatDuration(certificate.totalDuration)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User className="h-4 w-4" />
                    <span>Instructor: {certificate.instructorName}</span>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-500 mb-1">Certificate ID</p>
                  <p className="font-mono text-xs text-gray-800">{certificate.certificateId}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    to={`/certificate/${certificate.id}`}
                    className="flex-1 btn btn-primary text-sm flex items-center justify-center gap-1"
                  >
                    <ExternalLink size={14} />
                    View
                  </Link>
                  <button
                    onClick={() => window.open(`/certificate/${certificate.id}?download=true`, '_blank')}
                    className="flex-1 btn btn-secondary text-sm flex items-center justify-center gap-1"
                  >
                    <Download size={14} />
                    Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Section */}
      {certificates.length > 0 && (
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Award className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Certificates</p>
                <p className="text-2xl font-bold text-gray-900">{certificates.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Learning Hours</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(certificates.reduce((total, cert) => total + cert.totalDuration, 0) / 60)}h
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Latest Achievement</p>
                <p className="text-2xl font-bold text-gray-900">
                  {certificates.length > 0 ? formatDate(certificates[0].completionDate) : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyCertificates
