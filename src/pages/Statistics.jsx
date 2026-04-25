import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { students, sections, alumni, notEnrolledThisSY } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'

const TABS = [
  { id: 'enrollment', label: 'Annual Enrollment' },
  { id: 'new', label: 'New Enrollees' },
  { id: 'not-enrolled', label: 'Not Enrolled' },
  { id: 'numbers', label: 'Student Numbers' },
  { id: 'honors', label: 'Honor Awards' },
  { id: 'alumni', label: 'Alumni' },
]

export default function Statistics() {
  const [tab, setTab] = useState('enrollment')

  const stats = useMemo(() => {
    return GRADE_LEVELS.map((gl) => {
      const inGrade = students.filter((s) => s.gradeLevelId === gl.id)
      const active = inGrade.filter((s) => s.status === 'ACTIVE')
      const m = active.filter((s) => s.gender === 'M').length
      const f = active.filter((s) => s.gender === 'F').length
      const newCount = active.filter((s) => s.isNewEnrollee).length
      const oldCount = active.length - newCount
      const transfers = inGrade.filter((s) => s.status === 'TRANSFERRED').length
      const sectionsHere = sections.filter((s) => s.gradeLevelId === gl.id)
      return {
        gl, sectionsCount: sectionsHere.length,
        male: m, female: f, total: active.length,
        new: newCount, old: oldCount, transfers,
      }
    })
  }, [])

  const honorsList = useMemo(
    () => students.filter((s) => s.academic.honors)
      .sort((a, b) => Number(b.academic.previousGwa) - Number(a.academic.previousGwa)),
    [],
  )
  const honorsByGrade = useMemo(() => {
    const map = {}
    for (const s of honorsList) {
      const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
      const key = gl?.label || 'Unknown'
      if (!map[key]) map[key] = []
      map[key].push(s)
    }
    return map
  }, [honorsList])

  const alumniByLevel = useMemo(() => {
    const map = {}
    for (const a of alumni) {
      if (!map[a.gradeLabel]) map[a.gradeLabel] = []
      map[a.gradeLabel].push(a)
    }
    return map
  }, [])

  const totals = stats.reduce(
    (acc, r) => ({
      male: acc.male + r.male,
      female: acc.female + r.female,
      total: acc.total + r.total,
      new: acc.new + r.new,
      old: acc.old + r.old,
      transfers: acc.transfers + r.transfers,
    }),
    { male: 0, female: 0, total: 0, new: 0, old: 0, transfers: 0 },
  )

  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Statistics' }]}
        title="Statistics"
        subtitle="Enrollment, alumni, honors, transfers and student numbers — for the active school year."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-secondary"><Icon name="print" size={14} /> Print</button>
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Enrolled', value: totals.total, sub: 'active records' },
          { label: 'Boys', value: totals.male, sub: `${Math.round((totals.male / Math.max(1, totals.total)) * 100)}%` },
          { label: 'Girls', value: totals.female, sub: `${Math.round((totals.female / Math.max(1, totals.total)) * 100)}%` },
          { label: 'New Enrollees', value: totals.new, sub: 'this SY' },
        ].map((s) => (
          <Card key={s.label} className="!p-4">
            <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{s.label}</p>
            <p className="font-display text-3xl text-ink-900 mt-1 tabular-nums">{s.value}</p>
            <p className="text-[11px] text-ink-500 mt-0.5">{s.sub}</p>
          </Card>
        ))}
      </div>

      <div className="card p-1.5 inline-flex gap-1 mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 h-8 rounded-md text-[12.5px] font-medium transition-colors ${tab === t.id ? 'bg-ink-900 text-white' : 'text-ink-500 hover:text-ink-900 hover:bg-ink-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'enrollment' && (
        <Card>
          <CardHeader title="Annual Enrollment by Grade/Section" subtitle="Active SY · breakdown by level" />
          <div className="overflow-x-auto -mx-5">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-y border-ink-100">
                  <th className="table-head">Grade Level</th>
                  <th className="table-head text-center">Sections</th>
                  <th className="table-head text-center">New</th>
                  <th className="table-head text-center">Old</th>
                  <th className="table-head text-center">Male</th>
                  <th className="table-head text-center">Female</th>
                  <th className="table-head text-center">Annual Enrollment</th>
                  <th className="table-head text-center">Transfers</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((r) => (
                  <tr key={r.gl.id} className="border-b border-ink-100 last:border-b-0 hover:bg-paper-200/40">
                    <td className="table-cell font-medium text-ink-800">{r.gl.label}</td>
                    <td className="table-cell text-center font-mono">{r.sectionsCount}</td>
                    <td className="table-cell text-center font-mono">{r.new}</td>
                    <td className="table-cell text-center font-mono">{r.old}</td>
                    <td className="table-cell text-center font-mono">{r.male}</td>
                    <td className="table-cell text-center font-mono">{r.female}</td>
                    <td className="table-cell text-center font-mono font-semibold text-ink-900">{r.total}</td>
                    <td className="table-cell text-center font-mono text-warn-600">{r.transfers}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-ink-200 bg-paper-200/40 font-semibold">
                  <td className="table-cell text-ink-900">TOTAL</td>
                  <td className="table-cell text-center font-mono">{sections.length}</td>
                  <td className="table-cell text-center font-mono">{totals.new}</td>
                  <td className="table-cell text-center font-mono">{totals.old}</td>
                  <td className="table-cell text-center font-mono">{totals.male}</td>
                  <td className="table-cell text-center font-mono">{totals.female}</td>
                  <td className="table-cell text-center font-mono">{totals.total}</td>
                  <td className="table-cell text-center font-mono">{totals.transfers}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'new' && (
        <Card>
          <CardHeader title="New Enrollees" subtitle={`${students.filter((s) => s.isNewEnrollee).length} students new to NPS this school year`} />
          <table className="w-full">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Name</th>
                <th className="table-head">Grade</th>
                <th className="table-head">Section</th>
                <th className="table-head">School Last Attended</th>
                <th className="table-head">School Address</th>
              </tr>
            </thead>
            <tbody>
              {students.filter((s) => s.isNewEnrollee).map((s) => {
                const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
                const sec = sections.find((x) => x.id === s.sectionId)
                return (
                  <tr key={s.id} className="border-b border-ink-100">
                    <td className="table-cell font-medium text-ink-800">
                      <Link to={`/students/${s.id}`} className="hover:underline">{s.fullName}</Link>
                    </td>
                    <td className="table-cell">{gl?.label}</td>
                    <td className="table-cell">{sec?.name}</td>
                    <td className="table-cell">{s.academic.previousSchool}</td>
                    <td className="table-cell text-ink-500">{s.academic.previousSchoolAddress}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'not-enrolled' && (
        <Card>
          <CardHeader title="Not Enrolled this SY" subtitle="Students whose record is on file but who did not re-enroll" />
          <table className="w-full">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Name</th>
                <th className="table-head">Address</th>
                <th className="table-head">Last Grade</th>
                <th className="table-head">Status</th>
              </tr>
            </thead>
            <tbody>
              {notEnrolledThisSY.map((s) => {
                const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
                return (
                  <tr key={s.id} className="border-b border-ink-100">
                    <td className="table-cell font-medium text-ink-800">{s.fullName}</td>
                    <td className="table-cell text-ink-500">{s.address.barangay}, {s.address.city}</td>
                    <td className="table-cell">{gl?.label}</td>
                    <td className="table-cell"><Badge tone={s.status === 'TRANSFERRED' ? 'warn' : 'neutral'}>{s.status}</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'numbers' && (
        <Card>
          <CardHeader title="Student Numbers" subtitle={`${students.length} total records`} />
          <table className="w-full">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Student #</th>
                <th className="table-head">Name</th>
                <th className="table-head">Grade</th>
                <th className="table-head">Section</th>
                <th className="table-head">LRN</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 60).map((s) => {
                const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
                const sec = sections.find((x) => x.id === s.sectionId)
                return (
                  <tr key={s.id} className="border-b border-ink-100">
                    <td className="table-cell font-mono text-[12px]">{s.id}</td>
                    <td className="table-cell font-medium text-ink-800">{s.fullName}</td>
                    <td className="table-cell">{gl?.label}</td>
                    <td className="table-cell">{sec?.name}</td>
                    <td className="table-cell font-mono text-[12px] text-ink-500">{s.lrn}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[12px] text-ink-400 text-center">Showing 60 of {students.length} · use Students page for full list</p>
        </Card>
      )}

      {tab === 'honors' && (
        <div className="space-y-4">
          {Object.entries(honorsByGrade).map(([grade, list]) => (
            <Card key={grade}>
              <CardHeader title={`${grade} — ${list.length} honor students`} />
              <table className="w-full">
                <thead>
                  <tr className="border-y border-ink-100">
                    <th className="table-head w-[6%]">No.</th>
                    <th className="table-head">Name</th>
                    <th className="table-head w-[10%] text-center">GWA</th>
                    <th className="table-head">Award</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((s, i) => (
                    <tr key={s.id} className="border-b border-ink-100">
                      <td className="table-cell font-mono text-[11px] text-ink-400">{String(i + 1).padStart(2, '0')}</td>
                      <td className="table-cell font-medium text-ink-800">
                        <Link to={`/students/${s.id}`} className="hover:underline">{s.fullName}</Link>
                      </td>
                      <td className="table-cell text-center font-mono font-semibold">{s.academic.previousGwa}</td>
                      <td className="table-cell"><Badge tone="warn">{s.academic.honors}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
      )}

      {tab === 'alumni' && (
        <div className="space-y-4">
          {Object.entries(alumniByLevel).map(([label, list]) => (
            <Card key={label}>
              <CardHeader title={label} subtitle={`${list.length} graduates`} />
              <table className="w-full">
                <thead>
                  <tr className="border-y border-ink-100">
                    <th className="table-head w-[6%]">No.</th>
                    <th className="table-head">Name</th>
                    <th className="table-head text-center">Grad Year</th>
                    <th className="table-head text-center">GWA</th>
                    <th className="table-head">Honor</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((a, i) => (
                    <tr key={a.id} className="border-b border-ink-100">
                      <td className="table-cell font-mono text-[11px] text-ink-400">{String(i + 1).padStart(2, '0')}</td>
                      <td className="table-cell font-medium text-ink-800">{a.name}</td>
                      <td className="table-cell text-center font-mono">{a.gradYear}</td>
                      <td className="table-cell text-center font-mono">{a.gwa}</td>
                      <td className="table-cell">{a.honor ? <Badge tone="warn">{a.honor}</Badge> : <span className="text-ink-300">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
