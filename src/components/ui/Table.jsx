import { cn } from '../../utils/cn.js'
import Icon from './Icon.jsx'

export function DataTable({ columns, rows, onRowClick, getRowKey, loading, empty, dense = false, className = '' }) {
  if (loading) {
    return (
      <div className="card p-0 overflow-hidden">
        <div className="shimmer h-12 border-b border-ink-100" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shimmer h-14 border-b border-ink-100 last:border-b-0" style={{ animationDelay: `${i * 50}ms` }} />
        ))}
      </div>
    )
  }

  if (!rows?.length) {
    return empty || (
      <div className="card p-10 text-center">
        <p className="text-ink-400">No records found.</p>
      </div>
    )
  }

  return (
    <div className={cn('card p-0 overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-ink-100">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={cn('table-head whitespace-nowrap', c.width && `w-${c.width}`, c.align === 'right' && 'text-right', c.align === 'center' && 'text-center')}
                  style={c.style}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.title}
                    {c.sortable && <Icon name="sort" size={12} className="text-ink-300" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={getRowKey ? getRowKey(r) : r.id || idx}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={cn(
                  'border-b border-ink-100 last:border-b-0 group transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-paper-200/60',
                  dense && '[&>td]:py-2',
                )}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn('table-cell', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center')}>
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Pagination({ page, pageSize, total, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)
  return (
    <div className="flex items-center justify-between flex-wrap gap-3 pt-3">
      <p className="text-[12.5px] text-ink-400">
        Showing <span className="text-ink-700 font-medium">{start}</span>–<span className="text-ink-700 font-medium">{end}</span> of <span className="text-ink-700 font-medium">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button className="btn-secondary h-8 px-2" onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1}>
          <Icon name="chevronLeft" size={14} />
        </button>
        {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => {
          const num = i + 1
          const active = num === page
          return (
            <button
              key={num}
              onClick={() => onChange(num)}
              className={cn(
                'h-8 min-w-[32px] px-2 text-[13px] rounded-md border',
                active ? 'bg-ink-800 text-paper-50 border-ink-800' : 'bg-paper-50 text-ink-600 border-ink-100 hover:border-ink-200',
              )}
            >
              {num}
            </button>
          )
        })}
        {totalPages > 5 && <span className="px-1 text-ink-300">…</span>}
        <button className="btn-secondary h-8 px-2" onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>
          <Icon name="chevronRight" size={14} />
        </button>
      </div>
    </div>
  )
}
