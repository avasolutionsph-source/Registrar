import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import {
  computeKpis,
  studentsPerGradeLevel,
  genderDistribution,
  enrollmentTrend,
  activities,
  enrollmentApplications,
  documentRequests,
} from '../data/mock.js'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { BarChart, LineChart, DonutChart, Sparkline } from '../components/charts/Charts.jsx'
import Icon from '../components/ui/Icon.jsx'
import { cn } from '../utils/cn.js'

const QUICK_ACTIONS = [
  { label: 'New Enrollment', to: '/enrollment', icon: 'enrollment' },
  { label: 'Search Student', to: '/students', icon: 'search' },
  { label: 'Request Document', to: '/documents', icon: 'documents' },
  { label: 'Generate Report', to: '/reports', icon: 'reports' },
]

function StatCard({ label, value, sub, icon, trend, sparkline }) {
  return (
    <div className="relative p-5 rounded-xl border border-ink-100 bg-white hover:border-ink-200 transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="w-9 h-9 rounded-lg grid place-items-center bg-ink-50 text-ink-500 group-hover:text-ink-900 transition-colors">
          <Icon name={icon} size={16} />
        </div>
        {trend !== undefined && (
          <span className={cn(
            'chip',
            trend > 0 ? 'bg-sage-50 text-sage-500 border-sage-100' : 'bg-ink-50 text-ink-500 border-ink-100',
          )}>
            <Icon name={trend > 0 ? 'arrowUp' : 'arrowDown'} size={10} />
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-5">
        <p className="text-[11px] uppercase tracking-wider font-medium text-ink-400">{label}</p>
        <p className="text-[32px] leading-none mt-1.5 font-semibold tracking-tight tabular-nums text-ink-900">
          {value}
        </p>
        {sub && <p className="text-[12px] mt-2 text-ink-500">{sub}</p>}
      </div>
      {sparkline && (
        <div className="mt-3 -mb-2">
          <Sparkline data={sparkline} color="#0A0A0A" height={28} width={'100%'} />
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const kpis = computeKpis()
  const gradeData = studentsPerGradeLevel()
  const trend = enrollmentTrend()
  const genders = genderDistribution()

  const pendingApps = enrollmentApplications.filter((a) => ['PENDING', 'FOR_REVIEW'].includes(a.status)).slice(0, 5)
  const recentDocs = documentRequests.slice(0, 5)

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={<>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}</>}
        subtitle="Here's how the registrar's office looks today."
        actions={
          <div className="flex items-center gap-2">
            <Link to="/reports" className="btn-secondary">
              <Icon name="download" size={14} />
              <span>Export</span>
            </Link>
            <Link to="/enrollment" className="btn-primary">
              <Icon name="plus" size={14} />
              <span>New Enrollment</span>
            </Link>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          label="Total Students"
          value={kpis.totalStudents}
          sub={`Across ${kpis.sectionCount} sections`}
          icon="students"
          trend={4}
          sparkline={[140, 148, 152, 160, 158, 168, 172, 176, 180, kpis.totalStudents]}
        />
        <StatCard
          label="New Enrollees"
          value={kpis.newEnrollees}
          sub="This school year"
          icon="sparkle"
          trend={12}
          sparkline={[3, 5, 8, 12, 10, 14, 18, 20, 22, kpis.newEnrollees]}
        />
        <StatCard
          label="Pending Approvals"
          value={kpis.pendingApprovals}
          sub="Enrollment applications"
          icon="enrollment"
          trend={-6}
        />
        <StatCard
          label="Document Requests"
          value={kpis.pendingDocs}
          sub="Awaiting release"
          icon="documents"
          trend={8}
        />
        <StatCard
          label="Sections"
          value={kpis.sectionCount}
          sub="Active, all grade levels"
          icon="sections"
        />
      </div>

      {/* Row 2: Enrollment trend + gender */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Enrollment trend"
            subtitle="Weekly enrollments across all grade levels"
            action={
              <div className="flex items-center gap-1">
                {['10w', '3m', 'SY'].map((t, i) => (
                  <button key={t} className={cn('px-2.5 h-7 text-[11.5px] rounded-md border font-medium', i === 0 ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-500 border-ink-200 hover:border-ink-300')}>
                    {t}
                  </button>
                ))}
              </div>
            }
          />
          <LineChart data={trend} height={220} />
          <div className="mt-5 pt-4 border-t border-ink-100 grid grid-cols-3 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-medium">Total this week</p>
              <p className="text-xl font-semibold text-ink-900 mt-1">{trend[trend.length - 1].value}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-medium">Peak week</p>
              <p className="text-xl font-semibold text-ink-900 mt-1">{Math.max(...trend.map((t) => t.value))}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-400 font-medium">Avg / week</p>
              <p className="text-xl font-semibold text-ink-900 mt-1">{Math.round(trend.reduce((a, b) => a + b.value, 0) / trend.length)}</p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Gender distribution" subtitle="Active student population" />
          <DonutChart
            size={180}
            label={`${genders.male + genders.female}`}
            sublabel="Total Active"
            segments={[
              { label: 'Male', value: genders.male, color: '#0A0A0A' },
              { label: 'Female', value: genders.female, color: '#A3A3A3' },
            ]}
          />
        </Card>
      </div>

      {/* Row 3: Students per grade level */}
      <Card className="mt-4">
        <CardHeader
          title="Students per grade level"
          subtitle="Active enrollment across all departments"
        />
        <div className="pt-2">
          <BarChart data={gradeData} height={260} accentIdx={gradeData.findIndex((g) => g.value === Math.max(...gradeData.map((x) => x.value)))} />
        </div>
      </Card>

      {/* Row 4: Activity + Quick actions + Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-4">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Pending approvals"
            subtitle="Review and approve enrollment applications"
            action={<Link to="/enrollment/applications" className="text-[12.5px] text-ink-500 hover:text-ink-900 flex items-center gap-1">View all <Icon name="arrowRight" size={12} /></Link>}
          />
          <ul className="divide-y divide-ink-100 -mx-5">
            {pendingApps.map((a) => (
              <li key={a.id} className="px-5 py-3 flex items-center gap-3 hover:bg-ink-50/60 transition-colors">
                <div className="w-9 h-9 rounded-full bg-ink-100 text-ink-600 grid place-items-center text-[11px] font-semibold">
                  {a.firstName[0]}{a.lastName[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-ink-900 truncate">{a.applicantName}</p>
                  <p className="text-[11.5px] text-ink-400 truncate">
                    <span className="font-mono">{a.id}</span> · {a.type} · LRN {a.lrn.slice(0, 4)}…{a.lrn.slice(-3)}
                  </p>
                </div>
                <StatusBadge type="enrollment" value={a.status} />
                <Icon name="chevronRight" size={14} className="text-ink-300" />
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardHeader title="Quick actions" />
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((a, i) => (
                <Link
                  key={i}
                  to={a.to}
                  className="flex flex-col items-start gap-2 p-3 rounded-lg border border-ink-100 hover:border-ink-300 bg-white transition-all text-ink-700 hover:text-ink-900"
                >
                  <div className="w-7 h-7 rounded-md grid place-items-center bg-ink-50 text-ink-500">
                    <Icon name={a.icon} size={14} />
                  </div>
                  <span className="text-[12.5px] font-medium">{a.label}</span>
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent activity" />
            <ul className="space-y-3">
              {activities.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-3 text-[12.5px]">
                  <div className="w-6 h-6 rounded-full grid place-items-center shrink-0 mt-0.5 bg-ink-50 text-ink-500">
                    <Icon name={a.type === 'enrollment' ? 'enrollment' : a.type === 'document' ? 'documents' : a.type === 'grade' ? 'grades' : a.type === 'attendance' ? 'attendance' : 'students'} size={11} />
                  </div>
                  <div className="min-w-0 flex-1 leading-snug">
                    <p className="text-ink-700">
                      <span className="font-medium text-ink-900">{a.actor}</span> {a.action} <span className="text-ink-500">— {a.target}</span>
                    </p>
                    <p className="text-[11px] text-ink-400 mt-0.5 font-mono">{a.at}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Row 5: Document requests tracker */}
      <Card className="mt-4">
        <CardHeader
          title="Document requests — latest"
          subtitle="Track and release student record requests"
          action={<Link to="/documents" className="text-[12.5px] text-ink-500 hover:text-ink-900 flex items-center gap-1">Open queue <Icon name="arrowRight" size={12} /></Link>}
        />
        <div className="overflow-x-auto -mx-5">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-y border-ink-100">
                <th className="table-head">Reference</th>
                <th className="table-head">Student</th>
                <th className="table-head">Document</th>
                <th className="table-head">ETA</th>
                <th className="table-head">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentDocs.map((d) => (
                <tr key={d.id} className="border-b border-ink-100 last:border-b-0 hover:bg-ink-50/60">
                  <td className="table-cell font-mono text-[12px]">{d.referenceCode}</td>
                  <td className="table-cell">{d.studentName}</td>
                  <td className="table-cell text-ink-500">{d.type.replace('_', ' ')}</td>
                  <td className="table-cell text-ink-500 font-mono text-[12px]">
                    {new Date(d.estimatedRelease).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                  </td>
                  <td className="table-cell"><StatusBadge type="document" value={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
