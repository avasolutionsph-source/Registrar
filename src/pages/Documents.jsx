import { useMemo, useState } from 'react'
import { documentRequests } from '../data/mock.js'
import { DOCUMENT_REQUEST_TYPES, DOCUMENT_STATUSES } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import { DataTable, Pagination } from '../components/ui/Table.jsx'
import { Input, Select } from '../components/ui/Input.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import Badge from '../components/ui/Badge.jsx'
import Icon from '../components/ui/Icon.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import { formatDate, formatCurrency } from '../utils/formatters.js'
import Modal from '../components/ui/Modal.jsx'
import { useApp } from '../contexts/AppContext.jsx'

const PAGE_SIZE = 10

// Mini SVG QR code pattern — decorative, deterministic
function QRCode({ code }) {
  const seed = [...(code || 'LR000000')].reduce((a, c) => a + c.charCodeAt(0), 0)
  const size = 21
  const bits = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Finder patterns in corners
      const inCorner = (x < 7 && y < 7) || (x > size - 8 && y < 7) || (x < 7 && y > size - 8)
      if (inCorner) {
        const dx = x < 7 ? x : size - 1 - x
        const dy = y < 7 ? y : size - 1 - y
        const inside = (dx === 0 || dx === 6 || dy === 0 || dy === 6) || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
        bits.push({ x, y, on: inside })
        continue
      }
      // Pseudo-random from seed and position
      const v = (seed * 73 + x * 29 + y * 47 + x * y) % 3
      bits.push({ x, y, on: v === 0 })
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
      <rect width={size} height={size} fill="#FAF9F5" />
      {bits.map((b, i) => b.on && <rect key={i} x={b.x} y={b.y} width={1} height={1} fill="#15130E" />)}
    </svg>
  )
}

export default function Documents() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [tab, setTab] = useState('ALL')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const { addToast } = useApp()

  const counts = useMemo(() => {
    const c = { ALL: documentRequests.length }
    DOCUMENT_STATUSES.forEach((s) => { c[s.id] = documentRequests.filter((d) => d.status === s.id).length })
    return c
  }, [])

  const tabItems = [
    { id: 'ALL', label: 'All Requests', count: counts.ALL },
    ...DOCUMENT_STATUSES.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] })),
  ]

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return documentRequests.filter((d) => {
      if (tab !== 'ALL' && d.status !== tab) return false
      if (typeFilter && d.type !== typeFilter) return false
      if (!q) return true
      return d.studentName.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || d.referenceCode.toLowerCase().includes(q)
    })
  }, [tab, typeFilter, search])

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const columns = [
    { key: 'ref', title: 'Reference', render: (d) => <span className="font-mono text-[12px] text-ink-700">{d.referenceCode}</span> },
    {
      key: 'student',
      title: 'Student',
      render: (d) => (
        <div>
          <p className="text-[13.5px] font-medium text-ink-800">{d.studentName}</p>
          <p className="text-[11.5px] text-ink-400">{d.gradeLevel}</p>
        </div>
      ),
    },
    {
      key: 'type',
      title: 'Document',
      render: (d) => {
        const t = DOCUMENT_REQUEST_TYPES.find((x) => x.id === d.type)
        return <span className="text-[13px] text-ink-700">{t?.label}</span>
      },
    },
    { key: 'purpose', title: 'Purpose', render: (d) => <span className="text-[12.5px] text-ink-500">{d.purpose}</span> },
    { key: 'requested', title: 'Requested', render: (d) => <span className="text-[12.5px] font-mono text-ink-500">{formatDate(d.requestedAt)}</span> },
    { key: 'eta', title: 'ETA', render: (d) => <span className="text-[12.5px] font-mono text-ink-700">{formatDate(d.estimatedRelease)}</span> },
    { key: 'status', title: 'Status', render: (d) => <StatusBadge type="document" value={d.status} /> },
  ]

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Document Requests' }]}
        title="Document Requests"
        subtitle="Process and release student record requests — Good Moral, Form 137, Form 138, and more."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="download" size={14} /> Export</button>
            <button className="btn-primary"><Icon name="plus" size={14} /> New Request</button>
          </div>
        }
      />

      <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1) }} items={tabItems} className="mb-4" />

      <div className="card p-3 flex flex-wrap items-center gap-2.5 mb-4">
        <div className="flex-1 min-w-[240px]">
          <Input leftIcon="search" placeholder="Search by reference, student, or request ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-[220px]">
          <option value="">All document types</option>
          {DOCUMENT_REQUEST_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </Select>
      </div>

      <DataTable columns={columns} rows={paged} onRowClick={setSelected} />
      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />

      {/* Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected && DOCUMENT_REQUEST_TYPES.find((t) => t.id === selected.type)?.label}
        subtitle={selected && `Ref ${selected.referenceCode} · ${selected.studentName}`}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setReceiptOpen(true)}>
              <Icon name="print" size={14} /> Print Receipt
            </button>
            {selected?.status !== 'RELEASED' && (
              <button className="btn-primary" onClick={() => { addToast({ title: 'Status updated', description: 'Request marked as Released.' }); setSelected(null) }}>
                <Icon name="check" size={14} /> Mark as Released
              </button>
            )}
          </>
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-lg border border-ink-100 bg-paper-100">
              <div className="w-20 h-20 p-1 rounded-md border border-ink-200 bg-paper-50">
                <QRCode code={selected.referenceCode} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">Reference Code</p>
                <p className="font-mono text-xl text-ink-900 font-semibold tracking-tight mt-0.5">{selected.referenceCode}</p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge type="document" value={selected.status} />
                  <span className="text-[11px] text-ink-400">Expected by {formatDate(selected.estimatedRelease)}</span>
                </div>
              </div>
            </div>

            {/* Status timeline */}
            <div>
              <h3 className="section-title mb-3">Processing Timeline</h3>
              <ol className="relative pl-5">
                <span className="absolute left-[7px] top-1 bottom-1 w-px bg-ink-100" />
                {['PENDING', 'PROCESSING', 'READY', 'RELEASED'].map((status, i) => {
                  const currentIdx = ['PENDING', 'PROCESSING', 'READY', 'RELEASED'].indexOf(selected.status)
                  const done = i <= currentIdx
                  const isActive = i === currentIdx
                  return (
                    <li key={status} className="relative mb-4 last:mb-0">
                      <span className={`absolute -left-5 top-1.5 w-3 h-3 rounded-full ${done ? 'bg-ochre-400' : 'bg-paper-200'} ${isActive ? 'ring-4 ring-ochre-100' : ''}`} />
                      <p className={`text-[13px] ${done ? 'text-ink-900 font-medium' : 'text-ink-400'}`}>
                        {DOCUMENT_STATUSES.find((s) => s.id === status)?.label}
                      </p>
                      {isActive && <p className="text-[11px] text-ink-400 mt-0.5 font-mono">In progress</p>}
                    </li>
                  )
                })}
              </ol>
            </div>

            <div>
              <h3 className="section-title mb-3">Request Details</h3>
              <dl className="grid grid-cols-2 gap-4 text-[13px]">
                <div><dt className="text-ink-400">Purpose</dt><dd className="text-ink-800">{selected.purpose}</dd></div>
                <div><dt className="text-ink-400">Copies</dt><dd className="font-mono text-ink-800">{selected.copies}</dd></div>
                <div><dt className="text-ink-400">Fee</dt><dd className="font-mono text-ink-800">{formatCurrency(selected.fee)}</dd></div>
                <div><dt className="text-ink-400">Requested by</dt><dd className="text-ink-700">{selected.requestedBy}</dd></div>
                <div><dt className="text-ink-400">Requested on</dt><dd className="text-ink-700">{formatDate(selected.requestedAt)}</dd></div>
                <div><dt className="text-ink-400">Estimated release</dt><dd className="text-ink-700">{formatDate(selected.estimatedRelease)}</dd></div>
              </dl>
            </div>
          </div>
        )}
      </Drawer>

      {/* Receipt */}
      <Modal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        title="Document Request Receipt"
        size="sm"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setReceiptOpen(false)}>Close</button>
            <button className="btn-primary"><Icon name="print" size={14} /> Print Receipt</button>
          </>
        }
      >
        {selected && (
          <div className="bg-paper-100 p-5 rounded-md border border-dashed border-ink-200 font-mono text-[11.5px]">
            <div className="text-center pb-3 border-b border-dashed border-ink-200">
              <p className="text-[15px] font-semibold text-ink-900 not-italic tracking-tight">Ava Solutions PH</p>
              <p className="text-ink-500 text-[10px] uppercase tracking-widest mt-0.5">Registrar's Office · Claim Stub</p>
            </div>
            <div className="pt-3 space-y-1.5">
              <div className="flex justify-between"><span className="text-ink-500">Ref</span><span className="text-ink-900 font-semibold">{selected.referenceCode}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Student</span><span className="text-ink-800">{selected.studentName}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Document</span><span className="text-ink-800">{DOCUMENT_REQUEST_TYPES.find((t) => t.id === selected.type)?.label}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Copies</span><span className="text-ink-800">{selected.copies}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">Fee</span><span className="text-ink-800">{formatCurrency(selected.fee)}</span></div>
              <div className="flex justify-between"><span className="text-ink-500">ETA</span><span className="text-ink-800">{formatDate(selected.estimatedRelease)}</span></div>
            </div>
            <div className="mt-3 pt-3 border-t border-dashed border-ink-200 flex justify-center">
              <div className="w-24 h-24 p-1 bg-paper-50 border border-ink-200 rounded-md"><QRCode code={selected.referenceCode} /></div>
            </div>
            <p className="text-center text-[10px] text-ink-500 mt-3">Present this stub upon claiming · Valid ID required</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
