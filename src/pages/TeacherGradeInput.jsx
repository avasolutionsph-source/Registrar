import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { useApp } from '../contexts/AppContext.jsx'
import {
  teacherAssignments, sections, students, teachers, setGrade,
} from '../data/mock.js'
import {
  GRADE_LEVELS, QUARTERS, GRADE_COMPONENTS, GRADE_WEIGHT_PRESETS,
} from '../data/constants.js'
import {
  loadBook, saveBook, addItem, removeItem, updateItem, setScore, setWeights,
  computeQuarterGrade, componentTotals,
} from '../data/assessments.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import { cn } from '../utils/cn.js'

const fmt = (v, dp = 0) => v == null || isNaN(v) ? '—' : (dp === 0 ? Math.round(v) : Number(v).toFixed(dp))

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
  const subjectsForSection = useMemo(
    () => myAssignments.filter((a) => a.sectionId === sectionId).map((a) => a.subject),
    [myAssignments, sectionId],
  )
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

  const [book, setBook] = useState(() => loadBook(sectionId, subject, quarter))
  const [activeComponent, setActiveComponent] = useState('ww')
  const [showWeightsEditor, setShowWeightsEditor] = useState(false)
  const [savedAt, setSavedAt] = useState(null)

  // Reload book when context changes.
  useEffect(() => {
    setBook(loadBook(sectionId, subject, quarter))
    setActiveComponent('ww')
  }, [sectionId, subject, quarter])

  // Persist on every change.
  useEffect(() => {
    if (!sectionId || !subject || !quarter) return
    saveBook(sectionId, subject, quarter, book)
  }, [book, sectionId, subject, quarter])

  const updateParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v); else next.delete(k)
    if (k === 'section') next.delete('subject')
    setParams(next, { replace: true })
  }

  const weightsTotal = (book.weights.ww || 0) + (book.weights.pt || 0) + (book.weights.qa || 0)
  const weightsValid = weightsTotal === 100

  const itemsForComp = book.items.filter((it) => it.component === activeComponent)

  const handleAddItem = () => {
    const compMeta = GRADE_COMPONENTS.find((c) => c.id === activeComponent)
    const seq = itemsForComp.length + 1
    setBook((b) => addItem(b, activeComponent, `${compMeta.singular} ${seq}`, 20))
  }

  const handleRemoveItem = (itemId) => {
    if (!confirm('Remove this assessment column? Scores entered will be deleted.')) return
    setBook((b) => removeItem(b, itemId))
  }

  const handleRenameItem = (itemId, name) => setBook((b) => updateItem(b, itemId, { name }))
  const handleResizeItem = (itemId, maxScore) => setBook((b) => updateItem(b, itemId, { maxScore: Number(maxScore) || 0 }))
  const handleScore = (studentId, itemId, value) => {
    if (value === '') { setBook((b) => setScore(b, studentId, itemId, '')); return }
    const n = Number(value)
    if (isNaN(n)) return
    setBook((b) => setScore(b, studentId, itemId, n))
  }

  const handleSubmitQuarter = () => {
    if (!weightsValid) {
      addToast({ title: 'Weights must total 100%', description: `Current total: ${weightsTotal}%. Adjust the weights before submitting.` })
      return
    }
    let count = 0
    for (const s of roster) {
      const result = computeQuarterGrade(book, s.id)
      if (result.transmuted != null) {
        setGrade(s.id, subject, quarter, result.transmuted, teacher.id)
        count++
      }
    }
    setSavedAt(new Date())
    addToast({
      title: 'Quarter grades submitted',
      description: `${count} transmuted grades pushed to SF10 for ${subject} · ${QUARTERS.find((q) => q.id.toLowerCase() === quarter)?.label}.`,
    })
  }

  const compMeta = GRADE_COMPONENTS.find((c) => c.id === activeComponent)
  const compWeight = book.weights[activeComponent] || 0

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Teacher Portal', to: '/teacher' }, { label: 'Grade Input' }]}
        title="Class Record / Grade Input"
        subtitle="Encode raw scores per assessment item. The system computes weighted percentage, initial grade, and DepEd-transmuted quarter grade — pushed to each student's SF10 on submit."
        actions={
          <div className="flex items-center gap-2">
            {savedAt && <span className="text-[11.5px] text-ink-500">Last submit {savedAt.toLocaleTimeString('en-PH')}</span>}
            <button onClick={handleSubmitQuarter} disabled={!weightsValid} className={cn('btn-primary', !weightsValid && 'opacity-50 cursor-not-allowed')}>
              <Icon name="check" size={14} /> Submit quarter grades
            </button>
          </div>
        }
      />

      {/* Context bar */}
      <div className="card p-3 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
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
      </div>

      {/* Weights panel */}
      <div className="card p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-ink-400 font-semibold">Grading Components</p>
            <p className="text-[12.5px] text-ink-700 mt-0.5">
              <span className="font-mono font-semibold">{book.weights.ww}%</span> Quizzes ·{' '}
              <span className="font-mono font-semibold">{book.weights.pt}%</span> Activities ·{' '}
              <span className="font-mono font-semibold">{book.weights.qa}%</span> Exam
              <span className={cn('ml-2 chip', weightsValid ? 'border-sage-200 bg-sage-50 text-sage-700' : 'border-brick-200 bg-brick-50 text-brick-600')}>
                Total {weightsTotal}%
              </span>
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Select className="w-[230px]" onChange={(e) => {
              const preset = GRADE_WEIGHT_PRESETS[e.target.value]
              if (preset) setBook((b) => setWeights(b, preset))
              e.target.value = ''
            }}>
              <option value="">Apply DepEd preset…</option>
              {Object.keys(GRADE_WEIGHT_PRESETS).map((k) => (
                <option key={k} value={k}>
                  {k} ({GRADE_WEIGHT_PRESETS[k].ww}/{GRADE_WEIGHT_PRESETS[k].pt}/{GRADE_WEIGHT_PRESETS[k].qa})
                </option>
              ))}
            </Select>
            <button className="btn-secondary" onClick={() => setShowWeightsEditor((v) => !v)}>
              <Icon name="edit" size={14} /> {showWeightsEditor ? 'Done' : 'Edit weights'}
            </button>
          </div>
        </div>
        {showWeightsEditor && (
          <div className="mt-4 pt-3 border-t border-ink-100 grid grid-cols-3 gap-3 max-w-md">
            {GRADE_COMPONENTS.map((c) => (
              <div key={c.id}>
                <p className="label">{c.label} ({c.short}) %</p>
                <input
                  type="number" min="0" max="100"
                  value={book.weights[c.id]}
                  onChange={(e) => setBook((b) => setWeights(b, { ...b.weights, [c.id]: Number(e.target.value) || 0 }))}
                  className="input"
                />
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-[11.5px] text-ink-400">
          Defaults follow DepEd Order 8, s. 2015. Final policy and weights to be confirmed with the registrar onsite.
        </p>
      </div>

      {!subject && (
        <Card className="text-center py-12">
          <p className="text-ink-500">Choose a subject above to start your class record.</p>
        </Card>
      )}

      {subject && (
        <>
          {/* Component tabs */}
          <div className="card p-1.5 inline-flex gap-1 mb-4">
            {GRADE_COMPONENTS.map((c) => {
              const count = book.items.filter((it) => it.component === c.id).length
              const active = activeComponent === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveComponent(c.id)}
                  className={cn(
                    'px-3.5 h-9 rounded-md text-[12.5px] font-medium transition-colors',
                    active ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900 hover:bg-ink-50',
                  )}
                >
                  {c.label} <span className={cn('ml-1.5 font-mono text-[11px]', active ? 'opacity-80' : 'text-ink-400')}>
                    ({book.weights[c.id]}%)
                  </span>
                  {count > 0 && (
                    <span className={cn('ml-1.5 px-1.5 py-0.5 rounded font-mono text-[10px]',
                      active ? 'bg-white/20' : 'bg-ink-100 text-ink-600')}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <Card>
            <CardHeader
              title={`${gl?.label} · ${section?.name} — ${subject}`}
              subtitle={`${compMeta.label} (${compMeta.deped}) · ${compWeight}% of the ${QUARTERS.find((q) => q.id.toLowerCase() === quarter)?.label} grade`}
              action={
                <button className="btn-primary" onClick={handleAddItem}>
                  <Icon name="plus" size={14} /> Add {compMeta.singular}
                </button>
              }
            />
            <div className="overflow-x-auto -mx-5">
              <table className="w-full">
                <thead>
                  <tr className="border-y border-ink-100">
                    <th className="table-head w-[5%]">No.</th>
                    <th className="table-head w-[20%]">Student</th>
                    {itemsForComp.map((it) => (
                      <th key={it.id} className="table-head text-center min-w-[110px]">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={it.name}
                            onChange={(e) => handleRenameItem(it.id, e.target.value)}
                            className="w-[100px] text-center text-[11px] font-medium px-1 py-0.5 rounded border border-transparent hover:border-ink-200 focus:border-ink-400 focus:outline-none focus:ring-1 focus:ring-ink-900/10 bg-transparent text-ink-800"
                          />
                          <div className="flex items-center justify-center gap-1 text-[10px] text-ink-400">
                            <span>/</span>
                            <input
                              type="number"
                              min="0"
                              value={it.maxScore}
                              onChange={(e) => handleResizeItem(it.id, e.target.value)}
                              className="w-12 text-center font-mono text-[10px] px-0.5 rounded border border-ink-100 hover:border-ink-200 focus:border-ink-400 focus:outline-none bg-white"
                            />
                            <button onClick={() => handleRemoveItem(it.id)} className="text-ink-300 hover:text-brick-500" title="Remove column">
                              <Icon name="trash" size={11} />
                            </button>
                          </div>
                        </div>
                      </th>
                    ))}
                    <th className="table-head text-center w-[8%]">Total</th>
                    <th className="table-head text-center w-[10%]">PS %</th>
                    <th className="table-head text-center w-[10%]">WS</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsForComp.length === 0 && (
                    <tr>
                      <td colSpan={6} className="table-cell text-center py-8 text-ink-400">
                        No {compMeta.label.toLowerCase()} yet. Click <strong>Add {compMeta.singular}</strong> to create the first column.
                      </td>
                    </tr>
                  )}
                  {itemsForComp.length > 0 && roster.map((s, i) => {
                    const t = componentTotals(book, activeComponent, s.id)
                    const ws = t.ps != null ? t.ps * (compWeight / 100) : null
                    return (
                      <tr key={s.id} className="border-b border-ink-100 last:border-b-0">
                        <td className="table-cell text-[11px] font-mono text-ink-400">{String(i + 1).padStart(2, '0')}</td>
                        <td className="table-cell">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={s.fullName} size="sm" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-ink-800 truncate">{s.fullName}</p>
                              <p className="text-[11px] text-ink-400 font-mono">LRN {s.lrn.slice(-5)}</p>
                            </div>
                          </div>
                        </td>
                        {itemsForComp.map((it) => {
                          const v = book.scores?.[s.id]?.[it.id]
                          return (
                            <td key={it.id} className="table-cell text-center">
                              <input
                                type="number"
                                min="0"
                                max={it.maxScore}
                                value={v ?? ''}
                                onChange={(e) => handleScore(s.id, it.id, e.target.value)}
                                placeholder="—"
                                className="w-16 h-9 px-2 text-center font-mono tabular-nums text-[13px] rounded-md border border-ink-200 focus:outline-none focus:ring-2 focus:ring-ink-900/10 bg-white"
                              />
                            </td>
                          )
                        })}
                        <td className="table-cell text-center font-mono tabular-nums text-[12px] text-ink-700">
                          {fmt(t.raw)}<span className="text-ink-400">/{fmt(t.max)}</span>
                        </td>
                        <td className="table-cell text-center font-mono tabular-nums">
                          {t.ps != null ? `${fmt(t.ps, 1)}%` : '—'}
                        </td>
                        <td className="table-cell text-center font-mono tabular-nums font-semibold text-ink-900">
                          {ws != null ? fmt(ws, 2) : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Quarter Grade Summary */}
          <Card className="mt-6">
            <CardHeader
              title="Live Quarter Grade Summary"
              subtitle="Weighted formula: WS = PS × component weight. Initial = sum of WS. Transmuted follows DepEd transmutation table."
              action={<Badge tone="info" dot>Auto-syncs to SF10 on submit</Badge>}
            />
            <div className="overflow-x-auto -mx-5">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-y border-ink-100">
                    <th className="table-head w-[5%]">No.</th>
                    <th className="table-head">Student</th>
                    <th className="table-head text-center">Quizzes WS</th>
                    <th className="table-head text-center">Activities WS</th>
                    <th className="table-head text-center">Exam WS</th>
                    <th className="table-head text-center">Initial Grade</th>
                    <th className="table-head text-center">Transmuted (Quarter Grade)</th>
                    <th className="table-head text-center">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.map((s, i) => {
                    const r = computeQuarterGrade(book, s.id)
                    const wWW = r.ww.ps != null ? r.ww.ps * ((book.weights.ww || 0) / 100) : null
                    const wPT = r.pt.ps != null ? r.pt.ps * ((book.weights.pt || 0) / 100) : null
                    const wQA = r.qa.ps != null ? r.qa.ps * ((book.weights.qa || 0) / 100) : null
                    return (
                      <tr key={s.id} className="border-b border-ink-100 last:border-b-0">
                        <td className="table-cell text-[11px] font-mono text-ink-400">{String(i + 1).padStart(2, '0')}</td>
                        <td className="table-cell text-[13px] font-medium text-ink-800">{s.fullName}</td>
                        <td className="table-cell text-center font-mono">{wWW != null ? fmt(wWW, 2) : '—'}</td>
                        <td className="table-cell text-center font-mono">{wPT != null ? fmt(wPT, 2) : '—'}</td>
                        <td className="table-cell text-center font-mono">{wQA != null ? fmt(wQA, 2) : '—'}</td>
                        <td className="table-cell text-center font-mono">{r.initial != null ? fmt(r.initial, 2) : '—'}</td>
                        <td className="table-cell text-center font-mono font-semibold text-ink-900 text-[14px]">
                          {r.transmuted ?? '—'}
                        </td>
                        <td className="table-cell text-center">
                          {r.transmuted == null
                            ? <span className="text-ink-300">—</span>
                            : r.transmuted >= 75
                              ? <Badge tone="success">Passed</Badge>
                              : <Badge tone="danger">Failed</Badge>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-[12px] text-ink-500">
              <p>
                Tip: Add columns per assessment via the <strong>Add</strong> button. Drafts auto-save locally; click
                <strong className="text-ink-800"> Submit quarter grades</strong> to push the transmuted grade to each student's SF10.
              </p>
              <Link to="/teacher" className="btn-ghost"><Icon name="chevronLeft" size={14} /> Back</Link>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
