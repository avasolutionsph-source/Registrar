import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn.js'
import Icon from './Icon.jsx'

export function Avatar({ name = '??', size = 'md', src, className = '', tone = 'ink' }) {
  const sizes = { xs: 'w-6 h-6 text-[10px]', sm: 'w-8 h-8 text-[11px]', md: 'w-10 h-10 text-[13px]', lg: 'w-12 h-12 text-sm', xl: 'w-16 h-16 text-base' }
  const initials = name
    .replace(/,/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const toneCls = {
    ink: 'bg-ink-900 text-white',
    ochre: 'bg-ink-100 text-ink-800',
    sage: 'bg-sage-400 text-white',
    brick: 'bg-brick-400 text-white',
    paper: 'bg-ink-50 text-ink-700',
  }[tone]

  return (
    <div
      className={cn('relative inline-grid place-items-center rounded-full font-semibold shrink-0', sizes[size], toneCls, className)}
    >
      {src ? <img src={src} alt={name} className="w-full h-full rounded-full object-cover" /> : <span className="tracking-wide">{initials || '??'}</span>}
    </div>
  )
}

export function EmptyState({ icon = 'info', title = 'Nothing here yet', description, action }) {
  return (
    <div className="card p-10 text-center flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-ink-50 grid place-items-center text-ink-400 mb-3">
        <Icon name={icon} size={22} />
      </div>
      <h3 className="text-[15px] font-semibold text-ink-900">{title}</h3>
      {description && <p className="text-[13px] text-ink-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={cn('shimmer rounded-md bg-ink-100', className)} />
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="flex items-center text-[13px] text-ink-400 gap-1.5">
      {items.map((it, i) => {
        const last = i === items.length - 1
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <Icon name="chevronRight" size={12} className="text-ink-200" />}
            {it.to && !last ? (
              <Link to={it.to} className="hover:text-ink-700 transition">{it.label}</Link>
            ) : (
              <span className={cn(last && 'text-ink-900 font-medium')}>{it.label}</span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

export function PageHeader({ title, subtitle, breadcrumbs, actions, meta }) {
  return (
    <div className="pb-6 mb-6 border-b border-ink-100">
      {breadcrumbs && <div className="mb-3"><Breadcrumbs items={breadcrumbs} /></div>}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[26px] leading-tight font-semibold text-ink-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-[14px] text-ink-500 mt-1 max-w-2xl">{subtitle}</p>}
          {meta}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  )
}
