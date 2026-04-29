import { useState, useRef } from 'react'
import { Download, Award, Calendar, Clock, User, CheckCircle } from 'lucide-react'
import { toast } from 'react-toastify'
import html2canvas from 'html2canvas'

const Certificate = ({ certificate, onDownload }) => {
  const certificateRef = useRef(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      console.log('🔍 Starting Image download for certificate:', certificate.certificateId)

      const element = certificateRef.current
      if (!element) {
        throw new Error('Certificate element not found')
      }

      console.log('📸 Found certificate element, creating high-res canvas...')

      // Create canvas from the certificate element
      const canvas = await html2canvas(element, {
        scale: 3, // Excellent resolution for images
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: element.offsetWidth,
        height: element.offsetHeight
      })

      console.log('🖼️ Canvas created, downloading image data...')

      // Convert canvas directly to a blob and download as an image
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Certificate-${certificate.certificateId}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)

        console.log('✅ Image saved successfully:')
        toast.success('Certificate Image downloaded successfully!')
      }, 'image/png', 1.0)

    } catch (error) {
      console.error('❌ Error generating image:', error)
      toast.error(`Failed to download certificate: ${error.message}`)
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
    if (!minutes || minutes === 0) return '0 minutes';
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours} hours ${remainingMinutes} minutes`;
    } else {
      return `${remainingMinutes} minutes`;
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 flex flex-col items-center">
      <div className="max-w-5xl w-full flex flex-col items-center">
        {/* Certificate Container */}
        <div
          ref={certificateRef}
          className="relative bg-white text-gray-800 p-2 md:p-4 shadow-2xl rounded-sm print:shadow-none print:p-0 mx-auto w-full max-w-[1000px] aspect-[1.414/1] overflow-hidden"
        >
          {/* Outer Border */}
          <div className="absolute inset-4 border border-amber-500/30"></div>
          {/* Inner Border */}
          <div className="absolute inset-[1.25rem] border-[6px] md:border-[8px] border-double border-amber-600/40 p-4 md:p-8 flex flex-col items-center text-center bg-[#fdfbf7]">

            {/* Background watermark/pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center overflow-hidden">
              <Award className="w-[80%] h-[80%] text-amber-900" />
            </div>

            <div className="relative z-10 w-full h-full flex flex-col justify-between items-center">

              {/* Header Section */}
              <div className="flex flex-col items-center mt-1 md:mt-2 w-full">
                <div className="flex items-center justify-center gap-2 md:gap-3 mb-1 md:mb-2 w-full">
                  <div className="h-[1px] md:h-0.5 max-w-[60px] md:max-w-[120px] w-full bg-amber-600/60 hidden sm:block"></div>
                  <Award className="h-6 w-6 md:h-8 md:w-8 text-amber-600" />
                  <div className="h-[1px] md:h-0.5 max-w-[60px] md:max-w-[120px] w-full bg-amber-600/60 hidden sm:block"></div>
                </div>
                <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-serif text-slate-800 tracking-[0.1em] md:tracking-[0.15em] uppercase mb-1" style={{ fontFamily: 'Georgia, serif' }}>
                  Certificate of Completion
                </h1>
                <p className="text-xs md:text-base lg:text-lg text-amber-800/80 font-serif italic mb-1 md:mb-2">
                  This is to proudly certify that
                </p>
              </div>

              {/* Recipient Section */}
              <div className="w-full flex flex-col items-center justify-center flex-1 py-1 md:py-2">
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-1 md:mb-2 font-serif border-b-2 border-amber-400/50 pb-1 md:pb-2 px-4 md:px-12 inline-block" style={{ fontFamily: 'Georgia, serif' }}>
                  {certificate.studentName}
                </h2>
                <p className="text-xs md:text-sm lg:text-base text-slate-600 font-serif italic mb-1 md:mb-2">
                  has successfully completed the course
                </p>
                <h3 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-slate-800 uppercase tracking-wider md:tracking-widest px-2 md:px-8 font-serif leading-tight">
                  {certificate.courseTitle}
                </h3>
              </div>

              {/* Details and Signatures */}
              <div className="w-full grid grid-cols-3 gap-2 md:gap-4 items-end mt-1 md:mt-2 mb-1 md:mb-4 px-2 md:px-6">

                {/* Left Side: Details */}
                <div className="text-left flex flex-col gap-1 md:gap-2">
                  <div>
                    <p className="text-[7px] md:text-[9px] text-slate-500 uppercase tracking-widest font-semibold mb-0.5">Completion Date</p>
                    <p className="text-[10px] md:text-xs lg:text-sm font-serif text-slate-800 font-medium border-b border-slate-300 pb-0.5">{formatDate(certificate.completionDate)}</p>
                  </div>
                  <div>
                    <p className="text-[7px] md:text-[9px] text-slate-500 uppercase tracking-widest font-semibold mb-0.5">Duration</p>
                    <p className="text-[10px] md:text-xs lg:text-sm font-serif text-slate-800 font-medium border-b border-slate-300 pb-0.5">{formatDuration(certificate.totalDuration)}</p>
                  </div>
                  {certificate.grade && (
                    <div>
                      <p className="text-[7px] md:text-[9px] text-slate-500 uppercase tracking-widest font-semibold mb-0.5">Grade Achieved</p>
                      <p className="text-[10px] md:text-xs lg:text-sm font-serif text-slate-800 font-medium border-b border-slate-300 pb-0.5">{certificate.grade}</p>
                    </div>
                  )}
                </div>

                {/* Center: Empty Space */}
                <div className="flex justify-center items-center relative h-full pb-0.5 md:pb-1">
                  {/* Removed Verified Badge */}
                </div>

                {/* Right Side: Signature */}
                <div className="text-right flex flex-col items-end gap-1 md:gap-1.5 justify-end h-full pb-0.5 md:pb-1">
                  <div className="w-24 sm:w-32 md:w-40 text-center text-slate-800">
                    <div className="h-8 sm:h-10 md:h-12 flex items-end justify-center mb-0 overflow-visible">
                      <span className="text-sm sm:text-base md:text-lg font-light opacity-90 font-serif" style={{ fontFamily: 'Georgia, serif', display: 'inline-block' }}>
                        {certificate.instructorName}
                      </span>
                    </div>
                    <div className="border-t-[1.5px] border-slate-400 pt-1.5 md:pt-2">
                      <p className="text-[6px] sm:text-[7px] md:text-[8px] font-bold text-slate-700 uppercase tracking-widest">Instructor Signature</p>
                      <p className="text-[5px] sm:text-[6px] md:text-[8px] text-slate-500 mt-1 truncate w-full font-serif">{certificate.instructorName}</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Footer text */}
              <div className="w-full flex justify-center text-[5px] sm:text-[7px] md:text-[9px] text-slate-400 uppercase tracking-widest font-sans px-2 md:px-6 mt-auto">
                <span>Certificate ID: <strong className="font-mono text-slate-500">{certificate.certificateId}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex justify-center print:hidden pb-12 w-full">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="group relative flex items-center justify-center gap-3 px-6 md:px-10 py-4 bg-slate-900 text-white text-base md:text-lg font-medium rounded-xl shadow-xl hover:shadow-2xl hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-amber-500/30 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden w-full max-w-sm"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
            <Download size={24} className="relative z-10 transition-transform group-hover:scale-110" />
            {isDownloading ? (
              <span className="relative z-10 flex items-center gap-2">
                <span className="animate-pulse">Generating High-Res Image...</span>
              </span>
            ) : (
              <span className="relative z-10 tracking-wide">Download Certificate</span>
            )}
          </button>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          @page {
            size: landscape;
            margin: 0;
          }
          body {
            background-color: white;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body * {
            visibility: hidden;
          }
          .certificate-container,
          .certificate-container * {
            visibility: visible;
          }
          /* We target the container ref to cover the whole printed page */
          .w-full.max-w-\\[1000px\\] {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-width: none !important;
            margin: 0 !important;
            box-shadow: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  )
}

export default Certificate
