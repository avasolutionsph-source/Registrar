import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { teacherAssignments, sections, students, grades as allGrades, teachers } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const teacher = teachers.find((t) => t.id === user?.teacherId) || teachers[0]

  const myAssignments = useMemo(() => {
    return teacherAssignments.filter((a) => a.teacherId === teacher.id)
  }, [teacher.id])

  const myAdvisory = useMemo(() => sections.find((s) => s.adviserId === teacher.id), [teacher.id])

  // Group by section for quick navigation
  const grouped = useMemo(() => {
    const map = {}
    for (const a of myAssignments) {
      const sec = sections.find((s) => s.id === a.sectionId)
      if (!sec) continue
      if (!map[sec.id]) map[sec.id] = { section: sec, subjects: [] }
      map[sec.id].subjects.push(a.subject)
    }
    return Object.values(map)
  }, [myAssignments])

  const totalStudentsTaught = useMemo(() => {
    const ids = new Set()
    for (const a of myAssignments) {
      students.filter((s) => s.sectionId === a.sectionId && s.status === 'ACTIVE').forEach((s) => ids.add(s.id))
    }
    return ids.size
  }, [myAssignments])

  const pendingSubmissions = useMemo(() => {
    let pending = 0
    for (const a of myAssignments) {
      const studentsInSec = students.filter((s) => s.sectionId === a.sectionId && s.status === 'ACTIVE')
      for (const s of studentsInSec) {
        const g = allGrades.find((gg) => gg.studentId === s.id && gg.subject === a.subject)
        if (!g || g.q1 == null || g.q2 == null || g.q3 == null || g.q4 == null) pending++
      }
    }
    return pending
  }, [myAssignments])

  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Teacher Portal' }]}
        title={`Welcome, ${teacher.honorific} ${teacher.lastName}`}
        subtitle="Input quarterly grades for your subjects. Saved grades flow directly into each student's SF10 in the registrar system."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'My Subjects', value: new Set(myAssignments.map((a) => a.subject)).size, sub: 'unique subjects', icon: 'book' },
          { label: 'Sections', value: grouped.length, sub: 'classes assigned', icon: 'sections' },
          { label: 'Students', value: totalStudentsTaught, sub: 'across all sections', icon: 'students' },
          { label: 'Pending Grades', value: pendingSubmissions, sub: 'cells to fill', icon: 'edit', tone: 'warn' },
        ].map((s) => (
          <Card key={s.label} className="!p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{s.label}</p>
              <Icon name={s.icon} size={13} className="text-ink-300" />
            </div>
            <p className="font-display text-3xl text-ink-900 mt-1 tabular-nums">{s.value}</p>
            <p className={`text-[11px] mt-0.5 ${s.tone === 'warn' ? 'text-brick-500' : 'text-ink-500'}`}>{s.sub}</p>
          </Card>
        ))}
      </div>

      {myAdvisory && (
        <Card className="mb-6">
          <CardHeader title="Class Advisory" subtitle="You are the class adviser for this section" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-ochre-400/10 grid place-items-center text-ochre-600">
              <Icon name="grad" size={22} />
            </div>
            <div className="flex-1">
              <p className="text-[11px] uppercase tracking-wider text-ochre-600 font-semibold">
                {GRADE_LEVELS.find((g) => g.id === myAdvisory.gradeLevelId)?.label}
              </p>
              <p className="font-display text-2xl text-ink-900">{myAdvisory.name}</p>
              <p className="text-[12.5px] text-ink-500 mt-0.5">
                Room {myAdvisory.room} · {myAdvisory.studentCount} students
              </p>
            </div>
            <Link to={`/teacher/grades?section=${myAdvisory.id}`} className="btn-primary">
              <Icon name="arrowRight" size={14} /> Open class
            </Link>
          </div>
        </Card>
      )}

      <Card>
        <CardHeader
          title="My Classes"
          subtitle="Click any subject to input or edit quarterly grades"
          action={<Link to="/teacher/grades" className="btn-secondary"><Icon name="edit" size={14} /> Open grade input</Link>}
        />
        <div className="space-y-4">
          {grouped.map(({ section, subjects }) => {
            const gl = GRADE_LEVELS.find((g) => g.id === section.gradeLevelId)
            return (
              <div key={section.id} className="rounded-lg border border-ink-100 p-4 hover:border-ink-200 transition-colors">
                <div className="flex flex-wrap items-baseline gap-3">
                  <p className="text-[10.5px] uppercase tracking-[0.14em] text-ochre-600 font-semibold">{gl?.label}</p>
                  <h3 className="font-display text-[18px] text-ink-900 font-semibold">{section.name}</h3>
                  <span className="text-[11px] font-mono text-ink-400">{section.id}</span>
                  <span className="text-[12px] text-ink-500">· {section.studentCount} students</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {subjects.map((sub) => (
                    <Link
                      key={sub}
                      to={`/teacher/grades?section=${section.id}&subject=${encodeURIComponent(sub)}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] font-medium border border-ink-200 rounded-md hover:bg-ink-50 hover:border-ink-300 transition-colors"
                    >
                      <Icon name="book" size={11} className="text-ink-400" /> {sub}
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
          {grouped.length === 0 && (
            <p className="text-[13px] text-ink-400 text-center py-6">No subject assignments yet. Ask the registrar to assign you.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
