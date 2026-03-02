import { useState, useRef } from 'react'
import { Download, Award, Calendar, Clock, User, CheckCircle } from 'lucide-react'
import { toast } from 'react-toastify'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const Certificate = ({ certificate, onDownload }) => {
  const certificateRef = useRef(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      console.log('🔍 Starting PDF download for certificate:', certificate.certificateId)
      
      const element = certificateRef.current
      if (!element) {
        throw new Error('Certificate element not found')
      }

      console.log('📸 Found certificate element, creating canvas...')

      // Create canvas from the certificate element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false, // Disable html2canvas logging
        width: element.offsetWidth * 2,
        height: element.offsetHeight * 2
      })

      console.log('📊 Canvas created, dimensions:', {
        width: canvas.width,
        height: canvas.height
      })

      // Convert canvas to image
      const imgData = canvas.toDataURL('image/png')
      console.log('🖼️ Image data created, length:', imgData.length)
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      console.log('📄 PDF created, adding image...')

      // Calculate dimensions to fit the certificate
      const pdfWidth = 297 // A4 width in mm (landscape)
      const pdfHeight = 210 // A4 height in mm (landscape)
      const imgWidth = pdfWidth
      const imgHeight = (canvas.height * pdfWidth) / canvas.width

      console.log('📏 Calculated dimensions:', {
        pdfWidth,
        pdfHeight,
        imgWidth,
        imgHeight
      })

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
      
      // Download the PDF
      const fileName = `Certificate-${certificate.certificateId}.pdf`
      pdf.save(fileName)
      
      console.log('✅ PDF saved successfully:', fileName)
      toast.success('Certificate downloaded successfully!')
    } catch (error) {
      console.error('❌ Error generating PDF:', error)
      console.error('Error details:', error.message)
      console.error('Error stack:', error.stack)
      
      // Fallback: try to download as image
      try {
        console.log('🔄 Trying fallback download as image...')
        const element = certificateRef.current
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff'
        })
        
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `Certificate-${certificate.certificateId}.png`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          URL.revokeObjectURL(url)
          
          toast.success('Certificate downloaded as image!')
        })
      } catch (fallbackError) {
        console.error('❌ Fallback download also failed:', fallbackError)
        toast.error(`Failed to download certificate: ${error.message}`)
      }
    } finally {
      setIsDownloading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Certificate Container */}
        <div 
          ref={certificateRef}
          className="bg-white rounded-lg shadow-xl overflow-hidden print:shadow-none print:rounded-none"
        >
          {/* Certificate Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 text-center">
            <div className="flex justify-center mb-4">
              <Award className="h-16 w-16 text-yellow-300" />
            </div>
            <h1 className="text-4xl font-bold mb-2">Certificate of Completion</h1>
            <p className="text-xl opacity-90">This is to certify that</p>
          </div>

          {/* Student Name */}
          <div className="py-8 text-center border-b-2 border-gray-200">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {certificate.studentName}
            </h2>
            <p className="text-lg text-gray-600">has successfully completed the course</p>
          </div>

          {/* Course Details */}
          <div className="py-8 px-12">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                {certificate.courseTitle}
              </h3>
              <div className="flex justify-center items-center gap-2 text-gray-600 mb-4">
                <User size={18} />
                <span>Instructor: {certificate.instructorName}</span>
              </div>
              <div className="flex justify-center items-center gap-2 text-gray-600">
                <Clock size={18} />
                <span>Duration: {formatDuration(certificate.totalDuration)}</span>
              </div>
            </div>

            {/* Achievement Badge */}
            <div className="flex justify-center mb-8">
              <div className="bg-yellow-100 rounded-full p-4">
                <CheckCircle className="h-12 w-12 text-yellow-600" />
              </div>
            </div>

            {/* Certificate Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Calendar size={16} />
                  <span className="text-sm font-medium">Completion Date</span>
                </div>
                <p className="text-lg font-semibold text-gray-800">
                  {formatDate(certificate.completionDate)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Award size={16} />
                  <span className="text-sm font-medium">Grade</span>
                </div>
                <p className="text-lg font-semibold text-gray-800">
                  {certificate.grade}
                </p>
              </div>
            </div>

            {/* Certificate ID */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Certificate ID</p>
                <p className="font-mono text-sm font-semibold text-gray-800">
                  {certificate.certificateId}
                </p>
              </div>
            </div>
          </div>

          {/* Certificate Footer */}
          <div className="bg-gray-100 px-12 py-6">
            <div className="text-center">
              <div className="w-32 border-t-2 border-gray-400 mb-2"></div>
              <p className="text-sm text-gray-600">Instructor Signature</p>
              <p className="font-medium text-gray-800">{certificate.instructorName}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center print:hidden">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="btn btn-primary flex items-center gap-2 px-6 py-3 text-base font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            <Download size={18} />
            {isDownloading ? (
              <>
                <LoadingSpinner size="small" />
                <span className="ml-2">Downloading...</span>
              </>
            ) : (
              <>
                <Download size={18} />
                <span className="ml-2">Download Certificate</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-container,
          .certificate-container * {
            visibility: visible;
          }
          .certificate-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}

export default Certificate
