import { createContext, useContext, useState, useEffect } from 'react'
import { usersAPI } from '../services/api.js'

const AUTH_STORAGE_KEY = 'finance-tracker-auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadStoredAuth = async () => {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY)
      if (stored) {
        try {
          const user = JSON.parse(stored)
          try {
            const allUsers = await usersAPI.getAll()
            const foundUser = allUsers.find((u) => u.email === user.email)
            if (foundUser) {
              const userData = { id: foundUser.id, name: foundUser.name, email: foundUser.email }
              setCurrentUser(userData)
              localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
            } else {
              localStorage.removeItem(AUTH_STORAGE_KEY)
            }
          } catch (error) {
            if (error.code !== 'ERR_NETWORK' && error.code !== 'ECONNREFUSED') {
              console.error('Failed to verify user from API', error)
            }
            setCurrentUser({ id: user.id, name: user.name, email: user.email })
          }
        } catch {
          localStorage.removeItem(AUTH_STORAGE_KEY)
        }
      }
      setIsLoading(false)
    }

    loadStoredAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const allUsers = await usersAPI.getAll()
      const user = allUsers.find((u) => u.email === email && u.password === password)
      if (user) {
        const userData = { id: user.id, name: user.name, email: user.email }
        setCurrentUser(userData)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
        return { success: true }
      }
      return { success: false, error: 'Invalid email or password' }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return {
          success: false,
          error: 'Cannot connect to server. Please start JSON-Server by running: npm run server',
        }
      }
      console.error('Login failed', error)
      return { success: false, error: 'Login failed. Please try again.' }
    }
  }

  const signup = async (name, email, password) => {
    try {
      const allUsers = await usersAPI.getAll()
      const existingUser = allUsers.find((u) => u.email === email)
      if (existingUser) {
        return { success: false, error: 'Email already registered' }
      }

      const newUser = { name, email, password }
      const createdUser = await usersAPI.create(newUser)

      const userData = { id: createdUser.id, name: createdUser.name, email: createdUser.email }
      setCurrentUser(userData)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      return { success: true }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return {
          success: false,
          error: 'Cannot connect to server. Please start JSON-Server by running: npm run server',
        }
      }
      console.error('Signup failed:', error)
      if (error.response?.status === 400) {
        return { success: false, error: 'Invalid user data. Please check your inputs.' }
      }
      if (error.response?.status === 500) {
        return { success: false, error: 'Server error. Please try again later.' }
      }
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create account. Please try again.',
      }
    }
  }

  const updateProfile = async ({ name }) => {
    if (!currentUser?.email) {
      return { success: false, error: 'Not authenticated' }
    }
    try {
      let userId = currentUser.id
      if (!userId) {
        const found = await usersAPI.getByEmail(currentUser.email)
        userId = found?.id
      }
      if (!userId) {
        return { success: false, error: 'User account not found on server' }
      }
      const updated = await usersAPI.patch(userId, { name: name.trim() })
      const userData = { id: updated.id, name: updated.name, email: updated.email }
      setCurrentUser(userData)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData))
      return { success: true, user: userData }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return { success: false, error: 'Cannot connect to server. Please start JSON-Server.' }
      }
      console.error('Profile update failed:', error)
      return { success: false, error: 'Failed to update profile.' }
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
      const found = await usersAPI.getByEmail(currentUser.email)
      if (!found) {
        return { success: false, error: 'User account not found on server.' }
      }
      if (found.password !== currentPassword) {
        return { success: false, error: 'Current password is incorrect.' }
      }
      await usersAPI.patch(found.id, { password: newPassword })
      return { success: true }
    } catch (error) {
      if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
        return { success: false, error: 'Cannot connect to server. Please start JSON-Server.' }
      }
      console.error('Password change failed:', error)
      return { success: false, error: 'Failed to change password.' }
    }
  }

  const logout = () => {
    setCurrentUser(null)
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
