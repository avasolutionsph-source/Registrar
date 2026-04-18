import { useMemo, useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { students } from '../data/mock.js'
import { GRADE_LEVELS, STUDENT_STATUSES } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import { DataTable, Pagination } from '../components/ui/Table.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import Icon from '../components/ui/Icon.jsx'
import { cn } from '../utils/cn.js'

const PAGE_SIZE = 12

export default function Students() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [search, setSearch] = useState(params.get('q') || '')
  const [grade, setGrade] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [view, setView] = useState('table') // table | grid

  useEffect(() => { setPage(1) }, [search, grade, status])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return students.filter((s) => {
      if (grade && s.gradeLevelId !== grade) return false
      if (status && s.status !== status) return false
      if (!q) return true
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.lrn.includes(q) ||
        s.id.toLowerCase().includes(q)
      )
    })
  }, [search, grade, status])

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  )

  const columns = [
    {
      key: 'student',
      title: 'Student',
      render: (s) => (
        <div className="flex items-center gap-3">
          <Avatar name={s.fullName} size="sm" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium text-ink-800 truncate">{s.fullName}</div>
            <div className="text-[11.5px] text-ink-400 font-mono">{s.id}</div>
          </div>
        </div>
      ),
    },
    { key: 'lrn', title: 'LRN', render: (s) => <span className="font-mono text-[12.5px] text-ink-500">{s.lrn}</span> },
    {
      key: 'grade',
      title: 'Grade',
      render: (s) => (
        <div>
          <div className="text-[13px] text-ink-700">{GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.label}</div>
          <div className="text-[11.5px] text-ink-400">{GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.department}</div>
        </div>
      ),
    },
    { key: 'section', title: 'Section', render: (s) => <span className="text-[13px] text-ink-600">{s.sectionId?.replace('SEC-', '')}</span> },
    {
      key: 'guardian',
      title: 'Guardian',
      render: (s) => (
        <div>
          <div className="text-[13px] text-ink-700 truncate max-w-[160px]">{s.guardian[s.guardian.primaryContact].name}</div>
          <div className="text-[11px] text-ink-400 capitalize">{s.guardian.primaryContact}</div>
        </div>
      ),
    },
    { key: 'status', title: 'Status', render: (s) => <StatusBadge type="student" value={s.status} /> },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: (s) => (
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link to={`/students/${s.id}`} className="btn-ghost px-2 py-1" onClick={(e) => e.stopPropagation()}>
            <Icon name="eye" size={14} />
          </Link>
          <button className="btn-ghost px-2 py-1" onClick={(e) => e.stopPropagation()}>
            <Icon name="edit" size={14} />
          </button>
        </div>
      ),
    },
  ]

  const statusCounts = STUDENT_STATUSES.reduce((acc, s) => {
    acc[s.id] = students.filter((st) => st.status === s.id).length
    return acc
  }, {})

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Student Records' }]}
        title="Student Records"
        subtitle={`${filtered.length} of ${students.length} students match current filters.`}
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="upload" size={14} /> Import</button>
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <Link to="/enrollment" className="btn-primary"><Icon name="plus" size={14} /> Add Student</Link>
          </div>
        }
      />

      {/* Filter + quick status chips */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STUDENT_STATUSES.map((s) => (
          <button
            key={s.id}
            onClick={() => setStatus(status === s.id ? '' : s.id)}
            className={cn(
              'chip hover:border-ink-200 transition-colors',
              status === s.id ? 'bg-ink-800 text-paper-50 border-ink-800' : 'bg-paper-100 text-ink-500 border-ink-100',
            )}
          >
            {s.label}
            <span className={cn('font-mono text-[10px] tabular-nums', status === s.id ? 'text-ochre-300' : 'text-ink-400')}>
              {statusCounts[s.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-4">
        <div className="flex-1 min-w-[240px]">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, LRN, or student ID…"
            leftIcon="search"
          />
        </div>
        <Select value={grade} onChange={(e) => setGrade(e.target.value)} className="w-[180px]">
          <option value="">All grade levels</option>
          {GRADE_LEVELS.map((g) => (
            <option key={g.id} value={g.id}>{g.label}</option>
          ))}
        </Select>
        <Select defaultValue="" className="w-[160px]" onChange={() => {}}>
          <option value="">SY 2025–2026</option>
          <option>SY 2024–2025</option>
        </Select>
        <div className="flex items-center gap-1 border border-ink-100 rounded-md p-0.5 h-9">
          <button
            className={cn('h-7 px-2 rounded text-[12px] transition-colors', view === 'table' ? 'bg-ink-800 text-paper-50' : 'text-ink-500 hover:text-ink-800')}
            onClick={() => setView('table')}
          >
            <Icon name="list" size={13} />
          </button>
          <button
            className={cn('h-7 px-2 rounded text-[12px] transition-colors', view === 'grid' ? 'bg-ink-800 text-paper-50' : 'text-ink-500 hover:text-ink-800')}
            onClick={() => setView('grid')}
          >
            <Icon name="grid" size={13} />
          </button>
        </div>
      </div>

      {view === 'table' ? (
        <>
          <DataTable
            columns={columns}
            rows={paged}
            onRowClick={(s) => navigate(`/students/${s.id}`)}
          />
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {paged.map((s) => (
              <Link
                key={s.id}
                to={`/students/${s.id}`}
                className="card p-4 flex items-start gap-3 hover:shadow-card-hover hover:border-ink-200 transition-all"
              >
                <Avatar name={s.fullName} size="lg" tone={s.gender === 'M' ? 'ink' : 'ochre'} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-[15px] font-medium text-ink-900 truncate">{s.fullName}</p>
                      <p className="text-[11.5px] font-mono text-ink-400">{s.id} · LRN {s.lrn.slice(-4)}</p>
                    </div>
                    <StatusBadge type="student" value={s.status} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px]">
                    <div><span className="text-ink-400">Grade</span> <span className="text-ink-700 font-medium">{GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.label}</span></div>
                    <div><span className="text-ink-400">Section</span> <span className="text-ink-700 font-medium">{s.sectionId?.replace('SEC-', '')}</span></div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />
        </>
      )}
    </div>
  )
}
