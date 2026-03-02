import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Certificate from '../components/Certificate'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-toastify'
import axios from 'axios'

const CertificatePage = () => {
  const { certificateId } = useParams()
  const { user } = useAuth()
  const [certificate, setCertificate] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (certificateId) {
      fetchCertificate()
    }
  }, [certificateId])

  const fetchCertificate = async () => {
    try {
      const res = await axios.get(`/api/certificates/${certificateId}`)
      setCertificate(res.data.certificate)
    } catch (error) {
      console.error('Error fetching certificate:', error)
      toast.error('Failed to load certificate')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (certificateData) => {
    try {
      const res = await axios.get(`/api/certificates/${certificateId}/download`)
      
      // Create a simple text-based certificate download
      const certificateText = `
CERTIFICATE OF COMPLETION

This is to certify that ${certificateData.studentName}
has successfully completed the course:

${certificateData.courseTitle}

Instructor: ${certificateData.instructorName}
Duration: ${certificateData.totalDuration} minutes
Grade: ${certificateData.grade}

Completion Date: ${new Date(certificateData.completionDate).toLocaleDateString()}
Certificate ID: ${certificateData.certificateId}
Verification Code: ${certificateData.verificationCode}

This certificate can be verified at: /api/certificates/verify/${certificateData.verificationCode}
      `.trim()

      // Create and download file
      const blob = new Blob([certificateText], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Certificate-${certificateData.certificateId}.txt`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading certificate:', error)
      throw error
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!certificate) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-red-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-red-800 mb-2">Certificate Not Found</h3>
            <p className="text-red-600 mb-4">
              The requested certificate could not be found or you don't have permission to view it.
            </p>
            <button
              onClick={() => window.history.back()}
              className="btn btn-secondary"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Certificate 
      certificate={certificate} 
      onDownload={handleDownload}
    />
  )
}

export default CertificatePage
