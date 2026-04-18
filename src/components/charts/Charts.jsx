import { useMemo, useState } from 'react'
import { cn } from '../../utils/cn.js'

// All charts are custom SVG - no external lib, full style control.

export function BarChart({ data, height = 220, barColor = '#0A0A0A', accentIdx = null, labelKey = 'short', valueKey = 'value' }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1)
  const [hover, setHover] = useState(null)
  const barW = 100 / data.length

  return (
    <div className="relative">
      <svg viewBox={`0 0 100 ${height / 3}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
        {/* gridlines */}
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1="0" y1={(height / 3) * (1 - f)} x2="100" y2={(height / 3) * (1 - f)} stroke="#F0F0F0" strokeWidth="0.15" />
        ))}
        {data.map((d, i) => {
          const h = (d[valueKey] / max) * (height / 3 - 4)
          const x = i * barW + barW * 0.2
          const w = barW * 0.6
          const y = (height / 3) - h
          const isAccent = accentIdx === i || hover === i
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect
                x={x} y={y} width={w} height={h}
                fill={isAccent ? '#0A0A0A' : '#D4D4D4'}
                rx="0.6"
                style={{ transition: 'fill 180ms' }}
              />
            </g>
          )
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex text-[10.5px] text-ink-400 translate-y-5 font-mono">
        {data.map((d, i) => (
          <div key={i} style={{ width: `${barW}%` }} className="text-center">
            {d[labelKey]}
          </div>
        ))}
      </div>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 -translate-y-full bg-ink-900 text-white text-[11px] px-2 py-1 rounded-md shadow-card-hover whitespace-nowrap"
          style={{ left: `calc(${(hover + 0.5) * barW}% - 40px)` }}
        >
          <div className="font-medium">{data[hover][labelKey]}</div>
          <div className="font-mono text-ink-300 tabular-nums">{data[hover][valueKey]} students</div>
        </div>
      )}
    </div>
  )
}

export function LineChart({ data, height = 200, stroke = '#0A0A0A', fill = 'rgba(10,10,10,0.06)', labelKey = 'label', valueKey = 'value' }) {
  const { path, area, points, max, min } = useMemo(() => {
    const max = Math.max(...data.map((d) => d[valueKey])) * 1.1
    const min = Math.min(...data.map((d) => d[valueKey])) * 0.85
    const W = 100, H = 100
    const points = data.map((d, i) => ({
      x: (i / (data.length - 1)) * W,
      y: H - ((d[valueKey] - min) / (max - min)) * H,
      v: d[valueKey],
      label: d[labelKey],
    }))
    // Catmull–Rom spline simplified into cubic bezier
    const path = points.reduce((acc, p, i, arr) => {
      if (i === 0) return `M ${p.x} ${p.y}`
      const prev = arr[i - 1]
      const cx = (prev.x + p.x) / 2
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
    }, '')
    const area = `${path} L 100 100 L 0 100 Z`
    return { path, area, points, max, min }
  }, [data, valueKey, labelKey])

  const [hover, setHover] = useState(null)

  return (
    <div className="relative">
      <svg viewBox="0 0 100 100" className="w-full" preserveAspectRatio="none" style={{ height }}>
        <defs>
          <linearGradient id="area-grad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0A0A0A" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0A0A0A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1="0" y1={f * 100} x2="100" y2={f * 100} stroke="#F0F0F0" strokeWidth="0.12" />
        ))}
        <path d={area} fill="url(#area-grad)" />
        <path d={path} fill="none" stroke={stroke} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <circle cx={p.x} cy={p.y} r="1.4" fill="#FFFFFF" stroke={stroke} strokeWidth="0.5" />
            <circle cx={p.x} cy={p.y} r="3" fill="transparent" />
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10.5px] text-ink-400 font-mono mt-2">
        {data.map((d, i) => <span key={i}>{d[labelKey]}</span>)}
      </div>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 -translate-y-full bg-ink-900 text-paper-50 text-[11px] px-2 py-1 rounded-md shadow-card-hover"
          style={{ left: `calc(${points[hover].x}% - 28px)`, top: `${points[hover].y * 1.9}px` }}
        >
          <span className="font-medium">{points[hover].label}</span> · <span className="font-mono text-ochre-300 tabular-nums">{points[hover].v}</span>
        </div>
      )}
    </div>
  )
}

export function DonutChart({ segments, size = 160, label, sublabel }) {
  const total = segments.reduce((a, b) => a + b.value, 0) || 1
  let cumulative = 0
  const radius = 44
  const stroke = 10
  const circumference = 2 * Math.PI * radius

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#F0F0F0" strokeWidth={stroke} />
        {segments.map((s, i) => {
          const frac = s.value / total
          const offset = cumulative * circumference
          const len = frac * circumference
          cumulative += frac
          return (
            <circle
              key={i}
              cx="50" cy="50" r={radius} fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={`${len} ${circumference - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              style={{ transition: 'stroke-dasharray 400ms' }}
            />
          )
        })}
      </svg>
      <div className="space-y-2">
        {label && (
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-400 font-medium">{sublabel}</div>
            <div className="text-2xl font-semibold text-ink-900 tracking-tight">{label}</div>
          </div>
        )}
        <ul className="space-y-1.5">
          {segments.map((s, i) => (
            <li key={i} className="flex items-center gap-2 text-[13px]">
              <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
              <span className="text-ink-600">{s.label}</span>
              <span className="ml-auto text-ink-400 font-mono tabular-nums text-[12px]">
                {s.value} · {Math.round((s.value / total) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Sparkline({ data, color = '#15130E', height = 40, width = 120 }) {
  const max = Math.max(...data), min = Math.min(...data)
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${100 - ((v - min) / (max - min || 1)) * 100}`).join(' ')
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width, height }} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function HorizontalBar({ data, labelKey = 'label', valueKey = 'value', color = '#0A0A0A' }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1)
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => {
        const w = (d[valueKey] / max) * 100
        return (
          <div key={i}>
            <div className="flex items-center justify-between text-[12.5px] mb-1">
              <span className="text-ink-700">{d[labelKey]}</span>
              <span className="font-mono text-ink-500 tabular-nums">{d[valueKey]}</span>
            </div>
            <div className="h-1.5 rounded-full bg-ink-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${w}%`, background: color, opacity: 1 - i * 0.08 }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
