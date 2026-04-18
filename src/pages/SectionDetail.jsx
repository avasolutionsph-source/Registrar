import { useParams, Link } from 'react-router-dom'
import { sections, students } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { Breadcrumbs } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import Icon from '../components/ui/Icon.jsx'

export default function SectionDetail() {
  const { id } = useParams()
  const section = sections.find((s) => s.id === id)
  const gl = GRADE_LEVELS.find((g) => g.id === section?.gradeLevelId)
  const enrolled = students.filter((st) => st.sectionId === id && st.status === 'ACTIVE')
  const male = enrolled.filter((s) => s.gender === 'M').length
  const female = enrolled.length - male

  if (!section) return <div className="p-10 text-center text-ink-500">Section not found.</div>

  return (
    <div className="max-w-[1280px] mx-auto">
      <div className="mb-4">
        <Breadcrumbs items={[{ label: 'Home', to: '/dashboard' }, { label: 'Sections', to: '/sections' }, { label: section.name }]} />
      </div>

      <div className="card p-6 mb-6 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-ochre-400/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-ochre-600 font-semibold">{gl?.department} · {gl?.label}</p>
            <h1 className="font-display text-[40px] leading-none font-semibold text-ink-900 tracking-tight mt-2">{section.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-ink-500">
              <span className="font-mono">{section.id}</span>
              <span className="w-1 h-1 bg-ink-300 rounded-full" />
              <span>Adviser: <span className="text-ink-800 font-medium">{section.adviser}</span></span>
              <span className="w-1 h-1 bg-ink-300 rounded-full" />
              <span>Room {section.room}</span>
              {section.strand && (<><span className="w-1 h-1 bg-ink-300 rounded-full" /><Badge tone="primary">{section.strand}</Badge></>)}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button className="btn-secondary"><Icon name="print" size={14} /> Class List</button>
            <button className="btn-primary"><Icon name="edit" size={14} /> Edit Section</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Enrolled', value: enrolled.length, sub: `of ${section.capacity} capacity`, icon: 'students' },
          { label: 'Male', value: male, sub: `${Math.round((male / Math.max(1, enrolled.length)) * 100)}%`, icon: 'user' },
          { label: 'Female', value: female, sub: `${Math.round((female / Math.max(1, enrolled.length)) * 100)}%`, icon: 'user' },
          { label: 'Available Seats', value: Math.max(0, section.capacity - enrolled.length), sub: 'slots remaining', icon: 'sparkle' },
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

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900">Enrolled Students</h2>
            <p className="text-[12.5px] text-ink-500">Alphabetical by last name</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="plus" size={14} /> Assign Student</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
          {enrolled.length === 0 && (
            <div className="col-span-full py-10 text-center text-ink-400">No students assigned yet.</div>
          )}
          {enrolled.sort((a, b) => a.lastName.localeCompare(b.lastName)).map((s, i) => (
            <Link
              key={s.id}
              to={`/students/${s.id}`}
              className="flex items-center gap-3 p-3 rounded-lg border border-ink-100 hover:border-ink-200 hover:bg-paper-200/60 transition-colors"
            >
              <span className="text-[11px] font-mono text-ink-300 w-5 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <Avatar name={s.fullName} size="sm" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink-800 truncate">{s.fullName}</p>
                <p className="text-[11px] text-ink-400 font-mono">LRN {s.lrn.slice(-5)}</p>
              </div>
              <StatusBadge type="student" value={s.status} />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
