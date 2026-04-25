import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { teacherAssignments, sections, students, teachers } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'

export default function TeacherClasses() {
  const { user } = useAuth()
  const teacher = teachers.find((t) => t.id === user?.teacherId) || teachers[0]

  const myAssignments = useMemo(
    () => teacherAssignments.filter((a) => a.teacherId === teacher.id),
    [teacher.id],
  )

  const grouped = useMemo(() => {
    const map = {}
    for (const a of myAssignments) {
      const sec = sections.find((s) => s.id === a.sectionId)
      if (!sec) continue
      if (!map[sec.id]) map[sec.id] = { section: sec, subjects: [], roster: [] }
      map[sec.id].subjects.push(a.subject)
    }
    Object.values(map).forEach((entry) => {
      entry.roster = students
        .filter((s) => s.sectionId === entry.section.id && s.status === 'ACTIVE')
        .sort((a, b) => a.lastName.localeCompare(b.lastName))
    })
    return Object.values(map)
  }, [myAssignments])

  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Teacher Portal', to: '/teacher' }, { label: 'My Classes' }]}
        title="My Classes"
        subtitle="Sections and rosters you teach. Use the grade input page to submit quarterly grades."
      />

      <div className="space-y-6">
        {grouped.map(({ section, subjects, roster }) => {
          const gl = GRADE_LEVELS.find((g) => g.id === section.gradeLevelId)
          return (
            <Card key={section.id}>
              <CardHeader
                title={`${gl?.label} · ${section.name}`}
                subtitle={`${roster.length} students · ${subjects.length} subject${subjects.length > 1 ? 's' : ''} taught`}
                action={
                  <Link to={`/teacher/grades?section=${section.id}`} className="btn-primary">
                    <Icon name="edit" size={14} /> Input grades
                  </Link>
                }
              />
              <div className="mb-4 flex flex-wrap gap-1.5">
                {subjects.map((sub) => (
                  <span key={sub} className="chip border-ink-200 bg-ink-50 text-ink-700">
                    <Icon name="book" size={11} /> {sub}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                {roster.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-ink-100">
                    <span className="text-[11px] font-mono text-ink-300 w-5 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <Avatar name={s.fullName} size="sm" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-ink-800 truncate">{s.fullName}</p>
                      <p className="text-[11px] text-ink-400 font-mono">LRN {s.lrn.slice(-5)}</p>
                    </div>
                    <StatusBadge type="student" value={s.status} />
                  </div>
                ))}
              </div>
            </Card>
          )
        })}
        {grouped.length === 0 && (
          <Card className="text-center py-12">
            <p className="text-ink-500">You have no classes assigned yet.</p>
          </Card>
        )}
      </div>
    </div>
  )
}
