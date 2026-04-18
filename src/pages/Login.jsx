import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import Icon from '../components/ui/Icon.jsx'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('registrar@avasolutions.ph')
  const [password, setPassword] = useState('••••••••')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      login()
      navigate('/dashboard')
    }, 400)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative">
      {/* Subtle grid background */}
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

      <div className="relative w-full max-w-[420px]">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-10 h-10 rounded-xl bg-ink-900 grid place-items-center">
            <span className="text-white font-semibold text-[15px] tracking-tight leading-none">Av</span>
          </div>
          <div className="leading-tight">
            <p className="text-[17px] font-semibold text-ink-900 tracking-tight">Ava Solutions PH</p>
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-400 -mt-0.5 font-medium">Registrar</p>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-[28px] font-semibold text-ink-900 tracking-tight leading-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-ink-500 text-[14px]">
            Sign in to your registrar workspace.
          </p>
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
              <button type="button" className="text-[11.5px] text-ink-500 hover:text-ink-900 mb-1">
                Forgot?
              </button>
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

          <button
            type="submit"
            disabled={loading}
            className="btn-primary h-11 w-full mt-4 text-[14px]"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-current border-r-transparent rounded-full animate-spin" />
            ) : (
              <>
                Sign in
                <Icon name="arrowRight" size={14} />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-[11.5px] text-ink-400 leading-relaxed text-center">
          Demo mode — any password works.
        </p>

        <p className="mt-12 text-[11px] text-ink-400 text-center font-mono">
          © 2026 Ava Solutions PH
        </p>
      </div>
    </div>
  )
}
