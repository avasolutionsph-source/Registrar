import { cn } from '../../utils/cn.js'

const TONES = {
  neutral: 'border-ink-100 bg-ink-50 text-ink-600',
  muted: 'border-ink-100 bg-white text-ink-400',
  primary: 'border-ink-800 bg-ink-900 text-white',
  success: 'border-sage-100 bg-sage-50 text-sage-500',
  warn: 'border-amber-200 bg-amber-50 text-amber-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
  danger: 'border-brick-100 bg-brick-50 text-brick-500',
  outline: 'border-ink-200 bg-transparent text-ink-600',
}

const DOT_COLORS = {
  neutral: 'bg-ink-400',
  muted: 'bg-ink-300',
  primary: 'bg-white',
  success: 'bg-sage-400',
  warn: 'bg-amber-500',
  info: 'bg-sky-500',
  danger: 'bg-brick-400',
  outline: 'bg-ink-300',
}

export default function Badge({ tone = 'neutral', dot = false, children, className = '' }) {
  return (
    <span className={cn('chip', TONES[tone] || TONES.neutral, className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', DOT_COLORS[tone])} />}
      {children}
    </span>
  )
}
