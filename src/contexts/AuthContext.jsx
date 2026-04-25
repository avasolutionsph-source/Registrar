import { createContext, useContext, useState, useEffect } from 'react'
import { ROLES, ROLE_PERMISSIONS } from '../data/constants.js'
import { teachers } from '../data/mock.js'

const AuthContext = createContext(null)

const REGISTRAR_USER = {
  id: 'u-001',
  name: 'Elena Mendoza',
  email: 'registrar@nps.edu.ph',
  role: 'REGISTRAR',
  title: 'Senior Registrar',
  initials: 'EM',
}

// Pick first teacher as the demo teacher account.
function buildTeacherUser() {
  const t = teachers[0]
  if (!t) return null
  return {
    id: `u-${t.id}`,
    teacherId: t.id,
    name: `${t.honorific} ${t.firstName} ${t.lastName}`,
    email: t.email,
    role: 'TEACHER',
    title: 'Subject Teacher',
    initials: `${t.firstName[0]}${t.lastName[0]}`.toUpperCase(),
  }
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

  const login = (role = 'REGISTRAR') => {
    if (role === 'TEACHER') setUser(buildTeacherUser())
    else setUser(REGISTRAR_USER)
  }
  const logout = () => setUser(null)

  const hasAccess = (moduleKey) => {
    if (!user) return false
    return ROLE_PERMISSIONS[user.role]?.includes(moduleKey)
  }

  const isTeacher = user?.role === 'TEACHER'
  const isRegistrar = user?.role === 'REGISTRAR'

  return (
    <AuthContext.Provider value={{
      user, login, logout, hasAccess, roles: ROLES,
      registrarDemo: REGISTRAR_USER, teacherDemo: buildTeacherUser(),
      isTeacher, isRegistrar,
    }}>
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
