import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ff_token')
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      api.get('/auth/me').then(r => setUser(r.data)).catch(() => localStorage.removeItem('ff_token')).finally(() => setLoading(false))
    } else setLoading(false)
  }, [])

  const login = async (email, password) => {
    const fd = new FormData()
    fd.append('username', email)
    fd.append('password', password)
    const res = await api.post('/auth/login', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    localStorage.setItem('ff_token', res.data.access_token)
    api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`
    setUser(res.data.user)
    return res.data
  }

  const signup = async (data) => {
    const res = await api.post('/auth/signup', data)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('ff_token')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  const updateUser = (u) => setUser(u)

  return <AuthContext.Provider value={{ user, login, signup, logout, loading, updateUser }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
