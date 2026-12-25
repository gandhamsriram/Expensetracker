import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI, TOKEN_STORAGE_KEY } from '../services/api.js'

const AUTH_STORAGE_KEY = 'finance-tracker-auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY)
      if (!token) {
        localStorage.removeItem(AUTH_STORAGE_KEY)
        setIsLoading(false)
        return
      }

      try {
        const user = await authAPI.me()
        const userData = { id: user.id, name: user.name, email: user.email }
        setCurrentUser(userData)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 404) {
          localStorage.removeItem(TOKEN_STORAGE_KEY)
          localStorage.removeItem(AUTH_STORAGE_KEY)
          setCurrentUser(null)
        } else {
          // Keep cached user profile if API is temporarily unreachable
          try {
            const cached = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null')
            if (cached?.email) setCurrentUser(cached)
          } catch {
            // ignore parse error
          }
        }
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [])

  const login = async (email, password) => {
    try {
      const { token, user } = await authAPI.login({ email, password })
      const userData = { id: user.id, name: user.name, email: user.email }
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      setCurrentUser(userData)
      return { success: true }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return {
          success: false,
          error: 'Cannot connect to backend server. Please ensure the API server is running.',
        }
      }
      return {
        success: false,
        error: error.response?.data?.message || 'Invalid email or password',
      }
    }
  }

  const signup = async (name, email, password) => {
    try {
      const { token, user } = await authAPI.signup({ name, email, password })
      const userData = { id: user.id, name: user.name, email: user.email }
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      setCurrentUser(userData)
      return { success: true }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return {
          success: false,
          error: 'Cannot connect to backend server. Please ensure the API server is running.',
        }
      }
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create account. Please try again.',
      }
    }
  }

  const updateProfile = async ({ name }) => {
    if (!currentUser?.email) {
      return { success: false, error: 'Not authenticated' }
    }
    try {
      const updated = await authAPI.updateProfile({ name: name.trim() })
      const userData = { id: updated.id, name: updated.name, email: updated.email }
      setCurrentUser(userData)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      return { success: true, user: userData }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update profile.',
      }
    }
  }

  const changePassword = async ({ currentPassword, newPassword }) => {
    if (!currentUser?.email) {
      return { success: false, error: 'Not authenticated' }
    }
    if (!newPassword || newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' }
    }
    try {
      await authAPI.changePassword({ currentPassword, newPassword })
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to change password.',
      }
    }
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  return (
    <AuthContext.Provider
      value={{ currentUser, isLoading, login, signup, logout, updateProfile, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
