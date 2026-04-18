import { createContext, useContext, useState, useCallback } from 'react'
import { SCHOOL_YEARS } from '../data/constants.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [activeSchoolYear, setActiveSchoolYear] = useState(
    SCHOOL_YEARS.find((sy) => sy.active) || SCHOOL_YEARS[0],
  )
  const [toasts, setToasts] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const addToast = useCallback((toast) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, ...toast }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])

  return (
    <AppContext.Provider
      value={{
        activeSchoolYear,
        setActiveSchoolYear,
        toasts,
        addToast,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
