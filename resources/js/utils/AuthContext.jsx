import React, { createContext, useState, useEffect, useContext } from 'react'
import { api } from './api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        try {
          const response = await api.get('/user')
          setUser(response.data.user)
        } catch (error) {
          console.error('Failed to fetch user data:', error)
          localStorage.removeItem('auth_token')
        }
      }
      setLoading(false)
    }
    loadUser()
  }, [])

  const login = async (credentials) => {
    setLoading(true)
    try {
      const response = await api.post('/login', credentials)
      localStorage.setItem('auth_token', response.data.token)
      setUser(response.data.user)
      return response.data.user
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData) => {
    setLoading(true)
    try {
      const response = await api.post('/register', userData) // Assuming a /register endpoint exists
      localStorage.setItem('auth_token', response.data.token)
      setUser(response.data.user)
      return response.data.user
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    setLoading(true)
    try {
      await api.post('/logout')
      localStorage.removeItem('auth_token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  return useContext(AuthContext)
}