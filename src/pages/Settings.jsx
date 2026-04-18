import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import { Input, Toggle } from '../components/ui/Input.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import Icon from '../components/ui/Icon.jsx'
import { Avatar } from '../components/ui/Misc.jsx'
import Badge from '../components/ui/Badge.jsx'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'institution', label: 'Institution' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'roles', label: 'Roles & Access' },
  { id: 'appearance', label: 'Appearance' },
]

export default function Settings() {
  const { user } = useAuth()
  const [tab, setTab] = useState('profile')

  return (
    <div className="max-w-[1200px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Settings' }]}
        title="Settings"
        subtitle="Manage your profile, institution, and preferences for the registrar suite."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[220px,1fr] gap-6">
        <aside>
          <nav className="space-y-0.5 lg:sticky lg:top-20">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full text-left nav-link ${tab === t.id ? 'active' : ''}`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          {tab === 'profile' && (
            <Card>
              <CardHeader title="Profile Information" subtitle="How you appear in the registrar system" />
              <div className="flex items-start gap-5 mb-6 pb-6 border-b border-ink-100">
                <Avatar name={user?.name} size="xl" className="w-20 h-20 text-xl" />
                <div>
                  <p className="font-display text-lg text-ink-900">{user?.name}</p>
                  <p className="text-[13px] text-ink-500">{user?.title}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button className="btn-secondary"><Icon name="upload" size={13} /> Upload photo</button>
                    <button className="btn-ghost text-brick-500"><Icon name="trash" size={13} /> Remove</button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Full Name" defaultValue={user?.name} />
                <Input label="Email" defaultValue={user?.email} />
                <Input label="Title" defaultValue={user?.title} />
                <Input label="Phone" placeholder="+63 9XX XXX XXXX" />
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button className="btn-secondary">Cancel</button>
                <button className="btn-primary"><Icon name="check" size={13} /> Save Changes</button>
              </div>
            </Card>
          )}

          {tab === 'institution' && (
            <Card>
              <CardHeader title="Institution Details" subtitle="Registrar branding and contact information" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="School Name" defaultValue="Ava Solutions PH" />
                <Input label="DepEd School ID" defaultValue="136075" />
                <Input label="Contact Number" defaultValue="+63 (02) 8000-0000" />
                <Input label="Registrar Email" defaultValue="registrar@avasolutions.ph" />
                <Input label="Address" defaultValue="123 Aurora Boulevard, Quezon City" className="md:col-span-2" />
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button className="btn-secondary">Cancel</button>
                <button className="btn-primary"><Icon name="check" size={13} /> Save</button>
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card>
              <CardHeader title="Notification Preferences" subtitle="How you want to be informed" />
              <ul className="divide-y divide-ink-100 -mx-5">
                {[
                  { label: 'New enrollment applications', description: 'Notify me when a new application is submitted', default: true },
                  { label: 'Document request updates', description: 'Status changes to any request you process', default: true },
                  { label: 'Attendance alerts', description: 'Frequent absences flagged by the system', default: false },
                  { label: 'Grade submission reminders', description: 'Remind me before quarterly deadlines', default: true },
                  { label: 'School year closure', description: 'Alerts before SY transitions', default: true },
                ].map((n, i) => (
                  <li key={i} className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13.5px] font-medium text-ink-800">{n.label}</p>
                      <p className="text-[12px] text-ink-500">{n.description}</p>
                    </div>
                    <Toggle checked={n.default} onChange={() => {}} />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {tab === 'roles' && (
            <Card>
              <CardHeader title="Access" subtitle="Modules available to the Registrar role" />
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-ink-100">
                      <th className="py-3 pr-4 text-left text-[11px] uppercase tracking-wider font-semibold text-ink-400">Module</th>
                      <th className="py-3 px-2 text-center text-[11px] uppercase tracking-wider font-semibold text-ink-400">Registrar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      'Dashboard',
                      'Students',
                      'Enrollment',
                      'Sections',
                      'Grades',
                      'Attendance',
                      'Document Requests',
                      'School Years',
                      'Reports',
                      'Settings',
                    ].map((name, i) => (
                      <tr key={i} className="border-b border-ink-100 last:border-b-0">
                        <td className="py-3 pr-4 text-ink-900 font-medium">{name}</td>
                        <td className="py-3 px-2 text-center">
                          <Icon name="check" size={14} className="inline text-sage-500" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[12px] text-ink-400 flex items-center gap-1.5">
                <Icon name="info" size={12} /> Additional roles can be introduced once backend integration is live.
              </p>
            </Card>
          )}

          {tab === 'appearance' && (
            <Card>
              <CardHeader title="Appearance" subtitle="Customize the look of your registrar suite" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { label: 'Paper', value: 'light', active: true },
                  { label: 'Ink', value: 'dark', active: false },
                  { label: 'Auto', value: 'auto', active: false },
                ].map((t) => (
                  <button key={t.value} className={`p-4 rounded-lg border-2 transition-all ${t.active ? 'border-ochre-400 ring-4 ring-ochre-100' : 'border-ink-100 hover:border-ink-200'}`}>
                    <div className={`h-16 rounded-md mb-3 ${t.value === 'light' ? 'bg-paper-100 border border-ink-200' : t.value === 'dark' ? 'bg-ink-900' : 'bg-gradient-to-br from-paper-100 to-ink-900'}`} />
                    <p className="font-medium text-ink-800">{t.label}</p>
                    {t.active && <Badge tone="success" className="mt-1" dot>Active</Badge>}
                  </button>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-ink-100">
                <p className="label mb-3">Density</p>
                <div className="inline-flex border border-ink-100 rounded-md p-0.5">
                  <button className="px-3 h-8 rounded text-[12.5px] bg-ink-800 text-paper-50">Comfortable</button>
                  <button className="px-3 h-8 rounded text-[12.5px] text-ink-500">Compact</button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
