import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useApp } from '../contexts/AppContext.jsx'
import Sidebar from '../components/layout/Sidebar.jsx'
import Topbar from '../components/layout/Topbar.jsx'
import Icon from '../components/ui/Icon.jsx'

export default function DashboardLayout() {
  const { user } = useAuth()
  const { sidebarOpen, setSidebarOpen, toasts } = useApp()

  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden animate-fadeIn">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 animate-slideInRight" style={{ animationName: 'slideUp' }}>
            <Sidebar mobile onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-50 space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className="bg-ink-900 text-paper-50 px-4 py-3 pr-8 rounded-lg shadow-card-hover flex items-start gap-2 max-w-sm animate-slideUp">
            <Icon name={t.tone === 'success' ? 'circleCheck' : 'info'} size={16} className="mt-0.5 text-ochre-400" />
            <div>
              <p className="text-[13px] font-medium">{t.title}</p>
              {t.description && <p className="text-[12px] text-paper-300/70 mt-0.5">{t.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
