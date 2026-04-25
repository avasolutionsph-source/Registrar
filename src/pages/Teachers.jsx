import { useMemo, useState } from 'react'
import { teachers, teacherAssignments, sections } from '../data/mock.js'
import { GRADE_LEVELS, DEPARTMENTS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'

export default function Teachers() {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')

  const enriched = useMemo(() => {
    return teachers.map((t) => {
      const assigns = teacherAssignments.filter((a) => a.teacherId === t.id)
      const advisorySection = sections.find((s) => s.adviserId === t.id)
      const subjectSet = new Set(assigns.map((a) => a.subject))
      const sectionSet = new Set(assigns.map((a) => a.sectionId))
      return {
        ...t,
        subjectsCount: subjectSet.size,
        sectionsCount: sectionSet.size,
        advisorySection,
        assignments: assigns,
      }
    })
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return enriched.filter((t) => {
      if (dept && t.department !== dept) return false
      if (!q) return true
      return t.fullName.toLowerCase().includes(q) || t.email.toLowerCase().includes(q)
    })
  }, [enriched, search, dept])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Subject Teachers' }]}
        title="Subject Teachers"
        subtitle={`${teachers.length} teachers · ${teacherAssignments.length} subject-section assignments`}
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-primary"><Icon name="plus" size={14} /> Add Teacher</button>
          </div>
        }
      />

      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-5">
        <div className="flex-1 min-w-[240px]">
          <Input leftIcon="search" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="w-[200px]" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
      </div>

      <Card>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Teacher</th>
                <th className="table-head">Department</th>
                <th className="table-head">Subjects</th>
                <th className="table-head">Sections</th>
                <th className="table-head">Class Adviser</th>
                <th className="table-head">Contact</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-ink-100 last:border-b-0 hover:bg-paper-200/40">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <Avatar name={t.fullName} size="sm" tone={t.gender === 'M' ? 'ink' : 'ochre'} />
                      <div className="min-w-0">
                        <p className="font-medium text-ink-800">{t.honorific} {t.firstName} {t.lastName}</p>
                        <p className="text-[11px] text-ink-400 font-mono">{t.employeeNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell"><Badge tone="outline">{t.department}</Badge></td>
                  <td className="table-cell">
                    <span className="font-mono tabular-nums">{t.subjectsCount}</span>
                    <span className="text-ink-400"> subjects</span>
                  </td>
                  <td className="table-cell">
                    <span className="font-mono tabular-nums">{t.sectionsCount}</span>
                    <span className="text-ink-400"> sections</span>
                  </td>
                  <td className="table-cell">
                    {t.advisorySection ? (
                      <span className="text-ink-700">
                        {GRADE_LEVELS.find((g) => g.id === t.advisorySection.gradeLevelId)?.label} · {t.advisorySection.name}
                      </span>
                    ) : <span className="text-ink-300">—</span>}
                  </td>
                  <td className="table-cell">
                    <p className="text-[12.5px] text-ink-700 truncate">{t.email}</p>
                    <p className="text-[11px] font-mono text-ink-400">{t.phone}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
