import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import CourseDetail from './pages/CourseDetail'
import OTPVerification from './pages/OTPVerification'
import CertificatePage from './pages/CertificatePage'
import MyCertificates from './pages/MyCertificates'
import QuizManager from './components/QuizManager'
import QuizTaker from './components/QuizTaker'
import LoadingSpinner from './components/LoadingSpinner'
import Chatbot from './components/Chatbot'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          <Route path="course/:id" element={<CourseDetail />} />
          <Route path="otp-verification/:courseId" element={user?.role === 'student' ? <OTPVerification /> : <Navigate to="/dashboard" />} />
          <Route path="certificate/:certificateId" element={user ? <CertificatePage /> : <Navigate to="/login" />} />
        </Route>

        {/* Protected Routes */}
        <Route path="/dashboard" element={user ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={
            user?.role === 'student' ? <Navigate to="/dashboard/student" /> :
              user?.role === 'instructor' ? <Navigate to="/dashboard/instructor" /> :
                user?.role === 'admin' ? <Navigate to="/dashboard/admin" /> :
                  <Navigate to="/login" />
          } />
          <Route path="student" element={user?.role === 'student' ? <StudentDashboard /> : <Navigate to="/dashboard" />} />
          <Route path="instructor" element={user?.role === 'instructor' ? <InstructorDashboard /> : <Navigate to="/dashboard" />} />
          <Route path="admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/dashboard" />} />
          <Route path="certificates" element={user?.role === 'student' ? <MyCertificates /> : <Navigate to="/dashboard" />} />
          <Route path="quiz-manager" element={user?.role === 'instructor' ? <QuizManager /> : <Navigate to="/dashboard" />} />
          <Route path="quiz/:id" element={user?.role === 'student' ? <QuizTaker /> : <Navigate to="/dashboard" />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Chatbot />
    </>
  )
}

export default App
