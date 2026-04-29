import { createContext, useContext, useReducer, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

// Create context
const AuthContext = createContext()

// Initial state
const initialState = {
  user: null,
  loading: true,
  isAuthenticated: false
}

// Reducer function
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false
      }
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      }
    case 'USER_LOADED':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false
      }
    case 'AUTH_ERROR':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false
      }
    default:
      return state
  }
}

// Create provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Set up axios defaults and load user on app start
  useEffect(() => {
    // Set up axios defaults
    axios.defaults.headers.common['Content-Type'] = 'application/json'
    const apiUrl = import.meta.env.VITE_API_URL
    if (apiUrl) {
      axios.defaults.baseURL = apiUrl
    }
    
    // Load user if token exists
    const loadUser = async () => {
      try {
        // Check for token in localStorage
        const token = localStorage.getItem('token')
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          // Only try to load user if we have a token
          const res = await axios.get('/api/auth/me')
          dispatch({
            type: 'USER_LOADED',
            payload: { user: res.data.user }
          })
        } else {
          // No token, set loading to false
          dispatch({ type: 'AUTH_ERROR' })
        }
      } catch (error) {
        console.error('Auth error:', error)
        // Clear token if it's invalid
        localStorage.removeItem('token')
        delete axios.defaults.headers.common['Authorization']
        
        // It's okay if user is not logged in, just set loading to false
        dispatch({
          type: 'AUTH_ERROR'
        })
      }
    }

    loadUser()
  }, []) // Empty dependency array - only run once on mount

  // Register user
  const register = async (formData) => {
    try {
      const res = await axios.post('/api/auth/register', formData)
      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: { user: res.data.user }
      })
      toast.success(res.data.message)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Login user
  const login = async (formData) => {
    try {
      console.log('🔍 Attempting login with:', formData.email)
      
      const res = await axios.post('/api/auth/login', formData)
      
      console.log('📥 Login response:', res.data)
      
      // Store token in localStorage and set Authorization header
      const token = res.data.token
      localStorage.setItem('token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user: res.data.user }
      })
      
      toast.success(res.data.message)
      return { success: true }
    } catch (error) {
      console.error('❌ Login error:', error.response?.data || error.message)
      const message = error.response?.data?.message || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  // Logout user
  const logout = async () => {
    try {
      await axios.post('/api/auth/logout')
    } catch (error) {
      // Continue with logout even if server call fails
    }
    
    // Clear token and Authorization header
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
    
    dispatch({
      type: 'LOGOUT'
    })
    toast.success('Logged out successfully')
  }

  // Update profile
  const updateProfile = async (formData) => {
    try {
      const res = await axios.put('/api/users/profile', formData)
      dispatch({
        type: 'USER_LOADED',
        payload: { user: res.data.user }
      })
      toast.success(res.data.message)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const value = {
    ...state,
    register,
    login,
    logout,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
