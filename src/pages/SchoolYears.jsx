import { useState } from 'react'
import { SCHOOL_YEARS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import Icon from '../components/ui/Icon.jsx'
import { cn } from '../utils/cn.js'
import { useApp } from '../contexts/AppContext.jsx'
import { ConfirmDialog } from '../components/ui/Modal.jsx'
import Modal from '../components/ui/Modal.jsx'
import { Input } from '../components/ui/Input.jsx'

export default function SchoolYears() {
  const { activeSchoolYear, setActiveSchoolYear, addToast } = useApp()
  const [confirm, setConfirm] = useState(null)
  const [open, setOpen] = useState(false)

  const setActive = (sy) => {
    setActiveSchoolYear(sy)
    addToast({ title: `Switched to ${sy.label}`, description: 'All records are now scoped to this school year.' })
  }

  return (
    <div className="max-w-[1200px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'School Years' }]}
        title="School Year Management"
        subtitle="Manage active and archived school years. Only one school year can be active at a time."
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" size={14} /> New School Year</button>}
      />

      {/* Active SY hero */}
      <div className="card p-6 mb-6 bg-ink-900 text-paper-100 border-ink-900 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-ochre-400/15 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
             style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '3px 3px' }} />
        <div className="relative flex flex-wrap items-center gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ochre-300 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-ochre-400 animate-pulse" /> Active School Year
            </div>
            <h2 className="font-display text-[44px] font-semibold tracking-tight mt-2 leading-none">{activeSchoolYear.label}</h2>
            <p className="text-[13px] text-paper-300/70 mt-2 font-mono">
              {new Date(activeSchoolYear.start).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })} → {new Date(activeSchoolYear.end).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-6 text-[13px]">
            {[
              { label: 'Students', value: 184 },
              { label: 'Sections', value: 46 },
              { label: 'Enrollments', value: 212 },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-3xl text-ochre-300 tabular-nums">{s.value}</p>
                <p className="text-[10.5px] uppercase tracking-wider text-paper-300/60 mt-0.5 font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCHOOL_YEARS.map((sy) => {
          const isActive = sy.id === activeSchoolYear.id
          return (
            <Card key={sy.id} className={cn('relative overflow-hidden transition-all hover:shadow-card-hover', isActive && 'border-ochre-400 ring-1 ring-ochre-200')}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[20px] text-ink-900 font-semibold">{sy.label}</h3>
                    {isActive && <Badge tone="success" dot>Active</Badge>}
                    {sy.archived && <Badge tone="muted">Archived</Badge>}
                  </div>
                  <p className="text-[12.5px] text-ink-500 mt-1 font-mono">
                    {new Date(sy.start).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })} → {new Date(sy.end).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl text-ink-800 tabular-nums">{180 - SCHOOL_YEARS.indexOf(sy) * 20}</p>
                  <p className="text-[10.5px] uppercase tracking-wider text-ink-400 font-semibold">Records</p>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-ink-100 flex items-center gap-2">
                {!isActive && (
                  <button className="btn-secondary" onClick={() => setActive(sy)}>
                    <Icon name="play" size={13} /> Set Active
                  </button>
                )}
                {isActive && (
                  <button className="btn-secondary" disabled>
                    <Icon name="check" size={13} /> Currently Active
                  </button>
                )}
                <button className="btn-ghost"><Icon name="eye" size={13} /> View Records</button>
                {!isActive && !sy.archived && (
                  <button className="btn-ghost ml-auto text-brick-500" onClick={() => setConfirm(sy)}>
                    <Icon name="archive" size={13} /> Archive
                  </button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => addToast({ title: `${confirm.label} archived`, description: 'Records are read-only and hidden from active views.' })}
        title={`Archive ${confirm?.label}?`}
        description="Once archived, this school year's records will be read-only and hidden from active dashboards. You can restore it later."
        confirmLabel="Archive School Year"
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create new school year"
        size="md"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => { addToast({ title: 'School year created', description: 'You can now schedule enrollment windows.' }); setOpen(false) }}>
              <Icon name="plus" size={14} /> Create
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="School Year Label" placeholder="e.g. SY 2026–2027" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" />
            <Input label="End Date" type="date" />
          </div>
        </div>
      </Modal>
    </div>
  )
}
