import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { students, sections, grades as allGrades, teachers } from '../data/mock.js'
import {
  GRADE_LEVELS, SCHOOL_INFO,
  SUBJECTS_ELEM, SUBJECTS_JHS, SUBJECTS_SHS_CORE, SUBJECTS_SHS_APPLIED, SUBJECTS_SHS_SPECIALIZED,
} from '../data/constants.js'
import { Breadcrumbs } from '../components/ui/Misc.jsx'
import Icon from '../components/ui/Icon.jsx'
import { formatDate } from '../utils/formatters.js'

// Format grade with em-dash placeholder.
const fmt = (v) => (v == null || v === '' ? '—' : v)
const avg = (arr) => {
  const xs = arr.filter((x) => typeof x === 'number')
  if (!xs.length) return null
  return Math.round(xs.reduce((a, b) => a + b, 0) / xs.length)
}

function SectionHeading({ children }) {
  return (
    <div className="bg-paper-200 border-y border-ink-200 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-700 print:bg-paper-200">
      {children}
    </div>
  )
}

function FormField({ label, value, className = '' }) {
  return (
    <div className={`flex items-end gap-1.5 ${className}`}>
      <span className="text-[10px] font-medium uppercase tracking-wider text-ink-500 shrink-0">{label}:</span>
      <span className="flex-1 border-b border-ink-400 text-[12px] text-ink-900 font-medium pb-0.5 min-h-[18px]">{fmt(value)}</span>
    </div>
  )
}

function ScholasticTable({ subjects, gradesMap, columns = 4, showFinal = true }) {
  const headers = columns === 4
    ? ['1', '2', '3', '4']
    : ['Q1', 'Q2']
  return (
    <table className="w-full border-collapse text-[10.5px]">
      <thead>
        <tr className="bg-paper-200">
          <th className="border border-ink-300 px-2 py-1 text-left font-semibold w-[60%]">LEARNING AREAS</th>
          <th className="border border-ink-300 px-1 py-1 text-center font-semibold" colSpan={headers.length}>
            Quarterly Rating
          </th>
          {showFinal && <th className="border border-ink-300 px-1 py-1 text-center font-semibold w-[10%]">Final<br />Rating</th>}
          <th className="border border-ink-300 px-1 py-1 text-center font-semibold w-[14%]">Remarks</th>
        </tr>
        <tr className="bg-paper-200">
          <th className="border border-ink-300 px-2 py-0.5"></th>
          {headers.map((h) => <th key={h} className="border border-ink-300 px-1 py-0.5 text-center font-medium">{h}</th>)}
          {showFinal && <th className="border border-ink-300 px-1 py-0.5"></th>}
          <th className="border border-ink-300 px-1 py-0.5"></th>
        </tr>
      </thead>
      <tbody>
        {subjects.map((sub) => {
          const g = gradesMap?.[sub]
          const cells = columns === 4
            ? [g?.q1, g?.q2, g?.q3, g?.q4]
            : [g?.q1, g?.q2]
          return (
            <tr key={sub}>
              <td className="border border-ink-300 px-2 py-1 text-ink-800">{sub}</td>
              {cells.map((v, i) => (
                <td key={i} className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums">{fmt(v)}</td>
              ))}
              {showFinal && (
                <td className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums font-semibold">
                  {fmt(g?.final)}
                </td>
              )}
              <td className="border border-ink-300 px-1 py-1 text-center text-[10px]">{g?.remarks ? g.remarks : '—'}</td>
            </tr>
          )
        })}
        <tr>
          <td className="border border-ink-300 px-2 py-1 text-right font-semibold bg-paper-200">General Average</td>
          {Array.from({ length: headers.length }).map((_, i) => <td key={i} className="border border-ink-300"></td>)}
          {showFinal && (
            <td className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums font-semibold bg-paper-200">
              {fmt(avg(subjects.map((s) => gradesMap?.[s]?.final).filter((v) => v != null)))}
            </td>
          )}
          <td className="border border-ink-300"></td>
        </tr>
      </tbody>
    </table>
  )
}

function CertSignature({ adviserName, signatoryDate }) {
  return (
    <div className="grid grid-cols-3 gap-4 mt-3 text-[10px]">
      <div>
        <p className="text-ink-500">Prepared by:</p>
        <div className="border-b border-ink-400 mt-4 pb-0.5 text-center font-semibold text-ink-900">{adviserName || ''}</div>
        <p className="text-center text-ink-500 mt-0.5">Signature of Adviser over Printed Name</p>
      </div>
      <div>
        <p className="text-ink-500">Certified True and Correct:</p>
        <div className="border-b border-ink-400 mt-4 pb-0.5 text-center font-semibold text-ink-900">Elena Mendoza</div>
        <p className="text-center text-ink-500 mt-0.5">Signature of Authorized Person, Designation</p>
      </div>
      <div>
        <p className="text-ink-500">Date Checked (MM/DD/YYYY):</p>
        <div className="border-b border-ink-400 mt-4 pb-0.5 text-center font-mono text-ink-900">{signatoryDate}</div>
      </div>
    </div>
  )
}

function ESScholasticBlock({ student, gl, sectionLabel, adviser, sy, gradesMap }) {
  return (
    <div className="border border-ink-300 mb-4">
      <div className="grid grid-cols-3 gap-x-3 gap-y-1 px-3 py-2 bg-paper-100 border-b border-ink-300">
        <FormField label="School" value={SCHOOL_INFO.name} className="col-span-2" />
        <FormField label="School ID" value={SCHOOL_INFO.schoolId} />
        <FormField label="District" value={SCHOOL_INFO.district} />
        <FormField label="Division" value={SCHOOL_INFO.division} />
        <FormField label="Region" value={SCHOOL_INFO.region} />
        <FormField label="Classified as Grade" value={gl?.label.replace('Grade ', '')} />
        <FormField label="Section" value={sectionLabel} />
        <FormField label="School Year" value={sy} />
        <FormField label="Name of Adviser/Teacher" value={adviser} className="col-span-2" />
        <FormField label="Signature" value="" />
      </div>
      <div className="p-2">
        <ScholasticTable subjects={SUBJECTS_ELEM} gradesMap={gradesMap} />
      </div>
      <div className="px-3 pb-3 pt-1 text-[10px] text-ink-700">
        <p className="font-semibold uppercase tracking-wide text-[10px] mt-1">Remedial Classes</p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-1">
          <FormField label="Conducted from" value="" />
          <FormField label="to" value="" />
        </div>
        <table className="w-full border-collapse text-[10px] mt-1">
          <thead>
            <tr className="bg-paper-200">
              <th className="border border-ink-300 px-2 py-1 text-left">Learning Areas</th>
              <th className="border border-ink-300 px-2 py-1 text-center">Final Rating</th>
              <th className="border border-ink-300 px-2 py-1 text-center">Remedial Class Mark</th>
              <th className="border border-ink-300 px-2 py-1 text-center">Recomputed Final Grade</th>
              <th className="border border-ink-300 px-2 py-1 text-center">Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr><td className="border border-ink-300 h-6"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td></tr>
            <tr><td className="border border-ink-300 h-6"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td><td className="border border-ink-300"></td></tr>
          </tbody>
        </table>
        <CertSignature adviserName={adviser} signatoryDate={formatDate(new Date().toISOString().slice(0, 10))} />
      </div>
    </div>
  )
}

function JHSScholasticBlock({ student, gl, sectionLabel, adviser, sy, gradesMap }) {
  return (
    <div className="border border-ink-300 mb-4">
      <div className="grid grid-cols-3 gap-x-3 gap-y-1 px-3 py-2 bg-paper-100 border-b border-ink-300">
        <FormField label="School" value={SCHOOL_INFO.name} className="col-span-2" />
        <FormField label="School ID" value={SCHOOL_INFO.schoolId} />
        <FormField label="District" value={SCHOOL_INFO.district} />
        <FormField label="Division" value={SCHOOL_INFO.division} />
        <FormField label="Region" value={SCHOOL_INFO.region} />
        <FormField label="Classified as Grade" value={gl?.label.replace('Grade ', '')} />
        <FormField label="Section" value={sectionLabel} />
        <FormField label="School Year" value={sy} />
        <FormField label="Name of Adviser/Teacher" value={adviser} className="col-span-2" />
        <FormField label="Signature" value="" />
      </div>
      <div className="p-2">
        <ScholasticTable subjects={SUBJECTS_JHS} gradesMap={gradesMap} />
      </div>
      <div className="px-3 pb-3 pt-1 text-[10px] text-ink-700">
        <CertSignature adviserName={adviser} signatoryDate={formatDate(new Date().toISOString().slice(0, 10))} />
      </div>
    </div>
  )
}

function SHSSemesterBlock({ student, gl, sectionLabel, adviser, sy, semLabel, qCols, gradesMap, track, strand }) {
  const subjects = [...SUBJECTS_SHS_CORE, ...SUBJECTS_SHS_APPLIED, ...((strand && SUBJECTS_SHS_SPECIALIZED[strand]) || [])]
  return (
    <div className="border border-ink-300 mb-4">
      <div className="grid grid-cols-4 gap-x-3 gap-y-1 px-3 py-2 bg-paper-100 border-b border-ink-300">
        <FormField label="School" value={SCHOOL_INFO.name} className="col-span-2" />
        <FormField label="School ID" value={SCHOOL_INFO.schoolId} />
        <FormField label="Track" value={track} />
        <FormField label="Strand" value={strand || '—'} />
        <FormField label="Grade Level" value={gl?.label.replace('Grade ', '')} />
        <FormField label="Section" value={sectionLabel} />
        <FormField label="School Year" value={sy} />
        <FormField label="Semester" value={semLabel} className="col-span-2" />
        <FormField label="Name of Teacher / Adviser" value={adviser} className="col-span-2" />
      </div>
      <div className="p-2">
        <table className="w-full border-collapse text-[10.5px]">
          <thead>
            <tr className="bg-paper-200">
              <th className="border border-ink-300 px-1 py-1 text-center w-[6%]">Track</th>
              <th className="border border-ink-300 px-2 py-1 text-left">Subjects (Core / Applied / Specialized)</th>
              <th className="border border-ink-300 px-1 py-1 text-center" colSpan={2}>Quarterly Grade</th>
              <th className="border border-ink-300 px-1 py-1 text-center w-[10%]">Sem Final<br />Grade</th>
              <th className="border border-ink-300 px-1 py-1 text-center w-[12%]">Action Taken</th>
              <th className="border border-ink-300 px-1 py-1 text-center w-[14%]">Remarks</th>
            </tr>
            <tr className="bg-paper-200">
              <th className="border border-ink-300"></th>
              <th className="border border-ink-300"></th>
              {qCols.map((q) => <th key={q} className="border border-ink-300 px-1 py-0.5 text-center font-medium">{q}</th>)}
              <th className="border border-ink-300"></th>
              <th className="border border-ink-300"></th>
              <th className="border border-ink-300"></th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((sub) => {
              const g = gradesMap?.[sub]
              const isCore = SUBJECTS_SHS_CORE.includes(sub)
              const isApplied = SUBJECTS_SHS_APPLIED.includes(sub)
              const trackLabel = isCore ? 'CORE' : isApplied ? 'APPLIED' : 'SPECIALIZED'
              const cells = qCols.map((q) => g?.[q.toLowerCase()])
              const semFinal = avg(cells)
              return (
                <tr key={sub}>
                  <td className="border border-ink-300 px-1 py-1 text-center text-[9px] font-mono">{trackLabel}</td>
                  <td className="border border-ink-300 px-2 py-1">{sub}</td>
                  {cells.map((v, i) => (
                    <td key={i} className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums">{fmt(v)}</td>
                  ))}
                  <td className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums font-semibold">{fmt(semFinal)}</td>
                  <td className="border border-ink-300 px-1 py-1 text-center text-[10px]">{semFinal == null ? '—' : semFinal >= 75 ? 'Passed' : 'Failed'}</td>
                  <td className="border border-ink-300 px-1 py-1"></td>
                </tr>
              )
            })}
            <tr>
              <td colSpan={2} className="border border-ink-300 px-2 py-1 text-right font-semibold bg-paper-200">General Average for the Semester</td>
              <td colSpan={qCols.length} className="border border-ink-300"></td>
              <td className="border border-ink-300 px-1 py-1 text-center font-mono tabular-nums font-semibold bg-paper-200">
                {fmt(avg(subjects.map((sub) => {
                  const g = gradesMap?.[sub]
                  if (!g) return null
                  const cells = qCols.map((q) => g[q.toLowerCase()]).filter((x) => x != null)
                  if (!cells.length) return null
                  return Math.round(cells.reduce((a, b) => a + b, 0) / cells.length)
                }).filter((v) => v != null)))}
              </td>
              <td className="border border-ink-300"></td>
              <td className="border border-ink-300"></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="px-3 pb-3 pt-1 text-[10px] text-ink-700">
        <CertSignature adviserName={adviser} signatoryDate={formatDate(new Date().toISOString().slice(0, 10))} />
      </div>
    </div>
  )
}

export default function SF10() {
  const { id } = useParams()
  const student = students.find((s) => s.id === id)
  const [showGuide, setShowGuide] = useState(true)

  const studentGrades = useMemo(() => {
    if (!student) return {}
    return Object.fromEntries(allGrades.filter((g) => g.studentId === id).map((g) => [g.subject, g]))
  }, [id, student])

  if (!student) {
    return (
      <div className="max-w-[960px] mx-auto text-center py-20">
        <p className="font-display text-2xl text-ink-900">Student record not found</p>
        <Link to="/students" className="btn-primary mt-4 inline-flex"><Icon name="arrowRight" size={14} /> Back</Link>
      </div>
    )
  }

  const gl = GRADE_LEVELS.find((g) => g.id === student.gradeLevelId)
  const section = sections.find((s) => s.id === student.sectionId)
  const adviser = section?.adviser
  const department = gl?.department
  const sy = student.schoolYearId.replace('SY-', '').replace('-', '–')

  // Variant detection: ES (G1–G6), JHS (G7–G10), SHS (G11–G12). Early Years uses ES form.
  const variant = (() => {
    if (department === 'Senior High') return 'SHS'
    if (department === 'Junior High') return 'JHS'
    return 'ES'
  })()

  const subjectTeachers = useMemo(() => {
    const map = {}
    Object.values(studentGrades).forEach((g) => {
      const t = teachers.find((tt) => tt.id === g.teacherId)
      if (t) map[g.subject] = t.displayName
    })
    return map
  }, [studentGrades])

  return (
    <div className="max-w-[1100px] mx-auto print:max-w-none">
      <div className="mb-3 print:hidden">
        <Breadcrumbs items={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Students', to: '/students' },
          { label: student.fullName, to: `/students/${student.id}` },
          { label: 'SF10 — Permanent Record' },
        ]} />
      </div>

      {/* Toolbar (screen only) */}
      <div className="card p-3 mb-4 flex flex-wrap items-center gap-2 print:hidden">
        <div className="flex items-center gap-2 mr-auto">
          <span className="text-[10.5px] uppercase tracking-wider text-ink-400 font-semibold">Form Variant</span>
          <span className="chip border-ink-200 bg-ink-50 text-ink-700">SF10-{variant}</span>
          <span className="text-[11px] text-ink-400">·</span>
          <span className="text-[12px] text-ink-600">Auto-pulled from teacher submissions</span>
        </div>
        <button className="btn-secondary" onClick={() => setShowGuide((v) => !v)}>
          <Icon name="info" size={14} /> {showGuide ? 'Hide' : 'Show'} guide
        </button>
        <button className="btn-secondary" onClick={() => window.print()}>
          <Icon name="print" size={14} /> Print
        </button>
        <Link to={`/students/${student.id}`} className="btn-ghost"><Icon name="user" size={14} /> Profile</Link>
      </div>

      {showGuide && (
        <div className="card p-4 mb-4 bg-ink-50/40 print:hidden">
          <p className="text-[12px] text-ink-700">
            <strong>How this form is filled.</strong> Subject teachers input quarterly grades through their teacher portal
            ({' '}<code className="text-[11px] font-mono bg-white px-1 rounded">/teacher/grades</code>{' '}).
            Each saved entry flows into this SF10 immediately. Cells with “—” are pending teacher submission.
          </p>
        </div>
      )}

      {/* SF10 — printable form */}
      <article className="bg-white border border-ink-300 print:border-0 p-6 print:p-3 text-ink-900 font-sans">
        {/* Letterhead */}
        <header className="grid grid-cols-[60px_1fr_120px] items-center gap-3 border-b border-ink-300 pb-2 mb-3">
          <div className="w-12 h-12 rounded-full border-2 border-ink-700 grid place-items-center text-[8px] font-bold text-ink-700 leading-tight text-center">
            DepEd<br />Seal
          </div>
          <div className="text-center">
            <p className="text-[10px] tracking-widest uppercase">Republic of the Philippines</p>
            <p className="text-[10px] tracking-widest uppercase font-semibold">Department of Education</p>
            <h2 className="text-[16px] font-bold tracking-wide mt-1">
              {variant === 'SHS' && 'SENIOR HIGH SCHOOL LEARNER\'S PERMANENT RECORD'}
              {variant === 'JHS' && 'LEARNER PERMANENT ACADEMIC RECORD FOR JUNIOR HIGH SCHOOL'}
              {variant === 'ES' && 'LEARNER PERMANENT ACADEMIC RECORD FOR ELEMENTARY SCHOOL'}
            </h2>
            <p className="text-[10px] text-ink-500 mt-0.5">(Formerly Form 137)</p>
          </div>
          <div className="text-right text-[10px] font-mono text-ink-700 leading-tight">
            <p>SF10-{variant}</p>
            <p className="text-ink-400">{SCHOOL_INFO.name}</p>
            <p className="text-ink-400">SY {sy}</p>
          </div>
        </header>

        {/* Learner's Information */}
        <SectionHeading>Learner's Information</SectionHeading>
        <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 px-3 py-3 border-x border-b border-ink-300">
          <FormField label="Last Name" value={student.lastName} />
          <FormField label="First Name" value={student.firstName} />
          <FormField label="Middle Name" value={student.middleName?.replace('.', '')} />
          <FormField label="Name Ext. (Jr,I,II)" value={student.nameExtension} />
          <FormField label="LRN" value={student.lrn} className="col-span-2" />
          <FormField label="Birthdate (mm/dd/yyyy)" value={formatDate(student.birthday)} />
          <FormField label="Sex" value={student.gender === 'M' ? 'Male' : 'Female'} />
          {variant === 'SHS' && <FormField label="Date of SHS Admission" value={formatDate(student.dateOfAdmission)} className="col-span-2" />}
        </div>

        {/* Eligibility */}
        <SectionHeading>
          {variant === 'SHS' ? 'Eligibility for SHS Enrolment' :
            variant === 'JHS' ? 'Eligibility for JHS Enrolment' :
              'Eligibility for Elementary School Enrolment'}
        </SectionHeading>
        <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 px-3 py-3 border-x border-b border-ink-300 text-[10.5px]">
          {variant === 'SHS' && (
            <>
              <div>☑ Junior High School Completer</div>
              <FormField label="Gen. Ave." value={student.academic.previousGwa} />
              <FormField label="Name of School" value={student.academic.previousSchool} className="col-span-2" />
              <FormField label="School Address" value={student.academic.previousSchoolAddress} className="col-span-2 col-start-3" />
            </>
          )}
          {variant === 'JHS' && (
            <>
              <div>☑ Elementary School Completer</div>
              <FormField label="General Average" value={student.academic.previousGwa} />
              <FormField label="Citation (if Any)" value={student.academic.honors || ''} />
              <FormField label="Name of Elem. School" value={student.academic.previousSchool} className="col-span-2" />
              <FormField label="Address of School" value={student.academic.previousSchoolAddress} className="col-span-2" />
            </>
          )}
          {variant === 'ES' && (
            <>
              <div>☑ Kinder Progress Report</div>
              <div>☐ ECCD Checklist</div>
              <div className="col-span-2">☐ Kindergarten Certificate of Completion</div>
              <FormField label="Name of School" value={student.academic.previousSchool} className="col-span-2" />
              <FormField label="School ID" value="—" />
              <FormField label="Address of School" value={student.academic.previousSchoolAddress} />
            </>
          )}
        </div>

        {/* Scholastic Record */}
        <SectionHeading>Scholastic Record</SectionHeading>
        <div className="px-3 py-3 border-x border-b border-ink-300">
          {variant === 'ES' && (
            <ESScholasticBlock
              student={student} gl={gl} sectionLabel={section?.name}
              adviser={adviser} sy={sy} gradesMap={studentGrades}
            />
          )}
          {variant === 'JHS' && (
            <JHSScholasticBlock
              student={student} gl={gl} sectionLabel={section?.name}
              adviser={adviser} sy={sy} gradesMap={studentGrades}
            />
          )}
          {variant === 'SHS' && (
            <>
              <SHSSemesterBlock
                student={student} gl={gl} sectionLabel={section?.name}
                adviser={adviser} sy={sy} semLabel="FIRST" qCols={['Q1', 'Q2']}
                gradesMap={studentGrades} track={section?.strand ? 'Academic' : 'Academic'} strand={section?.strand}
              />
              <SHSSemesterBlock
                student={student} gl={gl} sectionLabel={section?.name}
                adviser={adviser} sy={sy} semLabel="SECOND" qCols={['Q3', 'Q4']}
                gradesMap={studentGrades} track={section?.strand ? 'Academic' : 'Academic'} strand={section?.strand}
              />
            </>
          )}
        </div>

        {/* Subject Teachers */}
        <SectionHeading>Subject Teachers (Source of Quarterly Grades)</SectionHeading>
        <div className="border-x border-b border-ink-300 px-3 py-2">
          <table className="w-full border-collapse text-[10.5px]">
            <thead>
              <tr className="bg-paper-200">
                <th className="border border-ink-300 px-2 py-1 text-left">Subject</th>
                <th className="border border-ink-300 px-2 py-1 text-left">Subject Teacher</th>
                <th className="border border-ink-300 px-2 py-1 text-center">Last Submission</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(studentGrades).map(([sub, g]) => {
                const t = teachers.find((tt) => tt.id === g.teacherId)
                return (
                  <tr key={sub}>
                    <td className="border border-ink-300 px-2 py-1">{sub}</td>
                    <td className="border border-ink-300 px-2 py-1">{t ? `${t.honorific} ${t.firstName} ${t.lastName}` : '—'}</td>
                    <td className="border border-ink-300 px-2 py-1 text-center font-mono text-[10px]">
                      {g.lastSubmittedAt ? formatDate(g.lastSubmittedAt.slice(0, 10)) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Final Certification */}
        <SectionHeading>Certification</SectionHeading>
        <div className="border-x border-b border-ink-300 px-3 py-3 text-[11px]">
          <p className="leading-relaxed text-ink-800">
            I CERTIFY that this is a true record of <strong>{student.fullName}</strong> with LRN <strong className="font-mono">{student.lrn}</strong>{' '}
            and that he/she is eligible for admission to {variant === 'SHS' ? 'College / further studies' : `Grade ${(gl?.order || 0) + 1}`}.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-6 text-[10px]">
            <FormField label="Name of School" value={SCHOOL_INFO.name} />
            <FormField label="School ID" value={SCHOOL_INFO.schoolId} />
            <FormField label="Last School Year Attended" value={`SY ${sy}`} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-6 text-[10px]">
            <div>
              <div className="border-b border-ink-400 pb-0.5 text-center font-semibold text-ink-900">Elena Mendoza</div>
              <p className="text-center text-ink-500 mt-0.5">Signature of Principal/School Head over Printed Name</p>
            </div>
            <div>
              <div className="border-b border-ink-400 pb-0.5 text-center font-mono text-ink-900">{formatDate(new Date().toISOString().slice(0, 10))}</div>
              <p className="text-center text-ink-500 mt-0.5">Date</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-end gap-3">
            <span className="text-ink-500 text-[10px]">(Affix School Seal Here)</span>
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-ink-300" />
          </div>
        </div>

        {/* Footer notes */}
        <div className="mt-3 text-[9.5px] text-ink-500 leading-snug">
          <p>This permanent record or a photocopy that bears the seal of the school and the original signature in ink of the School Head shall be considered valid for all legal purposes.</p>
          <p>If the student transfers to another school, the originating school should produce one (1) certified true copy of this permanent record for safekeeping. The receiving school shall continue filling up the original form.</p>
        </div>
      </article>

      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 12mm; }
          .print\\:hidden { display: none !important; }
          body { background: white !important; }
          .card, .breadcrumbs { display: none; }
        }
      `}</style>
    </div>
  )
}
