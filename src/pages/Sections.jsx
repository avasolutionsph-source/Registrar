import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { sections } from '../data/mock.js'
import { GRADE_LEVELS, DEPARTMENTS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import Modal from '../components/ui/Modal.jsx'
import { cn } from '../utils/cn.js'
import { useApp } from '../contexts/AppContext.jsx'

export default function Sections() {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [grade, setGrade] = useState('')
  const [open, setOpen] = useState(false)
  const { addToast } = useApp()

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return sections.filter((s) => {
      const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
      if (dept && gl?.department !== dept) return false
      if (grade && s.gradeLevelId !== grade) return false
      if (!q) return true
      return s.name.toLowerCase().includes(q) || s.adviser.toLowerCase().includes(q)
    })
  }, [search, dept, grade])

  const grouped = useMemo(() => {
    return DEPARTMENTS.map((d) => ({
      dept: d,
      items: filtered.filter((s) => GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.department === d),
    })).filter((g) => g.items.length > 0)
  }, [filtered])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Sections' }]}
        title="Sections"
        subtitle={`${sections.length} sections across ${DEPARTMENTS.length} departments. Manage adviser assignments and capacity.`}
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" size={14} /> New Section</button>
          </div>
        }
      />

      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-6">
        <div className="flex-1 min-w-[240px]">
          <Input leftIcon="search" placeholder="Search by section name or adviser…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="w-[180px]" value={dept} onChange={(e) => { setDept(e.target.value); setGrade('') }}>
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
        <Select className="w-[180px]" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grade levels</option>
          {GRADE_LEVELS.filter((g) => !dept || g.department === dept).map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </Select>
      </div>

      <div className="space-y-8">
        {grouped.map((g) => (
          <section key={g.dept}>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="font-display text-xl text-ink-900 font-semibold">{g.dept}</h2>
              <div className="flex-1 h-px bg-ink-100" />
              <span className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold font-mono">{g.items.length} sections</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {g.items.map((s) => {
                const gl = GRADE_LEVELS.find((x) => x.id === s.gradeLevelId)
                const fill = (s.studentCount / s.capacity) * 100
                const isFull = fill >= 95
                return (
                  <Link
                    key={s.id}
                    to={`/sections/${s.id}`}
                    className="group card p-5 hover:shadow-card-hover hover:border-ink-200 transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-3 text-[10px] uppercase tracking-wider text-ink-300 font-mono">{s.id}</div>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.14em] text-ochre-600 font-semibold">{gl?.label}</p>
                      <h3 className="font-display text-[22px] text-ink-900 font-semibold tracking-tight leading-tight mt-1">{s.name}</h3>
                    </div>
                    <dl className="mt-4 space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <dt className="text-ink-400">Adviser</dt>
                        <dd className="text-ink-700 font-medium truncate max-w-[150px]">{s.adviser}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-ink-400">Room</dt>
                        <dd className="text-ink-700 font-mono">{s.room}</dd>
                      </div>
                      {s.strand && (
                        <div className="flex items-center justify-between">
                          <dt className="text-ink-400">Strand</dt>
                          <dd><Badge tone="primary">{s.strand}</Badge></dd>
                        </div>
                      )}
                    </dl>
                    <div className="mt-5 pt-4 border-t border-ink-100">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="uppercase tracking-wider text-ink-400 font-semibold">Capacity</span>
                        <span className="font-mono tabular-nums text-ink-700">{s.studentCount} / {s.capacity}</span>
                      </div>
                      <div className="h-1.5 bg-paper-200 rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all', isFull ? 'bg-brick-400' : 'bg-ink-800 group-hover:bg-ochre-400')}
                          style={{ width: `${Math.min(100, fill)}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create new section"
        description="Advisers and rooms can be reassigned later."
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => { addToast({ title: 'Section created', description: 'Successfully added a new section to the catalog.' }); setOpen(false) }}>
              <Icon name="plus" size={14} /> Create Section
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Grade Level">
              <option>Select…</option>
              {GRADE_LEVELS.map((g) => <option key={g.id}>{g.label}</option>)}
            </Select>
            <Input label="Section Name" placeholder="e.g. Einstein" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Adviser" placeholder="e.g. Ms. Reyes" />
            <Input label="Room Number" placeholder="e.g. B-205" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Capacity" type="number" placeholder="40" />
            <Input label="Schedule" placeholder="7:30 AM – 3:30 PM" />
          </div>
        </div>
      </Modal>
    </div>
  )
}
