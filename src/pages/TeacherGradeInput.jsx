import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useApp } from '../contexts/AppContext.jsx'
import {
  teacherAssignments, sections, students,
  grades as allGrades, teachers, findGrade, setGrade,
} from '../data/mock.js'
import { GRADE_LEVELS, QUARTERS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import { cn } from '../utils/cn.js'

export default function TeacherGradeInput() {
  const { user } = useAuth()
  const { addToast } = useApp()
  const teacher = teachers.find((t) => t.id === user?.teacherId) || teachers[0]
  const [params, setParams] = useSearchParams()

  const myAssignments = useMemo(
    () => teacherAssignments.filter((a) => a.teacherId === teacher.id),
    [teacher.id],
  )
  const mySections = useMemo(() => {
    const ids = [...new Set(myAssignments.map((a) => a.sectionId))]
    return ids.map((id) => sections.find((s) => s.id === id)).filter(Boolean)
  }, [myAssignments])

  const sectionId = params.get('section') || mySections[0]?.id
  const subjectsForSection = useMemo(() => {
    return myAssignments.filter((a) => a.sectionId === sectionId).map((a) => a.subject)
  }, [myAssignments, sectionId])

  const subject = params.get('subject') || subjectsForSection[0]
  const quarter = params.get('q') || 'q1'

  const section = sections.find((s) => s.id === sectionId)
  const gl = GRADE_LEVELS.find((g) => g.id === section?.gradeLevelId)
  const roster = useMemo(
    () => students
      .filter((s) => s.sectionId === sectionId && s.status === 'ACTIVE')
      .sort((a, b) => a.lastName.localeCompare(b.lastName)),
    [sectionId],
  )

  // Local draft state for grades — keyed by studentId.
  const [drafts, setDrafts] = useState({})
  const [savedAt, setSavedAt] = useState(null)
  const [dirty, setDirty] = useState(false)

  // Reseed drafts when context changes.
  useEffect(() => {
    if (!subject) return
    const initial = {}
    for (const s of roster) {
      const g = findGrade(s.id, subject)
      initial[s.id] = g?.[quarter] ?? ''
    }
    setDrafts(initial)
    setDirty(false)
  }, [sectionId, subject, quarter, roster])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'section') next.delete('subject')
    setParams(next, { replace: true })
  }

  const handleChange = (studentId, value) => {
    if (value === '') {
      setDrafts((d) => ({ ...d, [studentId]: '' }))
      setDirty(true)
      return
    }
    const n = Number(value)
    if (Number.isNaN(n)) return
    if (n < 0 || n > 100) return
    setDrafts((d) => ({ ...d, [studentId]: n }))
    setDirty(true)
  }

  const handleSave = () => {
    let saved = 0
    for (const [studentId, val] of Object.entries(drafts)) {
      const numeric = val === '' ? null : Number(val)
      setGrade(studentId, subject, quarter, numeric, teacher.id)
      saved++
    }
    setSavedAt(new Date())
    setDirty(false)
    addToast({
      title: 'Grades submitted',
      description: `${saved} entries saved for ${subject} · ${QUARTERS.find((q) => q.id.toLowerCase() === quarter)?.label}. They now appear on each student's SF10.`,
    })
  }

  const stats = useMemo(() => {
    const values = Object.values(drafts).filter((v) => v !== '' && v != null).map(Number)
    if (!values.length) return { count: 0, avg: '—', max: '—', min: '—', failing: 0 }
    return {
      count: values.length,
      avg: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1),
      max: Math.max(...values),
      min: Math.min(...values),
      failing: values.filter((v) => v < 75).length,
    }
  }, [drafts])

  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Teacher Portal', to: '/teacher' }, { label: 'Grade Input' }]}
        title="Grade Input"
        subtitle="Pick your section, subject, and quarter. Saved grades flow into each student's SF10 in real time."
        actions={
          <div className="flex items-center gap-2">
            {savedAt && (
              <span className="text-[11.5px] text-ink-500">
                Last saved {savedAt.toLocaleTimeString('en-PH')}
              </span>
            )}
            <button
              onClick={handleSave}
              disabled={!dirty}
              className={cn('btn-primary', !dirty && 'opacity-50 cursor-not-allowed')}
            >
              <Icon name="check" size={14} /> Submit grades
            </button>
          </div>
        }
      />

      <div className="card p-3 mb-5 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <p className="label">Section</p>
          <Select value={sectionId} onChange={(e) => updateParam('section', e.target.value)}>
            {mySections.map((s) => {
              const g = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
              return <option key={s.id} value={s.id}>{g?.label} · {s.name}</option>
            })}
          </Select>
        </div>
        <div>
          <p className="label">Subject</p>
          <Select value={subject || ''} onChange={(e) => updateParam('subject', e.target.value)}>
            {subjectsForSection.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
          </Select>
        </div>
        <div>
          <p className="label">Quarter</p>
          <Select value={quarter} onChange={(e) => updateParam('q', e.target.value)}>
            {QUARTERS.map((q) => <option key={q.id} value={q.id.toLowerCase()}>{q.label}</option>)}
          </Select>
        </div>
        <div className="grid grid-cols-4 gap-2 items-end">
          <div className="text-center"><p className="text-[10px] uppercase text-ink-400 font-semibold tracking-wider">Avg</p><p className="font-display text-xl tabular-nums">{stats.avg}</p></div>
          <div className="text-center"><p className="text-[10px] uppercase text-ink-400 font-semibold tracking-wider">High</p><p className="font-display text-xl tabular-nums">{stats.max}</p></div>
          <div className="text-center"><p className="text-[10px] uppercase text-ink-400 font-semibold tracking-wider">Low</p><p className="font-display text-xl tabular-nums">{stats.min}</p></div>
          <div className="text-center"><p className="text-[10px] uppercase text-ink-400 font-semibold tracking-wider text-brick-500">Failing</p><p className="font-display text-xl tabular-nums text-brick-500">{stats.failing}</p></div>
        </div>
      </div>

      {!subject && (
        <Card className="text-center py-12">
          <p className="text-ink-500">Choose a subject above to start inputting grades.</p>
        </Card>
      )}

      {subject && (
        <Card>
          <CardHeader
            title={`${gl?.label} · ${section?.name} — ${subject}`}
            subtitle={`Inputting ${QUARTERS.find((q) => q.id.toLowerCase() === quarter)?.label} grades · ${roster.length} students`}
            action={<Badge tone="info" dot>Auto-syncs to SF10</Badge>}
          />
          <div className="overflow-x-auto -mx-5">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-y border-ink-100">
                  <th className="table-head w-[6%]">No.</th>
                  <th className="table-head">Student</th>
                  <th className="table-head w-[14%]">LRN</th>
                  <th className="table-head text-center w-[10%]">Q1</th>
                  <th className="table-head text-center w-[10%]">Q2</th>
                  <th className="table-head text-center w-[10%]">Q3</th>
                  <th className="table-head text-center w-[10%]">Q4</th>
                  <th className="table-head text-center w-[10%]">Final</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((s, i) => {
                  const g = findGrade(s.id, subject) || {}
                  const editing = quarter
                  const otherQs = ['q1', 'q2', 'q3', 'q4'].filter((q) => q !== editing)
                  return (
                    <tr key={s.id} className="border-b border-ink-100 last:border-b-0">
                      <td className="table-cell text-[11px] font-mono text-ink-400">{String(i + 1).padStart(2, '0')}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={s.fullName} size="sm" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
                          <div>
                            <p className="text-[13px] font-medium text-ink-800">{s.fullName}</p>
                            <p className="text-[11px] text-ink-400">{s.gender === 'M' ? 'Male' : 'Female'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell font-mono text-[12px] text-ink-600">{s.lrn}</td>
                      {['q1', 'q2', 'q3', 'q4'].map((q) => (
                        <td key={q} className="table-cell text-center">
                          {q === editing ? (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={drafts[s.id] ?? ''}
                              onChange={(e) => handleChange(s.id, e.target.value)}
                              className={cn(
                                'w-16 h-9 px-2 text-center font-mono tabular-nums text-[13px] rounded-md border focus:outline-none focus:ring-2 focus:ring-ink-900/10 transition',
                                drafts[s.id] !== '' && drafts[s.id] != null && Number(drafts[s.id]) < 75
                                  ? 'border-brick-300 bg-brick-50 text-brick-600'
                                  : 'border-ink-200 bg-white',
                              )}
                              placeholder="—"
                            />
                          ) : (
                            <span className="font-mono text-[13px] tabular-nums text-ink-500">{g[q] ?? '—'}</span>
                          )}
                        </td>
                      ))}
                      <td className="table-cell text-center font-mono tabular-nums font-semibold text-ink-900">
                        {(() => {
                          const live = ['q1', 'q2', 'q3', 'q4'].map((q) => q === editing
                            ? (drafts[s.id] === '' || drafts[s.id] == null ? null : Number(drafts[s.id]))
                            : (g[q] ?? null))
                          const valid = live.filter((x) => x != null)
                          if (!valid.length) return '—'
                          return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
                        })()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-[12px] text-ink-500">
            <p>Tip: Press Tab to move between cells. Values must be 0–100. Below 75 highlights as failing.</p>
            <Link to={`/teacher`} className="btn-ghost"><Icon name="chevronLeft" size={14} /> Back to my classes</Link>
          </div>
        </Card>
      )}
    </div>
  )
}
