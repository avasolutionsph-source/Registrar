import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Input, Select, Textarea, Checkbox } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import { cn } from '../utils/cn.js'
import { useApp } from '../contexts/AppContext.jsx'

const STEPS = [
  { id: 1, label: 'Student', sub: 'Basic info' },
  { id: 2, label: 'Guardian', sub: 'Parents & contacts' },
  { id: 3, label: 'Previous School', sub: 'Academic background' },
  { id: 4, label: 'Requirements', sub: 'Documents checklist' },
  { id: 5, label: 'Review', sub: 'Confirm & submit' },
]

const REQUIREMENTS = [
  { key: 'psa', label: 'PSA Birth Certificate', required: true, note: 'Original copy, not more than 1 year old' },
  { key: 'form137', label: 'Form 137 (Permanent Record)', required: true, note: 'From previous school' },
  { key: 'form138', label: 'Form 138 (Report Card)', required: true, note: 'Last school year' },
  { key: 'goodMoral', label: 'Certificate of Good Moral', required: true, note: 'Issued by previous school' },
  { key: 'idPhoto', label: '2x2 ID Photo', required: true, note: 'Four (4) recent copies with white background' },
  { key: 'medical', label: 'Medical Clearance', required: false, note: 'Optional for returning students' },
  { key: 'baptismal', label: 'Baptismal / Confirmation Certificate', required: false, note: 'If applicable' },
]

function Stepper({ current, onClick }) {
  return (
    <div className="flex items-stretch gap-0">
      {STEPS.map((s, i) => {
        const active = current === s.id
        const done = current > s.id
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onClick?.(s.id)}
            className={cn(
              'flex-1 text-left relative group px-4 py-3 border-t-2 transition-colors',
              active ? 'border-ochre-400' : done ? 'border-ink-800' : 'border-ink-100',
            )}
          >
            <div className="flex items-center gap-2">
              <span className={cn(
                'w-6 h-6 rounded-full grid place-items-center text-[11px] font-semibold font-mono',
                active ? 'bg-ochre-400 text-ink-900' : done ? 'bg-ink-800 text-paper-50' : 'bg-paper-200 text-ink-400',
              )}>
                {done ? <Icon name="check" size={12} /> : s.id}
              </span>
              <div>
                <p className={cn('text-[12.5px] font-medium', active || done ? 'text-ink-900' : 'text-ink-500')}>{s.label}</p>
                <p className="text-[11px] text-ink-400">{s.sub}</p>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

export default function Enrollment() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState({
    type: 'New',
    gradeLevelId: '',
    firstName: '', middleName: '', lastName: '', gender: 'M',
    birthday: '', birthplace: '', address: '', barangay: '', city: '', province: 'Metro Manila', zip: '',
    lrn: '', religion: '',
    fatherName: '', fatherOccupation: '', fatherPhone: '', fatherEmail: '',
    motherName: '', motherOccupation: '', motherPhone: '', motherEmail: '',
    previousSchool: '', previousGwa: '', lastGradeCompleted: '', reasonForTransfer: '',
    requirements: {},
    confirm: false,
  })
  const { addToast } = useApp()
  const navigate = useNavigate()

  const update = (patch) => setData((d) => ({ ...d, ...patch }))
  const updateReq = (key, v) => setData((d) => ({ ...d, requirements: { ...d.requirements, [key]: v } }))

  const submit = () => {
    addToast({ title: 'Application submitted', description: 'Reference code APP-2026-1052 · Registrar will review within 2 days.' })
    navigate('/enrollment/applications')
  }

  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Enrollment', to: '/enrollment/applications' }, { label: 'New Application' }]}
        title="New Enrollment Application"
        subtitle="Complete each step below to submit a new student enrollment. Fields marked with * are required."
        actions={<button className="btn-secondary" onClick={() => navigate('/enrollment/applications')}>Cancel</button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,320px] gap-6">
        <div className="min-w-0">
          <div className="card p-0 mb-6 overflow-hidden">
            <Stepper current={step} onClick={setStep} />
          </div>

          <Card>
            {step === 1 && (
              <>
                <CardHeader title="Student Information" subtitle="Personal details about the student enrolling" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select label="Enrollment Type *" value={data.type} onChange={(e) => update({ type: e.target.value })}>
                    <option value="New">New Student</option>
                    <option value="Re-enrollment">Re-enrollment</option>
                    <option value="Transferee">Transferee</option>
                  </Select>
                  <Select label="Grade Level Applying For *" value={data.gradeLevelId} onChange={(e) => update({ gradeLevelId: e.target.value })}>
                    <option value="">Select grade level…</option>
                    {GRADE_LEVELS.map((g) => (
                      <option key={g.id} value={g.id}>{g.label} — {g.department}</option>
                    ))}
                  </Select>
                  <Input label="First Name *" value={data.firstName} onChange={(e) => update({ firstName: e.target.value })} placeholder="e.g. Sofia Isabella" />
                  <Input label="Middle Name" value={data.middleName} onChange={(e) => update({ middleName: e.target.value })} placeholder="e.g. Reyes" />
                  <Input label="Last Name *" value={data.lastName} onChange={(e) => update({ lastName: e.target.value })} placeholder="e.g. Santos" />
                  <Input label="LRN *" value={data.lrn} onChange={(e) => update({ lrn: e.target.value })} placeholder="12-digit Learner Reference Number" hint="If newly enrolled, leave blank — DepEd will assign one" />
                  <Select label="Gender *" value={data.gender} onChange={(e) => update({ gender: e.target.value })}>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </Select>
                  <Input label="Date of Birth *" type="date" value={data.birthday} onChange={(e) => update({ birthday: e.target.value })} />
                  <Input label="Place of Birth" value={data.birthplace} onChange={(e) => update({ birthplace: e.target.value })} placeholder="City, Province" />
                  <Input label="Religion" value={data.religion} onChange={(e) => update({ religion: e.target.value })} />
                  <div className="md:col-span-2">
                    <label className="label">Home Address *</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input placeholder="House No. / Street" value={data.address} onChange={(e) => update({ address: e.target.value })} />
                      <Input placeholder="Barangay" value={data.barangay} onChange={(e) => update({ barangay: e.target.value })} />
                      <Input placeholder="City / Municipality" value={data.city} onChange={(e) => update({ city: e.target.value })} />
                      <div className="grid grid-cols-2 gap-3">
                        <Input placeholder="Province" value={data.province} onChange={(e) => update({ province: e.target.value })} />
                        <Input placeholder="ZIP Code" value={data.zip} onChange={(e) => update({ zip: e.target.value })} />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <CardHeader title="Parent / Guardian Information" subtitle="Primary contacts and family background" />
                <div className="space-y-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-400 mb-3">Father's Details</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Full Name" value={data.fatherName} onChange={(e) => update({ fatherName: e.target.value })} placeholder="Juan Dela Cruz" />
                      <Input label="Occupation" value={data.fatherOccupation} onChange={(e) => update({ fatherOccupation: e.target.value })} />
                      <Input label="Mobile Number" value={data.fatherPhone} onChange={(e) => update({ fatherPhone: e.target.value })} placeholder="+63 9XX XXX XXXX" />
                      <Input label="Email" value={data.fatherEmail} onChange={(e) => update({ fatherEmail: e.target.value })} />
                    </div>
                  </div>
                  <div className="divider" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-400 mb-3">Mother's Details</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Full Name" value={data.motherName} onChange={(e) => update({ motherName: e.target.value })} placeholder="Maria Dela Cruz" />
                      <Input label="Occupation" value={data.motherOccupation} onChange={(e) => update({ motherOccupation: e.target.value })} />
                      <Input label="Mobile Number" value={data.motherPhone} onChange={(e) => update({ motherPhone: e.target.value })} />
                      <Input label="Email" value={data.motherEmail} onChange={(e) => update({ motherEmail: e.target.value })} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <CardHeader title="Previous School Information" subtitle="Academic background — skip if first-time enrollee" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Name of Previous School" value={data.previousSchool} onChange={(e) => update({ previousSchool: e.target.value })} placeholder="e.g. St. Catherine Academy" />
                  <Input label="Last Grade Level Completed" value={data.lastGradeCompleted} onChange={(e) => update({ lastGradeCompleted: e.target.value })} />
                  <Input label="General Weighted Average (GWA)" value={data.previousGwa} onChange={(e) => update({ previousGwa: e.target.value })} placeholder="e.g. 89.75" />
                  <Input label="School Year Last Attended" placeholder="e.g. SY 2024–2025" />
                  <Textarea className="md:col-span-2" label="Reason for Transfer / Additional Notes" rows={3} value={data.reasonForTransfer} onChange={(e) => update({ reasonForTransfer: e.target.value })} placeholder="Optional. Help the registrar contextualize the application." />
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <CardHeader
                  title="Requirements Checklist"
                  subtitle="Check each document you are submitting. Originals will be verified at the Registrar's Office."
                  action={<span className="chip bg-ochre-50 text-ochre-700 border-ochre-200"><Icon name="info" size={11} /> Upload later</span>}
                />
                <ul className="space-y-2">
                  {REQUIREMENTS.map((r) => (
                    <li key={r.key} className="flex items-start gap-3 p-3 rounded-lg border border-ink-100 hover:border-ink-200">
                      <Checkbox checked={!!data.requirements[r.key]} onChange={(e) => updateReq(r.key, e.target.checked)} className="mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[13.5px] font-medium text-ink-800">{r.label}</p>
                          {r.required && <span className="chip bg-brick-50 border-brick-200 text-brick-500 text-[10px]">Required</span>}
                        </div>
                        <p className="text-[12px] text-ink-400 mt-0.5">{r.note}</p>
                      </div>
                      <button className="btn-ghost h-8 px-2 text-[12px]">
                        <Icon name="upload" size={12} /> Attach
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {step === 5 && (
              <>
                <CardHeader title="Review & Submit" subtitle="Please confirm all details before submission" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
                  {[
                    ['Applicant', `${data.firstName || '—'} ${data.lastName || ''}`],
                    ['Grade Level', GRADE_LEVELS.find((g) => g.id === data.gradeLevelId)?.label || '—'],
                    ['Type', data.type],
                    ['LRN', data.lrn || 'To be assigned'],
                    ['Previous School', data.previousSchool || '—'],
                    ['Father', data.fatherName || '—'],
                    ['Mother', data.motherName || '—'],
                    ['Requirements Checked', `${Object.values(data.requirements).filter(Boolean).length} / ${REQUIREMENTS.length}`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-4 border-b border-ink-100 pb-2">
                      <dt className="text-ink-400">{k}</dt>
                      <dd className="text-ink-800 font-medium text-right">{v}</dd>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 rounded-lg bg-ochre-50 border border-ochre-200">
                  <Checkbox checked={data.confirm} onChange={(e) => update({ confirm: e.target.checked })} label="I confirm that all information provided is true and correct to the best of my knowledge." />
                </div>
              </>
            )}

            {/* Footer */}
            <div className="mt-6 pt-4 border-t border-ink-100 flex items-center justify-between">
              <button
                className="btn-secondary"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
              >
                <Icon name="chevronLeft" size={14} /> Previous
              </button>
              {step < 5 ? (
                <button className="btn-primary" onClick={() => setStep((s) => Math.min(5, s + 1))}>
                  Continue <Icon name="chevronRight" size={14} />
                </button>
              ) : (
                <button className="btn-accent" onClick={submit} disabled={!data.confirm}>
                  <Icon name="check" size={14} /> Submit Application
                </button>
              )}
            </div>
          </Card>
        </div>

        {/* Side rail */}
        <aside className="space-y-4">
          <Card className="!p-4">
            <p className="section-title mb-2">Progress</p>
            <div className="h-1.5 rounded-full bg-paper-200 overflow-hidden">
              <div className="h-full bg-ochre-400 transition-all" style={{ width: `${(step / STEPS.length) * 100}%` }} />
            </div>
            <p className="mt-2 text-[12px] text-ink-500">Step {step} of {STEPS.length}</p>
          </Card>
          <Card>
            <p className="section-title mb-2">Need help?</p>
            <p className="text-[13px] text-ink-600 leading-relaxed">
              Enrollment is processed within <span className="font-medium text-ink-900">2–3 business days</span>. You'll receive an SMS and email once your application status changes.
            </p>
            <div className="mt-4 pt-3 border-t border-ink-100 text-[12px] text-ink-500 space-y-1.5">
              <div className="flex items-center gap-2"><Icon name="phone" size={12} /> <span className="font-mono">(02) 8000-0000</span></div>
              <div className="flex items-center gap-2"><Icon name="mail" size={12} /> registrar@avasolutions.ph</div>
            </div>
          </Card>
          <Card className="bg-ink-900 text-paper-100 border-ink-900 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-ochre-400/15 blur-2xl" />
            <div className="relative">
              <p className="section-title text-paper-300/50 mb-2">Privacy notice</p>
              <p className="text-[12.5px] leading-relaxed text-paper-300/80">
                Personal data is processed in accordance with the <span className="text-ochre-300">Data Privacy Act of 2012 (RA 10173)</span>. Details are used solely for school administration purposes.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
