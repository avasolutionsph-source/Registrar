import { cn } from '../../utils/cn.js'

export default function Tabs({ value, onChange, items, className = '' }) {
  return (
    <div className={cn('flex border-b border-ink-100 overflow-x-auto no-scrollbar', className)}>
      {items.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange?.(t.id)}
          className={cn('tab', value === t.id && 'active')}
        >
          {t.label}
          {t.count !== undefined && (
            <span className="ml-2 inline-flex items-center justify-center min-w-[20px] h-[18px] px-1 rounded-full bg-ink-100 text-[10.5px] font-medium text-ink-500">
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
