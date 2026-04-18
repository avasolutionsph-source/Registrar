import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useApp } from '../../contexts/AppContext.jsx'
import { SCHOOL_YEARS } from '../../data/constants.js'
import { cn } from '../../utils/cn.js'
import Icon from '../ui/Icon.jsx'
import Badge from '../ui/Badge.jsx'

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside()
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [ref, onOutside])
}

function DropdownMenu({ trigger, children, align = 'right' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            'absolute top-full mt-2 min-w-[240px] max-w-[320px] bg-paper-50 border border-ink-100 rounded-lg shadow-card-hover py-1.5 z-40 animate-slideUp',
            align === 'right' ? 'right-0' : 'left-0',
          )}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export default function Topbar() {
  const { user, logout } = useAuth()
  const { activeSchoolYear, setActiveSchoolYear, setSidebarOpen } = useApp()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [query, setQuery] = useState('')

  const notifications = [
    { id: 1, tone: 'primary', icon: 'enrollment', title: '3 new enrollment applications', time: '8 min ago' },
    { id: 2, tone: 'warn', icon: 'documents', title: 'Form 137 request awaiting review', time: '42 min ago' },
    { id: 3, tone: 'info', icon: 'attendance', title: 'Attendance report ready — Grade 7', time: '2 hr ago' },
    { id: 4, tone: 'muted', icon: 'calendar', title: 'SY 2024–2025 archive scheduled', time: 'Yesterday' },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/students?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 bg-paper-50/80 backdrop-blur-md border-b border-ink-100 flex items-center gap-3">
      <button
        className="lg:hidden btn-ghost -ml-2 p-2"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        <Icon name="menu" size={18} />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300">
            <Icon name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, LRN, applications…"
            className="input pl-9 h-10 bg-paper-100 border-transparent hover:border-ink-100 focus:bg-paper-50"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 hidden md:inline-flex gap-1">
            <span className="kbd">⌘</span>
            <span className="kbd">K</span>
          </span>
        </div>
      </form>

      <div className="flex items-center gap-1.5">
        {/* SY switcher */}
        <DropdownMenu
          trigger={
            <button className="btn-secondary hidden md:inline-flex">
              <Icon name="calendar" size={14} />
              <span>{activeSchoolYear.label}</span>
              <Icon name="chevronDown" size={12} className="text-ink-400" />
            </button>
          }
        >
          <div className="px-3 pt-2 pb-1 section-title">School Year</div>
          {SCHOOL_YEARS.map((sy) => (
            <button
              key={sy.id}
              onClick={() => setActiveSchoolYear(sy)}
              className="w-full px-3 py-2 text-[13px] text-left hover:bg-paper-200 flex items-center justify-between"
            >
              <span className={cn(activeSchoolYear.id === sy.id && 'text-ink-900 font-medium')}>{sy.label}</span>
              {sy.active && <Badge tone="success" dot>Active</Badge>}
              {sy.archived && <Badge tone="muted">Archived</Badge>}
            </button>
          ))}
        </DropdownMenu>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative btn-ghost p-2"
            aria-label="Notifications"
          >
            <Icon name="bell" size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-ochre-400 ring-2 ring-paper-50" />
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
              <div className="absolute top-full right-0 mt-2 w-[360px] bg-paper-50 border border-ink-100 rounded-lg shadow-card-hover z-40 animate-slideUp">
                <div className="px-4 py-3 border-b border-ink-100 flex items-center justify-between">
                  <h3 className="font-display font-semibold text-ink-800">Notifications</h3>
                  <button className="text-[12px] text-ink-400 hover:text-ink-700">Mark all as read</button>
                </div>
                <ul className="max-h-[380px] overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="px-4 py-3 flex items-start gap-3 border-b border-ink-100 last:border-b-0 hover:bg-paper-200/60 cursor-pointer">
                      <div className={cn(
                        'w-8 h-8 rounded-md grid place-items-center shrink-0',
                        n.tone === 'primary' && 'bg-ochre-50 text-ochre-600',
                        n.tone === 'warn' && 'bg-ochre-50 text-ochre-500',
                        n.tone === 'info' && 'bg-sky-50 text-sky-600',
                        n.tone === 'muted' && 'bg-paper-200 text-ink-400',
                      )}>
                        <Icon name={n.icon} size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] text-ink-800 leading-snug">{n.title}</p>
                        <p className="text-[11px] text-ink-400 mt-0.5 font-mono">{n.time}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="px-4 py-2 border-t border-ink-100 text-center">
                  <Link to="/settings" className="text-[12px] text-ink-600 hover:text-ink-900">View all activity</Link>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="h-6 w-px bg-ink-100 mx-1" />

        {/* User menu */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-2 pl-1.5 pr-2 h-9 rounded-md hover:bg-ink-50 transition">
              <div className="w-7 h-7 rounded-full bg-ink-900 text-white grid place-items-center text-[11px] font-semibold">{user?.initials}</div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-[12.5px] font-medium text-ink-900">{user?.name?.split(' ')[0]}</p>
                <p className="text-[10.5px] text-ink-400">Registrar</p>
              </div>
              <Icon name="chevronDown" size={12} className="text-ink-400" />
            </button>
          }
        >
          <div className="px-3 pt-2 pb-1 section-title">Signed in as</div>
          <div className="px-3 pb-2 text-[12px]">
            <p className="font-medium text-ink-900">{user?.name}</p>
            <p className="text-ink-400">{user?.email}</p>
          </div>
          <div className="divider my-1" />
          <button
            onClick={() => { navigate('/settings') }}
            className="w-full px-3 py-2 text-[13px] text-left hover:bg-ink-50 flex items-center gap-2 text-ink-700"
          >
            <Icon name="settings" size={14} />
            Settings
          </button>
          <div className="divider my-1" />
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="w-full px-3 py-2 text-[13px] text-left hover:bg-ink-50 flex items-center gap-2 text-brick-500"
          >
            <Icon name="logout" size={14} />
            Sign out
          </button>
        </DropdownMenu>
      </div>
    </header>
  )
}
