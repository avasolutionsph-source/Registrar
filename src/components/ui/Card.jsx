import { cn } from '../../utils/cn.js'

export default function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag className={cn('card p-5', className)} {...props}>
      {children}
    </Tag>
  )
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 mb-4', className)}>
      <div className="min-w-0">
        {title && <h3 className="text-[15px] font-semibold text-ink-900 tracking-tight">{title}</h3>}
        {subtitle && <p className="text-[13px] text-ink-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
