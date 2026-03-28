import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api/client.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore session from stored token on mount
  useEffect(() => {
    const token = localStorage.getItem('cm_access')
    if (!token) { setLoading(false); return }
    api.me()
      .then(u => setUser(u))
      .catch(() => {
        localStorage.removeItem('cm_access')
        localStorage.removeItem('cm_refresh')
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem('cm_access',  data.access)
    localStorage.setItem('cm_refresh', data.refresh)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (email, password, name) => {
    const data = await api.register(email, password, name)
    localStorage.setItem('cm_access',  data.access)
    localStorage.setItem('cm_refresh', data.refresh)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('cm_access')
    localStorage.removeItem('cm_refresh')
    setUser(null)
  }, [])

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  return useContext(AuthCtx)
}
