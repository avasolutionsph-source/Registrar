import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { students, sections } from '../data/mock.js'
import { GRADE_LEVELS, SCHOOL_INFO, SCHOOL_YEARS, STUDENT_STATUSES } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { formatDate } from '../utils/formatters.js'

export default function EnrollmentDetails() {
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState('')
  const [status, setStatus] = useState('')

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim()
    return students
      .filter((s) => {
        if (grade && s.gradeLevelId !== grade) return false
        if (status && s.status !== status) return false
        if (!q) return true
        return s.fullName.toLowerCase().includes(q) || s.lrn.includes(q) || s.id.toLowerCase().includes(q)
      })
      .sort((a, b) => a.lastName.localeCompare(b.lastName))
  }, [search, grade, status])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Enrollment Details' }]}
        title="Enrollment Details"
        subtitle="Per-student lifecycle: dates entered, days present, average, promotion, remarks."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-secondary"><Icon name="print" size={14} /> Print</button>
          </div>
        }
      />

      <div className="card p-3 mb-5 flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[260px]">
          <Input leftIcon="search" placeholder="Search by name, LRN, or student ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="w-[180px]" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grade levels</option>
          {GRADE_LEVELS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </Select>
        <Select className="w-[160px]" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STUDENT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Student ID</th>
                <th className="table-head">Name</th>
                <th className="table-head">Grade · Section</th>
                <th className="table-head">Date Entered</th>
                <th className="table-head">Date Left</th>
                <th className="table-head">Previous School</th>
                <th className="table-head text-center">Days Present</th>
                <th className="table-head text-center">Average</th>
                <th className="table-head">Promotion</th>
                <th className="table-head">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
                const sec = sections.find((x) => x.id === s.sectionId)
                const dateLeft = ['GRADUATED', 'TRANSFERRED', 'INACTIVE'].includes(s.status)
                  ? '2026-04-15' : '—'
                return (
                  <tr key={s.id} className="border-b border-ink-100 last:border-b-0 hover:bg-paper-200/40">
                    <td className="table-cell font-mono text-[11.5px]">{s.id}</td>
                    <td className="table-cell font-medium text-ink-800">
                      <Link to={`/students/${s.id}`} className="hover:underline">{s.fullName}</Link>
                      <p className="text-[11px] text-ink-400 font-mono">LRN {s.lrn}</p>
                    </td>
                    <td className="table-cell">
                      <p className="text-ink-700">{gl?.label}</p>
                      <p className="text-[11px] text-ink-400">{sec?.name}</p>
                    </td>
                    <td className="table-cell font-mono text-[11.5px]">{formatDate(s.dateOfAdmission)}</td>
                    <td className="table-cell font-mono text-[11.5px] text-ink-500">{dateLeft}</td>
                    <td className="table-cell text-[12px]">{s.academic.previousSchool}</td>
                    <td className="table-cell text-center font-mono">{s.attendanceSummary.daysPresent}<span className="text-ink-400">/{s.attendanceSummary.totalDays}</span></td>
                    <td className="table-cell text-center font-mono font-semibold">{s.attendanceSummary.average}%</td>
                    <td className="table-cell">
                      <Badge tone={
                        s.promotion === 'Promoted' || s.promotion === 'Graduated' ? 'success' :
                          s.promotion === 'Transferred' ? 'warn' :
                            s.promotion === 'Conditional' ? 'info' : 'neutral'
                      }>{s.promotion}</Badge>
                    </td>
                    <td className="table-cell text-[12px] text-ink-600">{s.remarks}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-[12px] text-ink-400 text-center">
          {rows.length} students · School ID {SCHOOL_INFO.schoolId} · {SCHOOL_INFO.address}
        </div>
      </Card>
    </div>
  )
}
