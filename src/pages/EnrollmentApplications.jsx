import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { enrollmentApplications } from '../data/mock.js'
import { GRADE_LEVELS, ENROLLMENT_STATUSES } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import { DataTable, Pagination } from '../components/ui/Table.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { formatDateTime, formatDate } from '../utils/formatters.js'
import { cn } from '../utils/cn.js'
import { useApp } from '../contexts/AppContext.jsx'
import Tabs from '../components/ui/Tabs.jsx'

const PAGE_SIZE = 10

export default function EnrollmentApplications() {
  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [tab, setTab] = useState('ALL')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const { addToast } = useApp()

  const counts = useMemo(() => {
    const c = { ALL: enrollmentApplications.length }
    ENROLLMENT_STATUSES.forEach((s) => { c[s.id] = enrollmentApplications.filter((a) => a.status === s.id).length })
    return c
  }, [])

  const tabItems = [
    { id: 'ALL', label: 'All Applications', count: counts.ALL },
    ...ENROLLMENT_STATUSES.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] })),
  ]

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return enrollmentApplications.filter((a) => {
      if (tab !== 'ALL' && a.status !== tab) return false
      if (gradeFilter && a.gradeLevelId !== gradeFilter) return false
      if (statusFilter && a.status !== statusFilter) return false
      if (!q) return true
      return a.applicantName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.lrn.includes(q)
    })
  }, [search, gradeFilter, statusFilter, tab])

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleDecision = (status) => {
    addToast({
      title: status === 'APPROVED' ? 'Application approved' : status === 'REJECTED' ? 'Application rejected' : 'Status updated',
      description: `${selected?.id} · ${selected?.applicantName}`,
    })
    setSelected(null)
  }

  const columns = [
    { key: 'id', title: 'Reference', render: (a) => <span className="font-mono text-[12px] text-ink-600">{a.id}</span> },
    {
      key: 'applicant',
      title: 'Applicant',
      render: (a) => (
        <div>
          <div className="text-[13.5px] font-medium text-ink-800">{a.applicantName}</div>
          <div className="text-[11.5px] text-ink-400">LRN <span className="font-mono">{a.lrn}</span></div>
        </div>
      ),
    },
    { key: 'grade', title: 'Applying for', render: (a) => <span className="text-[13px] text-ink-700">{GRADE_LEVELS.find((g) => g.id === a.gradeLevelId)?.label}</span> },
    { key: 'type', title: 'Type', render: (a) => <Badge tone={a.type === 'New' ? 'primary' : 'outline'}>{a.type}</Badge> },
    { key: 'submitted', title: 'Submitted', render: (a) => <span className="text-[12.5px] text-ink-500 font-mono">{formatDate(a.submittedAt)}</span> },
    { key: 'status', title: 'Status', render: (a) => <StatusBadge type="enrollment" value={a.status} /> },
    {
      key: 'actions',
      title: '',
      align: 'right',
      render: () => <Icon name="chevronRight" size={14} className="text-ink-300" />,
    },
  ]

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Enrollment' }, { label: 'Applications' }]}
        title="Enrollment Applications"
        subtitle="Review and process enrollment applications from new and returning students."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <Link to="/enrollment" className="btn-primary"><Icon name="plus" size={14} /> New Application</Link>
          </div>
        }
      />

      <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1) }} items={tabItems} className="mb-4" />

      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-4">
        <div className="flex-1 min-w-[240px]">
          <Input leftIcon="search" placeholder="Search reference, applicant, or LRN…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} className="w-[180px]">
          <option value="">All grade levels</option>
          {GRADE_LEVELS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-[160px]">
          <option value="">All statuses</option>
          {ENROLLMENT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
      </div>

      <DataTable columns={columns} rows={paged} onRowClick={setSelected} />
      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />

      {/* Review drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.applicantName}
        subtitle={`${selected?.id} · ${selected?.type} · ${GRADE_LEVELS.find((g) => g.id === selected?.gradeLevelId)?.label}`}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setSelected(null)}>Close</button>
            {['PENDING', 'FOR_REVIEW'].includes(selected?.status) && (
              <>
                <button className="btn-danger" onClick={() => handleDecision('REJECTED')}>
                  <Icon name="x" size={14} /> Reject
                </button>
                <button className="btn-accent" onClick={() => handleDecision('APPROVED')}>
                  <Icon name="check" size={14} /> Approve
                </button>
              </>
            )}
            {selected?.status === 'APPROVED' && (
              <button className="btn-primary" onClick={() => handleDecision('ENROLLED')}>
                <Icon name="check" size={14} /> Mark as Enrolled
              </button>
            )}
          </>
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-paper-100 border border-ink-100">
              <StatusBadge type="enrollment" value={selected.status} />
              <div className="ml-auto text-[11.5px] text-ink-500 font-mono">
                Submitted {formatDateTime(selected.submittedAt)}
              </div>
            </div>

            <section>
              <h3 className="section-title mb-3">Applicant</h3>
              <dl className="grid grid-cols-2 gap-4 text-[13px]">
                <div><dt className="text-ink-400">Full Name</dt><dd className="text-ink-800 font-medium">{selected.applicantName}</dd></div>
                <div><dt className="text-ink-400">LRN</dt><dd className="font-mono text-ink-700">{selected.lrn}</dd></div>
                <div><dt className="text-ink-400">Gender</dt><dd className="text-ink-700">{selected.gender === 'M' ? 'Male' : 'Female'}</dd></div>
                <div><dt className="text-ink-400">Previous School</dt><dd className="text-ink-700">{selected.previousSchool}</dd></div>
                <div><dt className="text-ink-400">Primary Contact</dt><dd className="text-ink-700">{selected.guardian}</dd></div>
                <div><dt className="text-ink-400">Phone</dt><dd className="font-mono text-ink-700">{selected.contact}</dd></div>
              </dl>
            </section>

            <section>
              <h3 className="section-title mb-3">Requirements Checklist</h3>
              <ul className="space-y-1.5">
                {Object.entries({
                  psa: 'PSA Birth Certificate',
                  form137: 'Form 137 (Permanent Record)',
                  form138: 'Form 138 (Report Card)',
                  goodMoral: 'Certificate of Good Moral',
                  idPhoto: '2x2 ID Photo',
                }).map(([k, label]) => {
                  const has = selected.requirements[k]
                  return (
                    <li key={k} className={cn('flex items-center gap-3 p-2.5 rounded-md border text-[13px]', has ? 'border-ink-100' : 'border-brick-200 bg-brick-50/30')}>
                      <div className={cn('w-6 h-6 rounded-full grid place-items-center', has ? 'bg-sage-100 text-sage-500' : 'bg-brick-100 text-brick-400')}>
                        <Icon name={has ? 'check' : 'x'} size={12} />
                      </div>
                      <span className="flex-1 text-ink-800">{label}</span>
                      {!has && <Badge tone="danger">Missing</Badge>}
                    </li>
                  )
                })}
              </ul>
            </section>

            {selected.notes && (
              <section>
                <h3 className="section-title mb-2">Notes from Applicant</h3>
                <p className="p-3 rounded-md bg-paper-100 border border-ink-100 text-[13px] text-ink-700 italic">"{selected.notes}"</p>
              </section>
            )}

            {selected.reviewer && (
              <section>
                <h3 className="section-title mb-2">Last Reviewer</h3>
                <p className="text-[13px] text-ink-700">{selected.reviewer}</p>
              </section>
            )}

            <section>
              <h3 className="section-title mb-2">Internal Note</h3>
              <textarea
                rows={3}
                placeholder="Add a private note for other registrar staff…"
                className="w-full px-3 py-2 text-sm bg-paper-50 text-ink-800 placeholder-ink-300 border border-ink-100 rounded-md focus:outline-none focus:border-ink-400 focus:ring-2 focus:ring-ink-800/5 transition resize-y"
              />
            </section>
          </div>
        )}
      </Drawer>
    </div>
  )
}
