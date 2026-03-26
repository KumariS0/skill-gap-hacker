import { createContext, useContext, useState, useCallback } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('sgh_user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('sgh_token') || null)

  const login = useCallback(async (email, password) => {
    const form = new URLSearchParams()
    form.append('username', email)
    form.append('password', password)

    const res = await axios.post(`${API}/auth/login`, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    const { access_token } = res.data
    localStorage.setItem('sgh_token', access_token)
    setToken(access_token)

    const me = await axios.get(`${API}/auth/me`, {
      headers: { Authorization: `Bearer ${access_token}` }
    })
    localStorage.setItem('sgh_user', JSON.stringify(me.data))
    setUser(me.data)
    return me.data
  }, [])

  const register = useCallback(async (email, password) => {
    await axios.post(`${API}/auth/register`, { email, password })
    return login(email, password)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('sgh_token')
    localStorage.removeItem('sgh_user')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export { API }
