import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { useApp } from '../../contexts/AppContext.jsx'
import { cn } from '../../utils/cn.js'
import Icon from '../ui/Icon.jsx'

const REGISTRAR_NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: '/dashboard' },
  {
    section: 'Records',
    items: [
      { key: 'students', label: 'Students', icon: 'students', to: '/students' },
      { key: 'enrollment', label: 'Enrollment', icon: 'enrollment', to: '/enrollment/applications' },
      { key: 'enrollment-details', label: 'Enrollment Details', icon: 'documents', to: '/enrollment/details' },
      { key: 'sections', label: 'Sections', icon: 'sections', to: '/sections' },
      { key: 'class-records', label: 'Class Records (NPS)', icon: 'book', to: '/class-records' },
    ],
  },
  {
    section: 'Academics',
    items: [
      { key: 'grades', label: 'Grades', icon: 'grades', to: '/grades' },
      { key: 'attendance', label: 'Attendance', icon: 'attendance', to: '/attendance' },
      { key: 'teachers', label: 'Subject Teachers', icon: 'users', to: '/teachers' },
    ],
  },
  {
    section: 'Administration',
    items: [
      { key: 'documents', label: 'Documents', icon: 'documents', to: '/documents' },
      { key: 'school-years', label: 'School Years', icon: 'calendar', to: '/school-years' },
      { key: 'reports', label: 'Reports', icon: 'reports', to: '/reports' },
      { key: 'statistics', label: 'Statistics', icon: 'reports', to: '/statistics' },
    ],
  },
  {
    section: 'System',
    items: [
      { key: 'settings', label: 'Settings', icon: 'settings', to: '/settings' },
    ],
  },
]

const TEACHER_NAV = [
  { key: 'teacher-dashboard', label: 'Dashboard', icon: 'dashboard', to: '/teacher' },
  {
    section: 'Teaching',
    items: [
      { key: 'teacher-grades', label: 'Grade Input', icon: 'edit', to: '/teacher/grades' },
      { key: 'teacher-classes', label: 'My Classes', icon: 'sections', to: '/teacher/classes' },
    ],
  },
]

export default function Sidebar({ mobile = false, onNavigate }) {
  const { user, logout, hasAccess, isTeacher } = useAuth()
  const { activeSchoolYear } = useApp()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
    onNavigate?.()
  }

  const NAV = isTeacher ? TEACHER_NAV : REGISTRAR_NAV

  const renderItem = (item) => {
    if (!hasAccess(item.key)) return null
    return (
      <NavLink
        key={item.key}
        to={item.to}
        end={item.to === '/teacher'}
        onClick={onNavigate}
        className={({ isActive }) => cn('nav-link group', isActive && 'active')}
      >
        {({ isActive }) => (
          <>
            <span className={cn('text-ink-400 group-hover:text-ink-900 transition-colors', isActive && 'text-ink-900')}>
              <Icon name={item.icon} size={16} />
            </span>
            <span className="flex-1">{item.label}</span>
          </>
        )}
      </NavLink>
    )
  }

  return (
    <aside className={cn(
      'flex flex-col h-full w-64 bg-white border-r border-ink-100',
      !mobile && 'hidden lg:flex',
    )}>
      {/* Brand */}
      <div className="h-16 px-5 flex items-center gap-3 border-b border-ink-100">
        <Link to={isTeacher ? '/teacher' : '/dashboard'} className="flex items-center gap-2.5" onClick={onNavigate}>
          <div className="w-8 h-8 rounded-lg bg-ink-900 grid place-items-center">
            <span className="text-white font-semibold text-[11px] tracking-tight leading-none">NPS</span>
          </div>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold text-ink-900 tracking-tight">Naga Parochial</p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400 -mt-0.5 font-medium">
              {isTeacher ? 'Teacher Portal' : 'Registrar System'}
            </p>
          </div>
        </Link>
      </div>

      {/* SY context */}
      <div className="px-4 pt-4 pb-2">
        <div className="rounded-lg border border-ink-100 p-3 bg-ink-50/40">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-ink-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-sage-400" />
            Active School Year
          </div>
          <div className="mt-1 text-[14px] font-semibold text-ink-900">{activeSchoolYear.label}</div>
          <div className="text-[11px] text-ink-400 mt-0.5 font-mono">
            {new Date(activeSchoolYear.start).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })} – {new Date(activeSchoolYear.end).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: '2-digit' })}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto">
        {NAV.map((entry, i) => {
          if (entry.to) return renderItem(entry)
          const items = entry.items.filter((it) => hasAccess(it.key))
          if (!items.length) return null
          return (
            <div key={i} className="mt-4 first:mt-2">
              <div className="section-title px-2.5 mb-1.5">{entry.section}</div>
              <div className="space-y-0.5">
                {items.map(renderItem)}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Foot — user + logout */}
      <div className="px-3 py-3 border-t border-ink-100 space-y-2">
        <div className="flex items-center gap-2.5 px-1.5">
          <div className={cn(
            'w-8 h-8 rounded-full grid place-items-center text-white text-[11px] font-semibold',
            isTeacher ? 'bg-ochre-500' : 'bg-ink-900',
          )}>
            {user?.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-medium text-ink-900 truncate">{user?.name}</p>
            <p className="text-[10.5px] text-ink-400 truncate">{user?.title}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-ink-500 hover:text-ink-900 hover:bg-ink-50 transition-all"
        >
          <Icon name="logout" size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  )
}
