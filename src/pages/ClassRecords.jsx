import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'

const REPORTS = [
  { id: 'class-list',           title: 'Class List',                 description: 'Roster split by Boys / Girls, alphabetical.',         icon: 'users',     code: 'CR-01' },
  { id: 'class-form-1',         title: 'Class Form 1',               description: 'LRN, name, gender, birthday, parents, address.',     icon: 'documents', code: 'CR-02' },
  { id: 'pupils-directory',     title: "Pupils' Directory",          description: 'Names, address, contact — by section.',              icon: 'book',      code: 'CR-03' },
  { id: 'class-id-info',        title: 'Class ID Information',       description: 'For ID printing — name, address, contact.',          icon: 'id',        code: 'CR-04' },
  { id: 'parents-directory',    title: 'Parents Directory',          description: 'Parent names, contact, employment, education.',      icon: 'users',     code: 'CR-05' },
  { id: 'class-cardinals',      title: 'Class Cardinals',            description: 'Form Card / 137 / 138 credential tracker.',          icon: 'shield',    code: 'CR-06' },
  { id: 'report-card',          title: 'Report Card (Form 138)',     description: 'Per-student quarterly grade card.',                  icon: 'grades',    code: 'CR-07' },
  { id: 'class-ncae',           title: 'Class NCAE',                 description: 'NCAE scores per learning area (G9 / G10).',          icon: 'reports',   code: 'CR-08' },
  { id: 'esc-billing',          title: 'ESC Billing',                description: 'ESC subsidy subjects + LRN — JHS only.',             icon: 'documents', code: 'CR-09' },
  { id: 'new-enrollees',        title: 'New Enrollees',              description: 'Students new to the school this SY.',                icon: 'sparkle',   code: 'CR-10' },
  { id: 'honor-awards',         title: 'Honor Awards',               description: 'With Honors / High / Highest by section.',           icon: 'star',      code: 'CR-11' },
]

export default function ClassRecords() {
  return (
    <div className="max-w-[1280px] mx-auto">
      <PageHeader
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Class Records' }]}
        title="Class Records"
        subtitle="NPS forms and class-level reports — pick a report, then choose the school year, grade and section."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {REPORTS.map((r) => (
          <Link
            key={r.id}
            to={`/class-records/${r.id}`}
            className="group card p-5 hover:shadow-card-hover hover:border-ink-200 transition-all relative overflow-hidden"
          >
            <div className="absolute top-3 right-3 text-[10px] font-mono text-ink-300 uppercase tracking-wider">{r.code}</div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ink-50 grid place-items-center text-ink-700 group-hover:bg-ink-900 group-hover:text-white transition-colors">
                <Icon name={r.icon} size={18} />
              </div>
              <h3 className="font-display text-[16px] text-ink-900 font-semibold">{r.title}</h3>
            </div>
            <p className="text-[12.5px] text-ink-500 mt-3 leading-relaxed">{r.description}</p>
            <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between text-[11.5px]">
              <span className="text-ink-500">Open report</span>
              <Icon name="arrowRight" size={14} className="text-ink-400 group-hover:text-ink-900 transition-colors" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
