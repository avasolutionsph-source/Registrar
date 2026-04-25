import { useMemo } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { sections, students, grades as allGrades, teachers } from '../data/mock.js'
import { GRADE_LEVELS, SCHOOL_INFO, SCHOOL_YEARS } from '../data/constants.js'
import { Breadcrumbs } from '../components/ui/Misc.jsx'
import Card from '../components/ui/Card.jsx'
import { Select } from '../components/ui/Input.jsx'
import Icon from '../components/ui/Icon.jsx'
import Badge from '../components/ui/Badge.jsx'
import { formatDate } from '../utils/formatters.js'

const REPORT_META = {
  'class-list':        { title: 'Class List',           code: 'CR-01' },
  'class-form-1':      { title: 'Class Form 1',         code: 'CR-02' },
  'pupils-directory':  { title: "Pupils' Directory",    code: 'CR-03' },
  'class-id-info':     { title: 'Class ID Information', code: 'CR-04' },
  'parents-directory': { title: 'Parents Directory',    code: 'CR-05' },
  'class-cardinals':   { title: 'Class Cardinals',      code: 'CR-06' },
  'report-card':       { title: 'Report Card',          code: 'CR-07' },
  'class-ncae':        { title: 'Class NCAE',           code: 'CR-08' },
  'esc-billing':       { title: 'ESC Billing',          code: 'CR-09' },
  'new-enrollees':     { title: 'New Enrollees',        code: 'CR-10' },
  'honor-awards':      { title: 'Honor Awards',         code: 'CR-11' },
}

function FormHeader({ title, sy, grade, section, adviser, code }) {
  return (
    <header className="border-b-2 border-ink-900 pb-3 mb-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-ink-700 grid place-items-center text-[8px] font-bold text-ink-700 leading-tight text-center">
            DepEd
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-ink-500">{SCHOOL_INFO.region} · {SCHOOL_INFO.division}</p>
            <p className="text-[14px] font-bold text-ink-900">{SCHOOL_INFO.name}</p>
            <p className="text-[10px] text-ink-500">School ID {SCHOOL_INFO.schoolId} · {SCHOOL_INFO.address}</p>
          </div>
        </div>
        <div className="text-right text-[10.5px] font-mono text-ink-700 leading-snug">
          <p>{code}</p>
          <p className="text-ink-400">SY {sy}</p>
        </div>
      </div>
      <div className="mt-3">
        <h1 className="font-display text-[22px] font-semibold text-ink-900 tracking-tight uppercase">{title}</h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-1.5 text-[11.5px] text-ink-700">
          <span><span className="text-ink-400">Grade/Year:</span> <strong>{grade}</strong></span>
          <span><span className="text-ink-400">Section:</span> <strong>{section}</strong></span>
          <span><span className="text-ink-400">Adviser:</span> <strong>{adviser}</strong></span>
        </div>
      </div>
    </header>
  )
}

function GenderTable({ heading, data, columns, render }) {
  return (
    <section className="mb-5">
      <h3 className="text-[11px] uppercase tracking-[0.16em] font-bold text-ink-700 bg-paper-200 px-2.5 py-1 rounded-sm mb-1.5">
        {heading} ({data.length})
      </h3>
      <table className="w-full border-collapse text-[11.5px]">
        <thead>
          <tr className="border-b-2 border-ink-300">
            <th className="px-2 py-1 text-left text-[10px] uppercase tracking-wider font-semibold text-ink-500 w-[5%]">No.</th>
            {columns.map((c) => (
              <th key={c.key} className={`px-2 py-1 text-[10px] uppercase tracking-wider font-semibold text-ink-500 ${c.align === 'center' ? 'text-center' : 'text-left'}`} style={{ width: c.width }}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr><td colSpan={columns.length + 1} className="px-2 py-4 text-center text-ink-400">No records.</td></tr>
          )}
          {data.map((row, i) => (
            <tr key={row.id || i} className="border-b border-ink-100">
              <td className="px-2 py-1.5 text-[11px] font-mono text-ink-400">{String(i + 1).padStart(2, '0')}</td>
              {columns.map((c) => (
                <td key={c.key} className={`px-2 py-1.5 text-ink-800 ${c.align === 'center' ? 'text-center' : ''} ${c.mono ? 'font-mono tabular-nums text-[11px]' : ''}`}>
                  {render ? render(row, c) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function ColumnsBuilder(reportId) {
  switch (reportId) {
    case 'class-list':
      return [{ key: 'fullName', label: 'Name' }]
    case 'class-form-1':
      return [
        { key: 'lrn', label: 'LRN', mono: true, width: '12%' },
        { key: 'fullName', label: 'Name', width: '20%' },
        { key: 'gender', label: 'Sex', align: 'center', width: '6%' },
        { key: 'birthday', label: 'Birthday', mono: true, width: '11%' },
        { key: 'father', label: 'Father', width: '15%' },
        { key: 'mother', label: 'Mother (Maiden)', width: '15%' },
        { key: 'address', label: 'Address', width: '17%' },
        { key: 'contact', label: 'Contact #', mono: true, width: '12%' },
      ]
    case 'pupils-directory':
      return [
        { key: 'fullName', label: 'Name', width: '28%' },
        { key: 'address', label: 'Address', width: '50%' },
        { key: 'contact', label: 'Contact', mono: true, width: '20%' },
      ]
    case 'class-id-info':
      return [
        { key: 'fullName', label: 'Name', width: '30%' },
        { key: 'birthday', label: 'Birthday', mono: true, width: '14%' },
        { key: 'address', label: 'Address', width: '40%' },
        { key: 'contact', label: 'Contact No.', mono: true, width: '16%' },
      ]
    case 'parents-directory':
      return [
        { key: 'student', label: 'Student', width: '16%' },
        { key: 'parents', label: 'Name of Parents', width: '17%' },
        { key: 'address', label: 'Address', width: '14%' },
        { key: 'contact', label: 'Contact', mono: true, width: '11%' },
        { key: 'messenger', label: 'Messenger', mono: true, width: '12%' },
        { key: 'email', label: 'Email', width: '12%' },
        { key: 'education', label: 'Education', width: '8%' },
        { key: 'work', label: 'Work', width: '10%' },
      ]
    case 'class-cardinals':
      return [
        { key: 'fullName', label: 'Name', width: '30%' },
        { key: 'gender', label: 'Sex', align: 'center', width: '6%' },
        { key: 'formCard', label: 'Form Card', align: 'center' },
        { key: 'reportCard', label: 'Report Card', align: 'center' },
        { key: 'permanent', label: 'Permanent Record', align: 'center' },
        { key: 'f137', label: 'F137', align: 'center' },
        { key: 'f138', label: 'F138', align: 'center' },
      ]
    case 'class-ncae':
      return [
        { key: 'fullName', label: 'Name', width: '24%' },
        { key: 'lrn', label: 'LRN', mono: true, width: '13%' },
        { key: 'CES', label: 'CES', align: 'center', mono: true },
        { key: 'Fil', label: 'Fil', align: 'center', mono: true },
        { key: 'Eng', label: 'Eng', align: 'center', mono: true },
        { key: 'Math', label: 'Math', align: 'center', mono: true },
        { key: 'Sci', label: 'Sci', align: 'center', mono: true },
        { key: 'AP', label: 'AP', align: 'center', mono: true },
        { key: 'TLE', label: 'TLE', align: 'center', mono: true },
      ]
    case 'esc-billing':
      return [
        { key: 'fullName', label: 'Name', width: '26%' },
        { key: 'lrn', label: 'LRN', mono: true, width: '14%' },
        { key: 'Fil', label: 'Fil', align: 'center', mono: true },
        { key: 'Eng', label: 'Eng', align: 'center', mono: true },
        { key: 'Math', label: 'Math', align: 'center', mono: true },
        { key: 'Sci', label: 'Sci', align: 'center', mono: true },
        { key: 'schoolId', label: 'School ID', mono: true },
      ]
    case 'new-enrollees':
      return [
        { key: 'fullName', label: 'Name', width: '30%' },
        { key: 'lrn', label: 'LRN', mono: true, width: '14%' },
        { key: 'gender', label: 'Sex', align: 'center', width: '6%' },
        { key: 'previousSchool', label: 'School Last Attended', width: '28%' },
        { key: 'previousSchoolAddress', label: 'School Address', width: '22%' },
      ]
    case 'honor-awards':
      return [
        { key: 'fullName', label: 'Name', width: '34%' },
        { key: 'gender', label: 'Sex', align: 'center', width: '6%' },
        { key: 'gwa', label: 'GWA', mono: true, align: 'center', width: '12%' },
        { key: 'honors', label: 'Award' },
      ]
    default:
      return [{ key: 'fullName', label: 'Name' }]
  }
}

function rowFor(reportId, s) {
  const addr = s.address ? `${s.address.street}, Brgy. ${s.address.barangay}, ${s.address.city}` : '—'
  switch (reportId) {
    case 'class-form-1':
      return {
        ...s,
        gender: s.gender,
        birthday: formatDate(s.birthday),
        father: s.guardian.father.name,
        mother: s.guardian.mother.maidenName,
        address: addr,
        contact: s.contact.phone,
      }
    case 'pupils-directory':
      return { ...s, address: addr, contact: s.contact.phone }
    case 'class-id-info':
      return { ...s, birthday: formatDate(s.birthday), address: addr, contact: s.contact.phone }
    case 'parents-directory':
      return {
        ...s,
        student: s.fullName,
        parents: `F: ${s.guardian.father.name.split(' ').slice(-2).join(' ')}\nM: ${s.guardian.mother.name.split(' ').slice(-2).join(' ')}`,
        address: addr,
        contact: `${s.guardian[s.guardian.primaryContact].phone}`,
        messenger: s.messengerId,
        email: s.guardian[s.guardian.primaryContact].email,
        education: s.guardian[s.guardian.primaryContact].education,
        work: s.guardian[s.guardian.primaryContact].occupation,
      }
    case 'class-cardinals':
      return {
        ...s,
        gender: s.gender,
        formCard: s.documents.form138 ? '✓' : '—',
        reportCard: s.documents.form138 ? '✓' : '—',
        permanent: s.documents.form137 ? '✓' : '—',
        f137: s.documents.form137 ? '✓' : '—',
        f138: s.documents.form138 ? '✓' : '—',
      }
    case 'class-ncae': {
      const n = s.ncae || {}
      return { ...s, ...n }
    }
    case 'esc-billing': {
      const sub = s.esc?.subjects || {}
      return { ...s, ...sub, schoolId: SCHOOL_INFO.schoolId }
    }
    case 'new-enrollees':
      return {
        ...s,
        previousSchool: s.academic.previousSchool,
        previousSchoolAddress: s.academic.previousSchoolAddress,
      }
    case 'honor-awards':
      return {
        ...s,
        gwa: s.academic.previousGwa,
        honors: s.academic.honors,
      }
    default:
      return s
  }
}

export default function ClassRecordReport() {
  const { reportId } = useParams()
  const [params, setParams] = useSearchParams()
  const meta = REPORT_META[reportId] || { title: 'Report', code: '—' }

  const sy = params.get('sy') || SCHOOL_YEARS.find((s) => s.active)?.id || SCHOOL_YEARS[0].id
  const grade = params.get('grade') || ''
  const sectionId = params.get('section') || ''

  const sectionsForGrade = useMemo(() => {
    return grade ? sections.filter((s) => s.gradeLevelId === grade) : []
  }, [grade])

  const section = sections.find((s) => s.id === sectionId)
  const gl = GRADE_LEVELS.find((g) => g.id === (section?.gradeLevelId || grade))

  // Roster filtering — narrowing by report type's natural filter.
  const roster = useMemo(() => {
    let pool = section
      ? students.filter((s) => s.sectionId === sectionId)
      : grade
        ? students.filter((s) => s.gradeLevelId === grade)
        : students

    if (reportId === 'class-ncae') pool = pool.filter((s) => s.ncae)
    if (reportId === 'esc-billing') pool = pool.filter((s) => s.esc?.eligible)
    if (reportId === 'new-enrollees') pool = pool.filter((s) => s.isNewEnrollee)
    if (reportId === 'honor-awards') pool = pool.filter((s) => s.academic.honors)

    return pool
      .filter((s) => s.status === 'ACTIVE' || reportId === 'new-enrollees' || reportId === 'honor-awards')
      .sort((a, b) => a.lastName.localeCompare(b.lastName))
  }, [reportId, sectionId, grade, section])

  const boys = roster.filter((s) => s.gender === 'M').map((s) => rowFor(reportId, s))
  const girls = roster.filter((s) => s.gender === 'F').map((s) => rowFor(reportId, s))
  const columns = ColumnsBuilder(reportId)

  const updateParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v); else next.delete(k)
    if (k === 'grade') next.delete('section')
    setParams(next, { replace: true })
  }

  // Special case: Report Card is per-student
  if (reportId === 'report-card') {
    const studentId = params.get('student')
    const student = students.find((s) => s.id === studentId)
    return (
      <div className="max-w-[960px] mx-auto">
        <div className="mb-3 print:hidden">
          <Breadcrumbs items={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Class Records', to: '/class-records' },
            { label: 'Report Card' },
          ]} />
        </div>
        <div className="card p-3 mb-4 flex flex-wrap items-center gap-2 print:hidden">
          <Select className="w-[260px]" value={studentId || ''} onChange={(e) => updateParam('student', e.target.value)}>
            <option value="">Pick a student…</option>
            {students.filter((s) => s.status === 'ACTIVE').sort((a, b) => a.lastName.localeCompare(b.lastName)).map((s) => (
              <option key={s.id} value={s.id}>{s.fullName} — {GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.label}</option>
            ))}
          </Select>
          <button className="btn-secondary ml-auto" onClick={() => window.print()}><Icon name="print" size={14} /> Print</button>
        </div>
        {student ? <ReportCardForm student={student} /> : (
          <Card className="text-center py-12"><p className="text-ink-500">Pick a student above to view their Report Card (Form 138).</p></Card>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto">
      <div className="mb-3 print:hidden">
        <Breadcrumbs items={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Class Records', to: '/class-records' },
          { label: meta.title },
        ]} />
      </div>

      <div className="card p-3 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3 print:hidden">
        <div>
          <p className="label">School Year</p>
          <Select value={sy} onChange={(e) => updateParam('sy', e.target.value)}>
            {SCHOOL_YEARS.map((y) => <option key={y.id} value={y.id}>{y.label}</option>)}
          </Select>
        </div>
        <div>
          <p className="label">Grade/Year</p>
          <Select value={grade} onChange={(e) => updateParam('grade', e.target.value)}>
            <option value="">All grade levels</option>
            {GRADE_LEVELS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </Select>
        </div>
        <div>
          <p className="label">Section</p>
          <Select value={sectionId} onChange={(e) => updateParam('section', e.target.value)} disabled={!grade}>
            <option value="">All sections</option>
            {sectionsForGrade.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <div className="flex items-end gap-2">
          <button className="btn-secondary flex-1" onClick={() => window.print()}><Icon name="print" size={14} /> Print</button>
          <button className="btn-secondary flex-1"><Icon name="download" size={14} /> Export</button>
        </div>
      </div>

      <article className="bg-white border border-ink-200 print:border-0 rounded-xl print:rounded-none p-6 print:p-3">
        <FormHeader
          title={meta.title}
          sy={sy.replace('SY-', '').replace('-', '–')}
          grade={gl?.label || 'All grade levels'}
          section={section?.name || 'All sections'}
          adviser={section?.adviser || '—'}
          code={meta.code}
        />

        {reportId === 'class-cardinals' || reportId === 'class-list' ||
          reportId === 'class-form-1' || reportId === 'class-id-info' ||
          reportId === 'class-ncae' || reportId === 'esc-billing' ||
          reportId === 'new-enrollees' || reportId === 'honor-awards' ||
          reportId === 'pupils-directory' || reportId === 'parents-directory' ? (
          <>
            <GenderTable heading="Boys" data={boys} columns={columns} render={(row, c) => <CellRender row={row} col={c} />} />
            <GenderTable heading="Girls" data={girls} columns={columns} render={(row, c) => <CellRender row={row} col={c} />} />
          </>
        ) : (
          <p className="text-ink-500 text-center py-6">Report not available.</p>
        )}

        <footer className="mt-6 grid grid-cols-3 gap-6 text-[10.5px] text-ink-700 print:text-[10px]">
          <div>
            <p className="text-ink-500">Prepared by:</p>
            <div className="border-b border-ink-400 mt-6 pb-0.5 text-center font-semibold text-ink-900">{section?.adviser || '—'}</div>
            <p className="text-center text-ink-500 mt-0.5">Class Adviser</p>
          </div>
          <div>
            <p className="text-ink-500">Noted by:</p>
            <div className="border-b border-ink-400 mt-6 pb-0.5 text-center font-semibold text-ink-900">Elena Mendoza</div>
            <p className="text-center text-ink-500 mt-0.5">Senior Registrar</p>
          </div>
          <div>
            <p className="text-ink-500">Date Generated:</p>
            <div className="border-b border-ink-400 mt-6 pb-0.5 text-center font-mono text-ink-900">{formatDate(new Date().toISOString().slice(0, 10))}</div>
          </div>
        </footer>
      </article>

      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 12mm; }
          .print\\:hidden { display: none !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  )
}

function CellRender({ row, col }) {
  const v = row[col.key]
  if (v == null || v === '') return <span className="text-ink-300">—</span>
  if (typeof v === 'string' && v.includes('\n')) {
    return <span className="whitespace-pre-line">{v}</span>
  }
  return v
}

// Per-student Form 138 / Report Card view
function ReportCardForm({ student }) {
  const grades = allGrades.filter((g) => g.studentId === student.id)
  const gl = GRADE_LEVELS.find((g) => g.id === student.gradeLevelId)
  const section = sections.find((s) => s.id === student.sectionId)
  const fmt = (v) => v == null ? '—' : v
  const finalAvg = grades.length
    ? Math.round(grades.reduce((a, b) => a + (b.final || 0), 0) / grades.length)
    : null
  return (
    <article className="bg-white border border-ink-200 print:border-0 rounded-xl print:rounded-none p-6 print:p-3">
      <FormHeader
        title="Report Card (Form 138)"
        sy={student.schoolYearId.replace('SY-', '').replace('-', '–')}
        grade={gl?.label}
        section={section?.name}
        adviser={section?.adviser}
        code="CR-07"
      />
      <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-[11px] mb-3">
        <div><span className="text-ink-400">Student No.: </span><span className="font-mono">{student.id}</span></div>
        <div><span className="text-ink-400">LRN: </span><span className="font-mono">{student.lrn}</span></div>
        <div><span className="text-ink-400">Sex: </span>{student.gender === 'M' ? 'Male' : 'Female'}</div>
        <div className="col-span-3"><span className="text-ink-400">Name of Student: </span><strong>{student.fullName}</strong></div>
      </div>
      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-paper-200">
            <th className="border border-ink-300 px-2 py-1 text-left">Subjects</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[8%]">1st</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[8%]">2nd</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[8%]">3rd</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[8%]">4th</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[10%]">Final</th>
            <th className="border border-ink-300 px-1 py-1 text-center w-[12%]">Remarks</th>
          </tr>
        </thead>
        <tbody>
          {grades.map((g) => (
            <tr key={g.subject}>
              <td className="border border-ink-300 px-2 py-1">{g.subject}</td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono">{fmt(g.q1)}</td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono">{fmt(g.q2)}</td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono">{fmt(g.q3)}</td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono">{fmt(g.q4)}</td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono font-semibold">{fmt(g.final)}</td>
              <td className="border border-ink-300 px-1 py-1 text-center text-[10.5px]">{g.remarks || '—'}</td>
            </tr>
          ))}
          <tr className="bg-paper-200">
            <td className="border border-ink-300 px-2 py-1 text-right font-semibold">General Average</td>
            <td className="border border-ink-300" colSpan={4}></td>
            <td className="border border-ink-300 px-1 py-1 text-center font-mono font-bold text-ink-900">{fmt(finalAvg)}</td>
            <td className="border border-ink-300 px-1 py-1 text-center text-[10.5px]">{finalAvg == null ? '—' : finalAvg >= 75 ? 'Promoted' : 'Failed'}</td>
          </tr>
        </tbody>
      </table>
      <div className="grid grid-cols-3 gap-6 mt-6 text-[10.5px]">
        <div>
          <div className="border-b border-ink-400 pb-0.5 text-center font-semibold">{section?.adviser}</div>
          <p className="text-center text-ink-500 mt-0.5">Class Adviser</p>
        </div>
        <div>
          <div className="border-b border-ink-400 pb-0.5 text-center font-semibold">Elena Mendoza</div>
          <p className="text-center text-ink-500 mt-0.5">Registrar</p>
        </div>
        <div>
          <div className="border-b border-ink-400 pb-0.5 text-center font-mono">{formatDate(new Date().toISOString().slice(0, 10))}</div>
          <p className="text-center text-ink-500 mt-0.5">Date Issued</p>
        </div>
      </div>
    </article>
  )
}
