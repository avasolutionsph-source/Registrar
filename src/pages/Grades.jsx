import { useMemo, useState } from 'react'
import { grades, students, sections } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import Icon from '../components/ui/Icon.jsx'
import Modal from '../components/ui/Modal.jsx'
import { cn } from '../utils/cn.js'

export default function Grades() {
  const [gradeLevel, setGradeLevel] = useState('G9')
  const [sectionId, setSectionId] = useState('')
  const [quarter, setQuarter] = useState('all')
  const [previewStudent, setPreviewStudent] = useState(null)

  const availableSections = useMemo(
    () => sections.filter((s) => s.gradeLevelId === gradeLevel),
    [gradeLevel],
  )

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (gradeLevel && s.gradeLevelId !== gradeLevel) return false
      if (sectionId && s.sectionId !== sectionId) return false
      return s.status === 'ACTIVE'
    })
  }, [gradeLevel, sectionId])

  const previewData = useMemo(() => {
    if (!previewStudent) return null
    return grades.filter((g) => g.studentId === previewStudent.id)
  }, [previewStudent])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Grades' }]}
        title="Grades Management"
        subtitle="View, encode, and review quarterly academic records. Ready for Form 138 issuance."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="upload" size={14} /> Import Grades</button>
            <button className="btn-primary"><Icon name="check" size={14} /> Lock & Submit</button>
          </div>
        }
      />

      {/* Filters */}
      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-4">
        <Select defaultValue="SY-2025-2026" className="w-[170px]" onChange={() => {}}>
          <option value="SY-2025-2026">SY 2025–2026</option>
          <option value="SY-2024-2025">SY 2024–2025</option>
        </Select>
        <Select value={gradeLevel} onChange={(e) => { setGradeLevel(e.target.value); setSectionId('') }} className="w-[180px]">
          {GRADE_LEVELS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </Select>
        <Select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="w-[200px]">
          <option value="">All sections</option>
          {availableSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <div className="flex items-center gap-1 border border-ink-100 rounded-md p-0.5 h-9 ml-auto">
          {['all', 'q1', 'q2', 'q3', 'q4'].map((q) => (
            <button
              key={q}
              onClick={() => setQuarter(q)}
              className={cn('h-7 px-3 rounded text-[12px] transition-colors font-medium', quarter === q ? 'bg-ink-800 text-paper-50' : 'text-ink-500 hover:text-ink-800')}
            >
              {q === 'all' ? 'All' : q.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Class Average', value: '87.4', sub: '+1.2 from Q3', icon: 'grades' },
          { label: 'Passing Students', value: `${filteredStudents.length - 2}`, sub: `of ${filteredStudents.length}`, icon: 'circleCheck' },
          { label: 'Incomplete', value: '2', sub: 'Pending Q4 grades', icon: 'alert' },
          { label: 'With Honors', value: '7', sub: 'Above 90.0 GWA', icon: 'star' },
        ].map((s) => (
          <Card key={s.label} className="!p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{s.label}</p>
              <Icon name={s.icon} size={13} className="text-ink-300" />
            </div>
            <p className="font-display text-3xl text-ink-900 mt-1 tabular-nums">{s.value}</p>
            <p className="text-[11px] text-ink-500 mt-0.5">{s.sub}</p>
          </Card>
        ))}
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-ink-100">
          <div>
            <h3 className="font-display text-[16px] font-semibold text-ink-800">Class Grade Sheet</h3>
            <p className="text-[12.5px] text-ink-500">
              {GRADE_LEVELS.find((g) => g.id === gradeLevel)?.label} · {sectionId ? sections.find((s) => s.id === sectionId)?.name : 'All sections'} · {filteredStudents.length} students
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export CSV</button>
            <button className="btn-secondary"><Icon name="print" size={14} /> Print</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead>
              <tr className="border-b border-ink-100">
                <th className="table-head">Student</th>
                <th className="table-head text-center">Q1</th>
                <th className="table-head text-center">Q2</th>
                <th className="table-head text-center">Q3</th>
                <th className="table-head text-center">Q4</th>
                <th className="table-head text-center">Final</th>
                <th className="table-head">Remarks</th>
                <th className="table-head"></th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.slice(0, 20).map((s) => {
                const sg = grades.filter((g) => g.studentId === s.id)
                const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0
                const q1 = avg(sg.map((g) => g.q1))
                const q2 = avg(sg.map((g) => g.q2))
                const q3 = avg(sg.map((g) => g.q3))
                const q4 = avg(sg.map((g) => g.q4))
                const final = Math.round((q1 + q2 + q3 + q4) / 4)
                return (
                  <tr key={s.id} className="border-b border-ink-100 last:border-b-0 hover:bg-paper-200/60">
                    <td className="table-cell">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={s.fullName} size="xs" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
                        <div>
                          <p className="text-[13px] font-medium text-ink-800">{s.fullName}</p>
                          <p className="text-[11px] text-ink-400 font-mono">{s.id}</p>
                        </div>
                      </div>
                    </td>
                    {[q1, q2, q3, q4].map((q, i) => (
                      <td key={i} className={cn('table-cell text-center font-mono tabular-nums', q < 75 && 'text-brick-500 font-semibold')}>
                        {q}
                      </td>
                    ))}
                    <td className="table-cell text-center">
                      <span className={cn('font-mono font-semibold tabular-nums px-2 py-0.5 rounded', final >= 90 ? 'text-ochre-700 bg-ochre-50' : final >= 75 ? 'text-ink-900' : 'text-brick-500 bg-brick-50')}>
                        {final}
                      </span>
                    </td>
                    <td className="table-cell">
                      {final >= 90 ? <Badge tone="warn" dot>Honors</Badge> : final >= 75 ? <Badge tone="success" dot>Passed</Badge> : <Badge tone="danger" dot>Failed</Badge>}
                    </td>
                    <td className="table-cell text-right">
                      <button className="btn-ghost p-1.5" onClick={() => setPreviewStudent(s)}>
                        <Icon name="eye" size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Report card preview */}
      <Modal
        open={!!previewStudent}
        onClose={() => setPreviewStudent(null)}
        title="Report Card — Form 138 Preview"
        description={previewStudent && `${previewStudent.fullName} · ${GRADE_LEVELS.find((g) => g.id === previewStudent.gradeLevelId)?.label}`}
        size="xl"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setPreviewStudent(null)}>Close</button>
            <button className="btn-secondary"><Icon name="download" size={14} /> Download PDF</button>
            <button className="btn-primary"><Icon name="print" size={14} /> Print Report Card</button>
          </>
        }
      >
        {previewStudent && (
          <div className="bg-paper-100 p-6 rounded-md border border-ink-100">
            {/* Letterhead */}
            <div className="text-center pb-4 border-b-2 border-ink-800">
              <div className="inline-flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded bg-ink-900 grid place-items-center">
                  <span className="text-white font-semibold text-[11px] leading-none">Av</span>
                </div>
                <span className="text-xl font-semibold text-ink-900 tracking-tight">Ava Solutions PH</span>
              </div>
              <p className="text-[11px] uppercase tracking-widest text-ink-500 font-mono">Department of Education — Region NCR</p>
              <p className="text-[10.5px] text-ink-400 font-mono mt-0.5">123 Aurora Boulevard, Quezon City · DepEd School ID: 136075</p>
              <h2 className="font-display text-2xl mt-3 text-ink-900">Report Card · Learner's Progress Report <span className="text-[12px] font-normal italic text-ink-400">(Form 138)</span></h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-[12.5px]">
              <div><p className="text-ink-400 text-[10.5px] uppercase tracking-wider font-semibold">Learner's Name</p><p className="text-ink-800 font-medium">{previewStudent.fullName}</p></div>
              <div><p className="text-ink-400 text-[10.5px] uppercase tracking-wider font-semibold">LRN</p><p className="font-mono text-ink-800">{previewStudent.lrn}</p></div>
              <div><p className="text-ink-400 text-[10.5px] uppercase tracking-wider font-semibold">Grade · Section</p><p className="text-ink-800 font-medium">{GRADE_LEVELS.find((g) => g.id === previewStudent.gradeLevelId)?.label} — {previewStudent.sectionId?.replace('SEC-', '')}</p></div>
              <div><p className="text-ink-400 text-[10.5px] uppercase tracking-wider font-semibold">School Year</p><p className="text-ink-800 font-medium">2025–2026</p></div>
            </div>

            <table className="w-full mt-5 text-[12.5px]">
              <thead>
                <tr className="border-y-2 border-ink-800">
                  <th className="py-2 text-left font-semibold text-ink-800">Learning Areas</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Q1</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Q2</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Q3</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Q4</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Final Rating</th>
                  <th className="py-2 text-center font-semibold text-ink-800">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {previewData?.map((g) => (
                  <tr key={g.subject} className="border-b border-ink-100">
                    <td className="py-2 text-ink-800">{g.subject}</td>
                    <td className="py-2 text-center font-mono">{g.q1}</td>
                    <td className="py-2 text-center font-mono">{g.q2}</td>
                    <td className="py-2 text-center font-mono">{g.q3}</td>
                    <td className="py-2 text-center font-mono">{g.q4}</td>
                    <td className="py-2 text-center font-mono font-semibold">{g.final}</td>
                    <td className="py-2 text-center text-[11px]">{g.remarks}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-ink-800 font-semibold">
                  <td className="py-2 text-ink-900">General Average</td>
                  <td colSpan="5" className="py-2"></td>
                  <td className="py-2 text-center font-mono text-ink-900">
                    {previewData && Math.round(previewData.reduce((a, b) => a + b.final, 0) / Math.max(1, previewData.length))}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="grid grid-cols-2 gap-6 mt-8 text-[11.5px]">
              <div>
                <p className="pb-2 border-b border-ink-200 font-mono">___________________________________</p>
                <p className="text-ink-500 mt-1">Adviser's Signature</p>
              </div>
              <div>
                <p className="pb-2 border-b border-ink-200 font-mono">___________________________________</p>
                <p className="text-ink-500 mt-1">Principal's Signature</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
