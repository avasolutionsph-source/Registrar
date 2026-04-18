import { useMemo } from 'react'
import { students, documentRequests, enrollmentApplications } from '../data/mock.js'
import { GRADE_LEVELS, DEPARTMENTS, DOCUMENT_REQUEST_TYPES } from '../data/constants.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { BarChart, DonutChart, HorizontalBar } from '../components/charts/Charts.jsx'
import Icon from '../components/ui/Icon.jsx'

const REPORT_CATALOG = [
  { id: 'enrollment-grade', label: 'Enrollment by Grade Level', description: 'Active students distributed across all grade levels and departments', icon: 'students', tone: 'primary' },
  { id: 'students-section', label: 'Students per Section', description: 'Headcount and capacity utilization across all sections', icon: 'sections', tone: 'neutral' },
  { id: 'gender-distribution', label: 'Male / Female Distribution', description: 'Gender breakdown across departments and grade levels', icon: 'users', tone: 'neutral' },
  { id: 'active-inactive', label: 'Active vs Inactive Students', description: 'Student status trends and transfer history', icon: 'shield', tone: 'neutral' },
  { id: 'document-requests', label: 'Document Request Summary', description: 'Request volume, processing times, and release rates', icon: 'documents', tone: 'neutral' },
  { id: 'enrollment-pipeline', label: 'Enrollment Pipeline', description: 'Applications across stages — Pending → Enrolled', icon: 'enrollment', tone: 'neutral' },
]

export default function Reports() {
  const byGrade = useMemo(() => GRADE_LEVELS.map((gl) => ({
    label: gl.label,
    short: gl.label.replace('Grade ', 'G').replace('Kindergarten', 'K').replace('Preschool', 'Pre'),
    value: students.filter((s) => s.gradeLevelId === gl.id && s.status === 'ACTIVE').length,
  })), [])

  const byDept = useMemo(() => DEPARTMENTS.map((d) => ({
    label: d,
    value: students.filter((s) => GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.department === d && s.status === 'ACTIVE').length,
  })), [])

  const genderByDept = useMemo(() => DEPARTMENTS.map((d) => {
    const inDept = students.filter((s) => GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.department === d)
    return {
      label: d,
      male: inDept.filter((s) => s.gender === 'M').length,
      female: inDept.filter((s) => s.gender === 'F').length,
    }
  }), [])

  const docByType = useMemo(() => DOCUMENT_REQUEST_TYPES.map((t) => ({
    label: t.label,
    value: documentRequests.filter((d) => d.type === t.id).length,
  })).sort((a, b) => b.value - a.value), [])

  const pipelineCounts = useMemo(() => ({
    PENDING: enrollmentApplications.filter((a) => a.status === 'PENDING').length,
    FOR_REVIEW: enrollmentApplications.filter((a) => a.status === 'FOR_REVIEW').length,
    APPROVED: enrollmentApplications.filter((a) => a.status === 'APPROVED').length,
    ENROLLED: enrollmentApplications.filter((a) => a.status === 'ENROLLED').length,
    REJECTED: enrollmentApplications.filter((a) => a.status === 'REJECTED').length,
  }), [])

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Reports' }]}
        title="Reports & Analytics"
        subtitle="Generate, view, and export registrar reports for administration and compliance."
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary"><Icon name="calendar" size={14} /> Date Range</button>
            <button className="btn-primary"><Icon name="download" size={14} /> Export Bundle</button>
          </div>
        }
      />

      {/* Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        {REPORT_CATALOG.map((r) => (
          <button key={r.id} className="group text-left card p-5 hover:shadow-card-hover hover:border-ink-200 transition-all">
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 rounded-lg grid place-items-center ${r.tone === 'primary' ? 'bg-ink-900 text-ochre-300' : 'bg-paper-200 text-ink-500 group-hover:text-ink-900'} transition-colors`}>
                <Icon name={r.icon} size={17} />
              </div>
              <Icon name="arrowRight" size={14} className="text-ink-300 group-hover:text-ink-700 transition-colors" />
            </div>
            <p className="font-display text-[16px] font-semibold text-ink-900 mt-4 leading-snug">{r.label}</p>
            <p className="text-[12.5px] text-ink-500 mt-1 leading-relaxed">{r.description}</p>
            <div className="mt-4 pt-3 border-t border-ink-100 flex items-center gap-2 text-[11px] text-ink-400">
              <Icon name="download" size={11} />
              <span>CSV · PDF · XLSX</span>
            </div>
          </button>
        ))}
      </div>

      {/* Visual reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader title="Enrollment by Grade Level" subtitle="Active students — current school year" action={<button className="btn-ghost"><Icon name="download" size={13} /></button>} />
          <BarChart data={byGrade} height={260} />
        </Card>
        <Card>
          <CardHeader title="By Department" />
          <DonutChart
            size={170}
            label={`${byDept.reduce((a, b) => a + b.value, 0)}`}
            sublabel="Total Active"
            segments={[
              { label: 'Early Years', value: byDept[0]?.value || 0, color: '#15130E' },
              { label: 'Elementary', value: byDept[1]?.value || 0, color: '#C9A961' },
              { label: 'Junior High', value: byDept[2]?.value || 0, color: '#688060' },
              { label: 'Senior High', value: byDept[3]?.value || 0, color: '#A9503B' },
            ]}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card>
          <CardHeader title="Gender Distribution per Department" />
          <div className="space-y-3">
            {genderByDept.map((g) => {
              const total = g.male + g.female || 1
              const mPct = (g.male / total) * 100
              return (
                <div key={g.label}>
                  <div className="flex justify-between text-[12.5px] mb-1.5">
                    <span className="text-ink-700 font-medium">{g.label}</span>
                    <span className="text-ink-400 font-mono tabular-nums text-[11.5px]">{g.male} M · {g.female} F</span>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden border border-ink-100">
                    <div className="bg-ink-800 transition-all" style={{ width: `${mPct}%` }} />
                    <div className="bg-ochre-400 transition-all" style={{ width: `${100 - mPct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Document Requests by Type" subtitle="This school year to date" />
          <HorizontalBar data={docByType} />
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Enrollment Pipeline" subtitle="Funnel across application statuses" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { key: 'PENDING', label: 'Pending', color: 'bg-ink-100' },
            { key: 'FOR_REVIEW', label: 'For Review', color: 'bg-sky-100' },
            { key: 'APPROVED', label: 'Approved', color: 'bg-sage-100' },
            { key: 'ENROLLED', label: 'Enrolled', color: 'bg-ochre-100' },
            { key: 'REJECTED', label: 'Rejected', color: 'bg-brick-100' },
          ].map((p) => (
            <div key={p.key} className="p-4 rounded-lg border border-ink-100 bg-paper-100 relative overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-1 ${p.color}`} />
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">{p.label}</p>
              <p className="font-display text-3xl text-ink-900 mt-1 tabular-nums">{pipelineCounts[p.key]}</p>
              <p className="text-[11px] text-ink-400 mt-1">Applications</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
