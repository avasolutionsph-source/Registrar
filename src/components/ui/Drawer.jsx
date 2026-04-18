import { useEffect } from 'react'
import { cn } from '../../utils/cn.js'
import Icon from './Icon.jsx'

export default function Drawer({ open, onClose, title, subtitle, side = 'right', width = 'max-w-xl', children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 animate-fadeIn">
      <div className="fixed inset-0 bg-ink-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <aside
        className={cn(
          'fixed top-0 bottom-0 w-full bg-paper-50 border-l border-ink-100 shadow-card-hover flex flex-col animate-slideInRight',
          side === 'right' ? 'right-0' : 'left-0',
          width,
        )}
      >
        <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-ink-100">
          <div className="min-w-0">
            {title && <h2 className="text-[17px] font-semibold font-display text-ink-900 truncate">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-ink-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn-ghost rounded-md p-1.5 -m-1.5">
            <Icon name="x" size={18} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="px-6 py-4 border-t border-ink-100 bg-paper-100/50 flex items-center justify-end gap-2">{footer}</footer>}
      </aside>
    </div>
  )
}
