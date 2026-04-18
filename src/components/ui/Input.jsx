import { forwardRef } from 'react'
import { cn } from '../../utils/cn.js'
import Icon from './Icon.jsx'

export const Input = forwardRef(function Input({ label, hint, error, leftIcon, rightSlot, className = '', wrapperClassName = '', id, ...props }, ref) {
  const inputId = id || `inp-${Math.random().toString(36).slice(2)}`
  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && <label htmlFor={inputId} className="label">{label}</label>}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300">
            <Icon name={leftIcon} size={16} />
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn('input', leftIcon && 'pl-9', rightSlot && 'pr-9', error && 'border-brick-300 focus:border-brick-400', className)}
          {...props}
        />
        {rightSlot && <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</span>}
      </div>
      {hint && !error && <p className="mt-1 text-[12px] text-ink-400">{hint}</p>}
      {error && <p className="mt-1 text-[12px] text-brick-500">{error}</p>}
    </div>
  )
})

export const Textarea = forwardRef(function Textarea({ label, rows = 3, className = '', wrapperClassName = '', ...props }, ref) {
  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && <label className="label">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={cn('w-full px-3 py-2 text-sm bg-paper-50 text-ink-800 placeholder-ink-300 border border-ink-100 rounded-md focus:outline-none focus:border-ink-400 focus:ring-2 focus:ring-ink-800/5 transition resize-y', className)}
        {...props}
      />
    </div>
  )
})

// Apply className to the wrapper so callers can constrain width directly.
export const Select = forwardRef(function Select({ label, children, className = '', ...props }, ref) {
  return (
    <div className={cn('relative', !className && 'w-full', className)}>
      {label && <label className="label">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          className="input appearance-none pr-8 cursor-pointer w-full"
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400">
          <Icon name="chevronDown" size={16} />
        </span>
      </div>
    </div>
  )
})

export function Checkbox({ label, checked, onChange, className = '', ...props }) {
  return (
    <label className={cn('inline-flex items-center gap-2 cursor-pointer select-none', className)}>
      <span className="relative inline-flex">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
          {...props}
        />
        <span className="w-4 h-4 rounded border border-ink-200 bg-paper-50 peer-checked:bg-ink-800 peer-checked:border-ink-800 transition" />
        <svg
          viewBox="0 0 16 16"
          className="absolute inset-0 w-4 h-4 text-paper-50 opacity-0 peer-checked:opacity-100 transition"
          fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="m3.5 8 3 3 6-7" />
        </svg>
      </span>
      {label && <span className="text-[13px] text-ink-700">{label}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <span className="relative inline-block w-9 h-5">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full bg-ink-100 peer-checked:bg-ink-800 transition-colors" />
        <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-paper-50 shadow-sm transition-transform peer-checked:translate-x-4" />
      </span>
      {label && <span className="text-[13px] text-ink-700">{label}</span>}
    </label>
  )
}
