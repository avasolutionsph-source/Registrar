import { useEffect } from 'react'
import { cn } from '../../utils/cn.js'
import Icon from './Icon.jsx'

export default function Modal({ open, onClose, title, description, children, size = 'md', footer }) {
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

  const sizeCls = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size]

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 overflow-y-auto animate-fadeIn">
      <div
        className="fixed inset-0 bg-ink-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className={cn('relative w-full bg-paper-50 border border-ink-100 rounded-xl shadow-card-hover animate-slideUp', sizeCls)}>
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-ink-100">
          <div className="min-w-0">
            {title && <h2 className="text-lg font-semibold font-display text-ink-900">{title}</h2>}
            {description && <p className="mt-1 text-[13px] text-ink-500">{description}</p>}
          </div>
          <button onClick={onClose} className="btn-ghost rounded-md p-1.5 -m-1.5">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-ink-100 bg-paper-100/50 rounded-b-xl flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title = 'Are you sure?', description, tone = 'danger', confirmLabel = 'Confirm' }) {
  const toneCls = tone === 'danger' ? 'btn-danger' : 'btn-primary'
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className={toneCls} onClick={() => { onConfirm?.(); onClose?.() }}>{confirmLabel}</button>
        </>
      }
    >
      <div className="text-[13px] text-ink-500">This action can be reviewed later in the activity log.</div>
    </Modal>
  )
}
