import { createContext, useContext, useState, useEffect } from 'react'
import { ROLES, ROLE_PERMISSIONS } from '../data/constants.js'

const AuthContext = createContext(null)

// Single-role system: Registrar only.
const DEMO_USER = {
  id: 'u-001',
  name: 'Elena Mendoza',
  email: 'registrar@avasolutions.ph',
  role: 'REGISTRAR',
  title: 'Senior Registrar',
  initials: 'EM',
}

const STORAGE_KEY = 'ava:auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  }, [user])

  const login = () => setUser(DEMO_USER)
  const logout = () => setUser(null)

  const hasAccess = (moduleKey) => {
    if (!user) return false
    return ROLE_PERMISSIONS[user.role]?.includes(moduleKey)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasAccess, roles: ROLES, demoUser: DEMO_USER }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
