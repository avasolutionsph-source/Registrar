import { useMemo, useState } from 'react'
import { attendance, students, sections } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import { cn } from '../utils/cn.js'
import { HorizontalBar } from '../components/charts/Charts.jsx'

const STATUS_CONFIG = {
  PRESENT: { label: 'Present', tone: 'success', icon: 'check' },
  ABSENT: { label: 'Absent', tone: 'danger', icon: 'x' },
  LATE: { label: 'Late', tone: 'warn', icon: 'clock' },
  EXCUSED: { label: 'Excused', tone: 'info', icon: 'info' },
}

export default function Attendance() {
  const latestDate = useMemo(() => [...new Set(attendance.map((a) => a.date))].sort().reverse()[0], [])
  const [date, setDate] = useState(latestDate)
  const [gradeLevel, setGradeLevel] = useState('')
  const [sectionId, setSectionId] = useState('')

  const availableSections = useMemo(() => sections.filter((s) => !gradeLevel || s.gradeLevelId === gradeLevel), [gradeLevel])

  const dayRecords = useMemo(() => {
    return attendance.filter((a) => {
      if (a.date !== date) return false
      if (gradeLevel && a.gradeLevelId !== gradeLevel) return false
      if (sectionId && a.sectionId !== sectionId) return false
      return true
    })
  }, [date, gradeLevel, sectionId])

  const summary = useMemo(() => {
    const s = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 }
    dayRecords.forEach((r) => { s[r.status]++ })
    return s
  }, [dayRecords])

  const total = dayRecords.length || 1

  const perSection = useMemo(() => {
    return sections.slice(0, 8).map((s) => {
      const recs = attendance.filter((a) => a.date === date && a.sectionId === s.id)
      const present = recs.filter((r) => r.status === 'PRESENT').length
      return { label: s.name, value: Math.round((present / Math.max(1, recs.length)) * 100) }
    }).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [date])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Attendance' }]}
        title="Attendance"
        subtitle="Daily attendance tracking with automated parent notifications."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-primary"><Icon name="plus" size={14} /> Mark Attendance</button>
          </div>
        }
      />

      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input w-[180px]"
        />
        <Select value={gradeLevel} onChange={(e) => { setGradeLevel(e.target.value); setSectionId('') }} className="w-[180px]">
          <option value="">All grade levels</option>
          {GRADE_LEVELS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </Select>
        <Select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="w-[200px]">
          <option value="">All sections</option>
          {availableSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <Card key={key} className="!p-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{cfg.label}</p>
              <div className={cn(
                'w-7 h-7 rounded-md grid place-items-center',
                cfg.tone === 'success' && 'bg-sage-50 text-sage-500',
                cfg.tone === 'danger' && 'bg-brick-50 text-brick-500',
                cfg.tone === 'warn' && 'bg-ochre-50 text-ochre-600',
                cfg.tone === 'info' && 'bg-sky-50 text-sky-600',
              )}>
                <Icon name={cfg.icon} size={13} />
              </div>
            </div>
            <p className="font-display text-3xl text-ink-900 mt-2 tabular-nums">{summary[key]}</p>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-500">
              <div className="h-1 flex-1 bg-paper-200 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full',
                    cfg.tone === 'success' && 'bg-sage-400',
                    cfg.tone === 'danger' && 'bg-brick-400',
                    cfg.tone === 'warn' && 'bg-ochre-400',
                    cfg.tone === 'info' && 'bg-sky-500',
                  )}
                  style={{ width: `${(summary[key] / total) * 100}%` }}
                />
              </div>
              <span className="font-mono tabular-nums">{Math.round((summary[key] / total) * 100)}%</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-0 lg:col-span-2 overflow-hidden">
          <div className="px-5 pt-5 pb-3 border-b border-ink-100 flex items-center justify-between">
            <div>
              <h3 className="font-display text-[16px] font-semibold text-ink-800">Daily Attendance</h3>
              <p className="text-[12.5px] text-ink-500">{new Date(date + 'T00:00').toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · {dayRecords.length} records</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-ink-400">
              <Icon name="bell" size={11} /> Parents auto-notified for Absent/Late
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="bg-paper-200/60">
                  <th className="table-head">Student</th>
                  <th className="table-head">Section</th>
                  <th className="table-head">Time In</th>
                  <th className="table-head">Status</th>
                  <th className="table-head text-center">Parent</th>
                </tr>
              </thead>
              <tbody>
                {dayRecords.slice(0, 15).map((r) => {
                  const s = students.find((st) => st.id === r.studentId)
                  const sec = sections.find((x) => x.id === r.sectionId)
                  const cfg = STATUS_CONFIG[r.status]
                  return (
                    <tr key={r.id} className="border-b border-ink-100 last:border-b-0 hover:bg-paper-200/60">
                      <td className="table-cell">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={s?.fullName} size="xs" tone={s?.gender === 'M' ? 'ink' : 'ochre'} />
                          <div>
                            <p className="text-[13px] font-medium text-ink-800">{s?.fullName}</p>
                            <p className="text-[11px] text-ink-400 font-mono">{s?.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell text-[12.5px] text-ink-500">{sec?.name}</td>
                      <td className="table-cell font-mono text-[12.5px] text-ink-700">{r.timeIn || '—'}</td>
                      <td className="table-cell"><Badge tone={cfg.tone} dot>{cfg.label}</Badge></td>
                      <td className="table-cell text-center">
                        {r.notifiedParent ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-sage-500"><Icon name="check" size={12} /> Notified</span>
                        ) : r.status === 'ABSENT' || r.status === 'LATE' ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-ink-400"><Icon name="clock" size={11} /> Queued</span>
                        ) : (
                          <span className="text-[11px] text-ink-300">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink-800">Top sections today</h3>
              <p className="text-[12px] text-ink-500">By present-rate %</p>
            </div>
            <Icon name="sparkle" size={14} className="text-ochre-400" />
          </div>
          <HorizontalBar data={perSection} />
          <div className="mt-6 pt-4 border-t border-ink-100">
            <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold mb-3">Parent notifications</p>
            <div className="space-y-2 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-ink-600">Sent today</span>
                <span className="font-mono tabular-nums text-ink-900 font-semibold">{dayRecords.filter((r) => r.notifiedParent).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-600">In queue</span>
                <span className="font-mono tabular-nums text-ink-900">{dayRecords.filter((r) => !r.notifiedParent && ['ABSENT', 'LATE'].includes(r.status)).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-600">Method</span>
                <span className="text-ink-700 text-[12px]">SMS + Email</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
