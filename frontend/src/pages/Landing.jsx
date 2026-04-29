import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Award,
  Play,
  CheckCircle,
  Star,
  ArrowRight,
  Mail,
  Phone
} from 'lucide-react'

const Landing = () => {
  const { isAuthenticated } = useAuth()

  const features = [
    {
      icon: BookOpen,
      title: 'Wide Range of Courses',
      description: 'Explore courses in Programming, Design, Business, and more.'
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from industry experts and experienced instructors.'
    },
    {
      icon: Award,
      title: 'Certification',
      description: 'Earn certificates upon course completion.'
    },
    {
      icon: CheckCircle,
      title: 'Secure Enrollment',
      description: 'OTP-verified enrollment system for maximum security.'
    }
  ]

  const stats = [
    { number: '1000+', label: 'Students' },
    { number: '50+', label: 'Courses' },
    { number: '20+', label: 'Instructors' },
    { number: '95%', label: 'Satisfaction' }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-primary-100 rounded-full">
                <GraduationCap className="h-12 w-12 text-primary-600" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Learn Without
              <span className="text-gradient"> Limits</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Discover world-class courses, learn from expert instructors, and advance your career with EduNexis - your gateway to quality education.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/register"
                    className="btn btn-primary px-8 py-3 text-lg flex items-center justify-center"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-secondary px-8 py-3 text-lg flex items-center justify-center"
                  >
                    Sign In
                  </Link>
                </>
              ) : (
                <Link
                  to="/dashboard"
                  className="btn btn-primary px-8 py-3 text-lg inline-flex items-center justify-center"
                >
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5 flex-shrink-0" />
                </Link>
              )}
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-primary-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-secondary-200 rounded-full opacity-20 animate-pulse"></div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose EduNexis?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide the best learning experience with modern features and expert guidance.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <feature.icon className="h-8 w-8 text-primary-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-bg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Start Learning?
          </h2>
          <p className="text-xl text-white opacity-90 mb-8">
            Join thousands of students already learning on EduNexis
          </p>
          
          {!isAuthenticated && (
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-3 bg-white text-primary-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Start Learning Now
              <ArrowRight className="ml-2 h-5 w-5 flex-shrink-0" />
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* EduNexis Section */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <GraduationCap className="h-8 w-8" />
                <h3 className="text-xl font-bold">EduNexis</h3>
              </div>
              <p className="text-gray-300 leading-relaxed">
                A modern platform designed to make education accessible, engaging, and effective for students and instructors worldwide.
              </p>
            </div>

            {/* Useful Links Section */}
            <div>
              <h3 className="text-xl font-bold mb-4">Useful Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link 
                    to="/login" 
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Login
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/register" 
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Register
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/privacy-policy" 
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Section */}
            <div>
              <h3 className="text-xl font-bold mb-4">Contact</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 mt-1 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="text-gray-300">Ahmedabad, Gujarat, India</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-primary-400" />
                  <span className="text-gray-300">edunexis3@gmail.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-primary-400" />
                  <span className="text-gray-300">+91-9090909090</span>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright Section */}
          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2026 EduNexis. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
