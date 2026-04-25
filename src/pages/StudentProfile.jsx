import { useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { students, grades as allGrades } from '../data/mock.js'
import { GRADE_LEVELS } from '../data/constants.js'
import { PageHeader, Breadcrumbs } from '../components/ui/Misc.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import Icon from '../components/ui/Icon.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import { formatDate } from '../utils/formatters.js'
import { ConfirmDialog } from '../components/ui/Modal.jsx'

const TABS = [
  { id: 'basic', label: 'Basic Information' },
  { id: 'guardian', label: 'Parent / Guardian' },
  { id: 'academic', label: 'Academic' },
  { id: 'documents', label: 'Documents' },
  { id: 'history', label: 'Enrollment History' },
]

function InfoRow({ label, value, wide }) {
  return (
    <div className={wide ? 'md:col-span-2' : ''}>
      <dt className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{label}</dt>
      <dd className="text-[14px] text-ink-800 mt-1">{value || <span className="text-ink-300">—</span>}</dd>
    </div>
  )
}

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('basic')
  const [confirm, setConfirm] = useState(false)
  const student = students.find((s) => s.id === id)

  const subjectGrades = useMemo(() => allGrades.filter((g) => g.studentId === id), [id])

  if (!student) {
    return (
      <div className="max-w-[960px] mx-auto text-center py-20">
        <p className="font-display text-2xl text-ink-900">Student record not found</p>
        <p className="text-ink-500 mt-2">The record ID you're looking for may have been archived.</p>
        <Link to="/students" className="btn-primary mt-4">
          <Icon name="arrowRight" size={14} /> Back to Student Records
        </Link>
      </div>
    )
  }

  const gl = GRADE_LEVELS.find((g) => g.id === student.gradeLevelId)

  return (
    <div className="max-w-[1280px] mx-auto">
      <div className="mb-4">
        <Breadcrumbs items={[{ label: 'Home', to: '/dashboard' }, { label: 'Students', to: '/students' }, { label: student.fullName }]} />
      </div>

      {/* Profile header */}
      <div className="card p-6 mb-6 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-ochre-400/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-start gap-5">
          <Avatar name={student.fullName} size="xl" tone={student.gender === 'M' ? 'ink' : 'ochre'} className="w-24 h-24 text-xl" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-0">
                <h1 className="font-display text-[28px] font-semibold tracking-tight text-ink-900 leading-tight">{student.fullName}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-500">
                  <span className="font-mono">{student.id}</span>
                  <span className="w-1 h-1 rounded-full bg-ink-300" />
                  <span>LRN <span className="font-mono">{student.lrn}</span></span>
                  <span className="w-1 h-1 rounded-full bg-ink-300" />
                  <span>{gl?.label} · {student.sectionId?.replace('SEC-', '')}</span>
                </div>
              </div>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <StatusBadge type="student" value={student.status} />
                <Badge tone="outline">{gl?.department}</Badge>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3 text-[13px]">
              {[
                { label: 'Gender', value: student.gender === 'M' ? 'Male' : 'Female', icon: 'user' },
                { label: 'Birthday', value: formatDate(student.birthday), icon: 'calendar' },
                { label: 'Contact', value: student.contact.phone, icon: 'phone' },
                { label: 'Guardian', value: student.guardian[student.guardian.primaryContact].name.split(' ').slice(-2).join(' '), icon: 'users' },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-paper-200 text-ink-400 grid place-items-center shrink-0">
                    <Icon name={f.icon} size={13} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10.5px] uppercase tracking-wider text-ink-400 font-semibold">{f.label}</p>
                    <p className="text-[13px] text-ink-800 truncate">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex md:flex-col gap-2 md:w-[180px] shrink-0">
            <Link to={`/students/${student.id}/sf10`} className="btn-primary w-full">
              <Icon name="documents" size={14} /> Open SF10
            </Link>
            <button className="btn-secondary w-full"><Icon name="edit" size={14} /> Edit Record</button>
            <button className="btn-secondary w-full"><Icon name="print" size={14} /> Print Profile</button>
            <button className="btn-secondary w-full text-brick-500 hover:text-brick-500" onClick={() => setConfirm(true)}>
              <Icon name="archive" size={14} /> Archive
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onChange={setTab} items={TABS} className="mb-6" />

      {tab === 'basic' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader title="Data Profile" subtitle="Complete identification record (NPS Data Profile sheet)" />
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InfoRow label="Student ID" value={student.id} />
              <InfoRow label="LRN" value={student.lrn} />
              <InfoRow label="Year Enrolled" value={student.yearEnrolled} />
              <InfoRow label="Date of Admission" value={formatDate(student.dateOfAdmission)} />
              <InfoRow label="Family Name" value={student.lastName} />
              <InfoRow label="First Name" value={student.firstName} />
              <InfoRow label="Middle Name" value={student.middleName} />
              <InfoRow label="Name Extension" value={student.nameExtension || '—'} />
              <InfoRow label="Sex / Gender" value={student.gender === 'M' ? 'Male' : 'Female'} />
              <InfoRow label="Nationality" value={student.nationality} />
              <InfoRow label="Religion" value={student.religion} />
              <InfoRow label="Date of Birth" value={formatDate(student.birthday)} />
              <InfoRow label="Place of Birth" value={student.birthplace} />
              <InfoRow label="Date of Baptism" value={student.baptism ? formatDate(student.baptism.date) : '—'} />
              <InfoRow label="Place of Baptism" value={student.baptism?.place} wide />
              <InfoRow
                label="Home Address"
                wide
                value={`${student.address.street}, Brgy. ${student.address.barangay}, ${student.address.city}, ${student.address.province} ${student.address.zip}`}
              />
            </dl>
          </Card>
          <div className="space-y-4">
            <Card>
              <CardHeader title="Contact / CP Number" />
              <div className="space-y-3 text-[13px]">
                <div className="flex items-center gap-2.5"><Icon name="phone" size={14} className="text-ink-400" /> <span className="font-mono text-ink-700">{student.contact.phone}</span></div>
                <div className="flex items-center gap-2.5"><Icon name="mail" size={14} className="text-ink-400" /> <span className="text-ink-700 truncate">{student.contact.email}</span></div>
                <div className="flex items-center gap-2.5"><Icon name="user" size={14} className="text-ink-400" /> <span className="text-ink-700 truncate">FB: {student.messengerId}</span></div>
              </div>
            </Card>
            <Card>
              <CardHeader title="Emergency Contact" />
              <p className="font-medium text-ink-800">{student.guardian.emergencyContact.name}</p>
              <p className="text-[12.5px] text-ink-500">{student.guardian.emergencyContact.relationship}</p>
              <p className="font-mono text-[12.5px] text-ink-600 mt-1">{student.guardian.emergencyContact.phone}</p>
            </Card>
            <Card>
              <CardHeader title="Quick Links" />
              <div className="space-y-2">
                <Link to={`/students/${student.id}/sf10`} className="btn-secondary w-full"><Icon name="documents" size={14} /> View SF10</Link>
                <Link to={`/class-records/report-card?student=${student.id}`} className="btn-secondary w-full"><Icon name="grades" size={14} /> Report Card (F138)</Link>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'guardian' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {['father', 'mother'].map((p) => (
            <Card key={p}>
              <CardHeader
                title={p === 'father' ? "Father's Information" : "Mother's Information (Maiden)"}
                action={student.guardian.primaryContact === p && <Badge tone="primary" dot>Primary</Badge>}
              />
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InfoRow label="Full Name" value={student.guardian[p].name} wide />
                {p === 'mother' && <InfoRow label="Maiden Name" value={student.guardian.mother.maidenName} wide />}
                <InfoRow label="Occupation / Work" value={student.guardian[p].occupation} />
                <InfoRow label="Educational Attainment" value={student.guardian[p].education} />
                <InfoRow label="Phone" value={student.guardian[p].phone} />
                <InfoRow label="Messenger" value={student.guardian[p].messenger} />
                <InfoRow label="Email" value={student.guardian[p].email} wide />
              </dl>
            </Card>
          ))}
        </div>
      )}

      {tab === 'academic' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader title="Current Enrollment" />
              <dl className="space-y-3 text-[13px]">
                <div><dt className="text-ink-400">School Year</dt><dd className="font-medium text-ink-800 mt-0.5">{student.schoolYearId.replace('SY-', 'SY ')}</dd></div>
                <div><dt className="text-ink-400">Grade Level</dt><dd className="font-medium text-ink-800 mt-0.5">{gl?.label} — {gl?.department}</dd></div>
                <div><dt className="text-ink-400">Section</dt><dd className="font-medium text-ink-800 mt-0.5">{student.sectionId?.replace('SEC-', '')}</dd></div>
                <div><dt className="text-ink-400">Enrolled on</dt><dd className="font-medium text-ink-800 mt-0.5">{formatDate(student.enrolledAt)}</dd></div>
              </dl>
            </Card>
            <Card>
              <CardHeader title="Previous Academic" />
              <dl className="space-y-3 text-[13px]">
                <div><dt className="text-ink-400">Previous School</dt><dd className="font-medium text-ink-800 mt-0.5">{student.academic.previousSchool}</dd></div>
                <div><dt className="text-ink-400">Previous GWA</dt><dd className="font-display text-2xl text-ink-900 mt-0.5">{student.academic.previousGwa}</dd></div>
                <div><dt className="text-ink-400">Honors</dt><dd className="mt-0.5">{student.academic.honors ? <Badge tone="warn">{student.academic.honors}</Badge> : <span className="text-ink-300 text-[13px]">None</span>}</dd></div>
              </dl>
            </Card>
            <Card>
              <CardHeader title="This SY's Final Standing" />
              <div className="relative">
                <p className="font-display text-[44px] text-ink-900 font-semibold leading-none tabular-nums">
                  {Math.round(subjectGrades.reduce((a, b) => a + b.final, 0) / Math.max(1, subjectGrades.length))}
                </p>
                <p className="text-[12px] text-ink-400 mt-1">Average across {subjectGrades.length} subjects</p>
                <div className="mt-4 pt-3 border-t border-ink-100 flex items-center gap-2 text-[11.5px] text-ink-500">
                  <Icon name="sparkle" size={12} className="text-ochre-500" /> Based on submitted quarterly grades
                </div>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Subject Grades — This School Year" subtitle="Quarterly grades and computed final" action={<button className="btn-secondary"><Icon name="print" size={14} /> Form 138</button>} />
            <div className="overflow-x-auto -mx-5">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-y border-ink-100">
                    <th className="table-head">Subject</th>
                    <th className="table-head text-center">1st</th>
                    <th className="table-head text-center">2nd</th>
                    <th className="table-head text-center">3rd</th>
                    <th className="table-head text-center">4th</th>
                    <th className="table-head text-center">Final</th>
                    <th className="table-head">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectGrades.map((g) => (
                    <tr key={g.subject} className="border-b border-ink-100 last:border-b-0">
                      <td className="table-cell font-medium text-ink-800">{g.subject}</td>
                      <td className="table-cell text-center font-mono tabular-nums">{g.q1}</td>
                      <td className="table-cell text-center font-mono tabular-nums">{g.q2}</td>
                      <td className="table-cell text-center font-mono tabular-nums">{g.q3}</td>
                      <td className="table-cell text-center font-mono tabular-nums">{g.q4}</td>
                      <td className="table-cell text-center font-mono tabular-nums font-semibold text-ink-900">{g.final}</td>
                      <td className="table-cell"><Badge tone={g.final >= 75 ? 'success' : 'danger'}>{g.remarks}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'documents' && (
        <Card>
          <CardHeader title="Submitted Requirements" subtitle="Documents currently on file" action={<button className="btn-secondary"><Icon name="upload" size={14} /> Upload</button>} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { key: 'psa', label: 'PSA Birth Certificate', required: true },
              { key: 'form137', label: 'Form 137 (Permanent Record)', required: true },
              { key: 'form138', label: 'Form 138 (Report Card)', required: true },
              { key: 'goodMoral', label: 'Certificate of Good Moral', required: true },
              { key: 'idPhoto', label: '2x2 ID Photo (4 copies)', required: true },
              { key: 'medical', label: 'Medical Clearance', required: false },
            ].map((d) => {
              const has = student.documents[d.key]
              return (
                <div key={d.key} className={`flex items-center gap-3 p-3 rounded-lg border ${has ? 'border-ink-100' : 'border-brick-200 bg-brick-50/30'}`}>
                  <div className={`w-9 h-9 rounded-md grid place-items-center ${has ? 'bg-sage-50 text-sage-500' : 'bg-brick-100 text-brick-400'}`}>
                    <Icon name={has ? 'check' : 'alert'} size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-ink-800">{d.label}</p>
                    <p className="text-[11px] text-ink-400">
                      {has ? `On file — uploaded ${formatDate(student.enrolledAt)}` : 'Not yet submitted'}
                    </p>
                  </div>
                  {d.required && !has && <Badge tone="danger">Required</Badge>}
                  <button className="btn-ghost px-2 py-1"><Icon name="moreH" size={14} /></button>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <CardHeader title="Enrollment History" subtitle="Past school years and progression" />
          <ol className="relative pl-5">
            <span className="absolute left-[7px] top-1 bottom-1 w-px bg-ink-100" />
            {[
              { schoolYear: 'SY 2025–2026', gradeLevel: gl?.label, section: student.sectionId?.replace('SEC-', ''), status: 'Currently Enrolled', tone: 'primary' },
              ...student.history.map((h) => ({ ...h, tone: 'neutral', schoolYear: h.schoolYear.replace('SY-', 'SY ') })),
            ].map((h, i) => (
              <li key={i} className="relative mb-6 last:mb-0">
                <span className={`absolute -left-5 top-1.5 w-3 h-3 rounded-full ${h.tone === 'primary' ? 'bg-ochre-400 ring-4 ring-ochre-100' : 'bg-ink-200 ring-4 ring-paper-200'}`} />
                <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-400">{h.schoolYear}</p>
                <p className="text-[15px] font-display text-ink-900 mt-0.5">{h.gradeLevel} · {h.section}</p>
                <Badge tone={h.tone === 'primary' ? 'primary' : 'outline'} className="mt-1.5">{h.status}</Badge>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => navigate('/students')}
        title="Archive this record?"
        description={`${student.fullName}'s record will be moved to the archive. You can restore it later from the archive view.`}
        confirmLabel="Archive record"
      />
    </div>
  )
}
