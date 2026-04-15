import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext(null)

function persistToken(token) {
  if (token) {
    localStorage.setItem('rentify_token', token)
  } else {
    localStorage.removeItem('rentify_token')
  }
}

function persistPendingEmail(email) {
  if (email) {
    localStorage.setItem('rentify_pending_email', email)
  } else {
    localStorage.removeItem('rentify_pending_email')
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pendingEmail, setPendingEmail] = useState(localStorage.getItem('rentify_pending_email') || '')

  useEffect(() => {
    const token = localStorage.getItem('rentify_token')

    if (!token) {
      setLoading(false)
      return
    }

    api
      .get('/auth/me')
      .then(data => setUser(data.user))
      .catch(() => {
        persistToken('')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const value = {
    user,
    loading,
    pendingEmail,
    async register(payload) {
      const data = await api.post('/auth/register', payload)
      setPendingEmail(data.user.email)
      persistPendingEmail(data.user.email)
      return data
    },
    async login(payload) {
      const data = await api.post('/auth/login', payload)
      setUser(data.user)
      persistToken(data.token)
      return data
    },
    forgotPassword(payload) {
      return api.post('/auth/forgot-password', payload)
    },
    resetPassword(payload) {
      return api.post('/auth/reset-password', payload)
    },
    async verifyOtp(payload) {
      const data = await api.post('/auth/verify-otp', payload)
      setUser(data.user)
      persistToken(data.token)
      setPendingEmail('')
      persistPendingEmail('')
      return data
    },
    async resendOtp(email) {
      const data = await api.post('/auth/resend-otp', { email })
      setPendingEmail(email)
      persistPendingEmail(email)
      return data
    },
    async refreshUser() {
      const data = await api.get('/auth/me')
      setUser(data.user)
      return data.user
    },
    logout() {
      setUser(null)
      persistToken('')
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
