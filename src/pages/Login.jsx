import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import Icon from '../components/ui/Icon.jsx'
import { cn } from '../utils/cn.js'

export default function Login() {
  const { user, login, registrarDemo, teacherDemo } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('REGISTRAR')
  const [email, setEmail] = useState(registrarDemo.email)
  const [password, setPassword] = useState('••••••••')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={user.role === 'TEACHER' ? '/teacher' : '/dashboard'} replace />

  const switchRole = (r) => {
    setRole(r)
    setEmail(r === 'TEACHER' ? teacherDemo?.email : registrarDemo.email)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      login(role)
      navigate(role === 'TEACHER' ? '/teacher' : '/dashboard')
    }, 400)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #f5f5f5 1px, transparent 1px), linear-gradient(to bottom, #f5f5f5 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)',
        }}
      />

      <div className="relative w-full max-w-[440px]">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-ink-900 grid place-items-center">
            <span className="text-white font-semibold text-[15px] tracking-tight leading-none">NPS</span>
          </div>
          <div className="leading-tight">
            <p className="text-[17px] font-semibold text-ink-900 tracking-tight">Naga Parochial School</p>
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-400 -mt-0.5 font-medium">Registrar System</p>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-[26px] font-semibold text-ink-900 tracking-tight leading-tight">Welcome back</h1>
          <p className="mt-1.5 text-ink-500 text-[13.5px]">Sign in to your workspace.</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          {[
            { id: 'REGISTRAR', label: 'Registrar', icon: 'school', sub: 'Records & administration' },
            { id: 'TEACHER', label: 'Subject Teacher', icon: 'grad', sub: 'Grade input portal' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => switchRole(r.id)}
              className={cn(
                'p-3 rounded-xl border text-left transition-all',
                role === r.id
                  ? 'border-ink-900 bg-ink-50/40 ring-2 ring-ink-900/5'
                  : 'border-ink-100 hover:border-ink-200',
              )}
            >
              <div className="flex items-center gap-2">
                <span className={cn('w-7 h-7 rounded-md grid place-items-center',
                  role === r.id ? 'bg-ink-900 text-white' : 'bg-ink-50 text-ink-500')}>
                  <Icon name={r.icon} size={14} />
                </span>
                <span className="text-[13px] font-semibold text-ink-900">{r.label}</span>
              </div>
              <p className="text-[11.5px] text-ink-400 mt-1.5">{r.sub}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300">
                <Icon name="mail" size={16} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input pl-9 h-11"
                placeholder="you@school.edu.ph"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="label mb-1.5">Password</label>
              <button type="button" className="text-[11.5px] text-ink-500 hover:text-ink-900 mb-1">Forgot?</button>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300">
                <Icon name="lock" size={16} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pl-9 h-11"
                placeholder="Enter your password"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary h-11 w-full mt-3 text-[14px]">
            {loading ? (
              <span className="w-4 h-4 border-2 border-current border-r-transparent rounded-full animate-spin" />
            ) : (
              <>Sign in <Icon name="arrowRight" size={14} /></>
            )}
          </button>
        </form>

        <p className="mt-4 text-[11.5px] text-ink-400 leading-relaxed text-center">
          Demo mode — any password works. Pick a role above.
        </p>

        <p className="mt-10 text-[11px] text-ink-400 text-center font-mono">
          © 2026 Naga Parochial School · Powered by Ava Solutions PH
        </p>
      </div>
    </div>
  )
}
