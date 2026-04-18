// Realistic Philippine school mock data. Structured so API replacement is one-liner.
import { GRADE_LEVELS } from './constants.js'

// Deterministic PRNG so data is stable across reloads.
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20260418)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const pickN = (arr, n) => [...arr].sort(() => rand() - 0.5).slice(0, n)
const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min

const FIRST_NAMES_M = [
  'Juan', 'Jose', 'Miguel', 'Gabriel', 'Rafael', 'Antonio', 'Francisco', 'Diego', 'Lorenzo', 'Mateo',
  'Nathaniel', 'Alexander', 'Luis', 'Santino', 'Emmanuel', 'Kristoffer', 'Sebastian', 'Vincent', 'Angelo', 'Rommel',
  'Christian', 'Jerome', 'Paolo', 'Ernesto', 'Ricardo', 'Noel', 'Jhon', 'Mark', 'Iñigo', 'Renzo',
]
const FIRST_NAMES_F = [
  'Maria', 'Andrea', 'Sofia', 'Isabella', 'Ysabella', 'Camille', 'Bianca', 'Chloe', 'Angelica', 'Patricia',
  'Jasmine', 'Kathleen', 'Francine', 'Rhianna', 'Nicolette', 'Althea', 'Zianna', 'Margaux', 'Krizia', 'Erika',
  'Angeline', 'Danielle', 'Clarisse', 'Therese', 'Ysabel', 'Micaela', 'Reina', 'Pamela', 'Leilani', 'Trisha',
]
const SURNAMES = [
  'Santos', 'Reyes', 'Cruz', 'Bautista', 'Villanueva', 'Del Rosario', 'Gonzales', 'Domingo', 'Tolentino', 'Mendoza',
  'De Leon', 'Ramos', 'Garcia', 'Aquino', 'Rivera', 'Salcedo', 'Navarro', 'Dela Cruz', 'Alonzo', 'Lim',
  'Tan', 'Uy', 'Ramirez', 'Quirino', 'Macaraeg', 'Enriquez', 'Pascual', 'Agbayani', 'Lagman', 'Castañeda',
  'Valdez', 'Manalo', 'Abella', 'Sarmiento', 'Marcelo', 'Espinoza', 'Flores', 'Bernardo', 'Fajardo', 'Bondoc',
]
const BARANGAYS = [
  'Poblacion', 'San Antonio', 'Sta. Cruz', 'San Isidro', 'Bagong Silang', 'Malaya', 'San Jose', 'Tandang Sora',
  'Commonwealth', 'Holy Spirit', 'Batasan Hills', 'Fairview', 'Novaliches', 'Pinyahan', 'Kamuning',
]
const CITIES = ['Quezon City', 'Makati', 'Pasig', 'Taguig', 'Manila', 'Parañaque', 'Marikina', 'Caloocan', 'San Juan', 'Mandaluyong']
const PROVINCES = ['Metro Manila']

const MIDDLE_INITIALS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const SECTION_THEMES = {
  PRESCHOOL: ['Sunflower', 'Daisy', 'Rosebud'],
  KINDER: ['Acacia', 'Narra', 'Molave'],
  G1: ['Sampaguita', 'Ilang-ilang'],
  G2: ['Orchid', 'Gumamela'],
  G3: ['Jasmine', 'Dahlia'],
  G4: ['Mabini', 'Bonifacio'],
  G5: ['Rizal', 'Del Pilar'],
  G6: ['Luna', 'Mabini'],
  G7: ['Aquinas', 'Copernicus'],
  G8: ['Newton', 'Darwin'],
  G9: ['Einstein', 'Curie'],
  G10: ['Hawking', 'Sagan'],
  G11: ['Aristotle', 'Plato'],
  G12: ['Socrates', 'Archimedes'],
}

const SHS_STRANDS = ['STEM', 'ABM', 'HUMSS', 'GAS', 'TVL-ICT']

const PREVIOUS_SCHOOLS = [
  'St. Catherine Academy', 'Holy Cross School', 'Divine Shepherd Institute', 'Maria Montessori School',
  'Colegio de San Lorenzo', 'Philippine Christian Academy', 'Assumption Montessori', 'Claret Preparatory',
  'Aurora Public Elementary', 'Barangay San Jose Elementary', 'Quezon Memorial School',
]

function fullName(first, middle, last) {
  return `${last}, ${first} ${middle}.`
}

function generateLRN(index) {
  // 12 digits; start with region code
  const regionCode = '1360' // NCR pseudo
  const base = (100000000000 + index * 7919 + 131313).toString().slice(-8)
  return regionCode + base
}

function generateStudentID(index, sy) {
  const yr = sy.split('-')[1]
  return `${yr}-${String(5000 + index).padStart(5, '0')}`
}

// ---- Sections ----
export const sections = (() => {
  const list = []
  let sid = 1
  for (const gl of GRADE_LEVELS) {
    const themes = SECTION_THEMES[gl.id] || ['Main']
    const strands = gl.department === 'Senior High' ? SHS_STRANDS : [null]
    for (const theme of themes) {
      for (const strand of strands) {
        const sectionName = strand ? `${strand}-${theme}` : theme
        list.push({
          id: `SEC-${String(sid).padStart(4, '0')}`,
          gradeLevelId: gl.id,
          name: sectionName,
          strand,
          adviser: `${pick(['Mr.', 'Ms.', 'Mrs.'])} ${pick(SURNAMES)}`,
          adviserEmail: `${pick(SURNAMES).toLowerCase()}.adviser@avasolutions.ph`,
          capacity: randInt(28, 42),
          room: `${pick(['A', 'B', 'C', 'D'])}-${randInt(101, 410)}`,
          schedule: pick(['7:30 AM – 3:30 PM', '7:00 AM – 4:00 PM', '8:00 AM – 4:30 PM']),
        })
        sid++
      }
    }
  }
  return list
})()

// ---- Students ----
export const students = (() => {
  const list = []
  for (let i = 0; i < 184; i++) {
    const gender = rand() > 0.49 ? 'M' : 'F'
    const first = gender === 'M' ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F)
    const middle = pick(MIDDLE_INITIALS)
    const last = pick(SURNAMES)
    const gl = pick(GRADE_LEVELS)
    const validSections = sections.filter((s) => s.gradeLevelId === gl.id)
    const sec = pick(validSections)
    const enrolledDate = new Date(2025, 6, randInt(1, 30)).toISOString()
    const birthYearBase = 2025 - (gl.order + 4)
    const birthday = new Date(birthYearBase, randInt(0, 11), randInt(1, 28)).toISOString().slice(0, 10)

    const parentLast = last
    const fatherFirst = pick(FIRST_NAMES_M)
    const motherFirst = pick(FIRST_NAMES_F)

    const status = (() => {
      const r = rand()
      if (r < 0.8) return 'ACTIVE'
      if (r < 0.9) return 'INACTIVE'
      if (r < 0.95) return 'TRANSFERRED'
      return 'GRADUATED'
    })()

    list.push({
      id: generateStudentID(i, 'SY-2025-2026'),
      lrn: generateLRN(i),
      firstName: first,
      middleName: `${middle}.`,
      middleInitial: middle,
      lastName: last,
      fullName: fullName(first, middle, last),
      gender,
      birthday,
      birthplace: `${pick(CITIES)}, Philippines`,
      nationality: 'Filipino',
      religion: pick(['Roman Catholic', 'Christian', 'Iglesia ni Cristo', 'Muslim', 'Born Again']),
      gradeLevelId: gl.id,
      sectionId: sec?.id,
      schoolYearId: 'SY-2025-2026',
      status,
      enrolledAt: enrolledDate,
      photo: null, // placeholder in UI
      address: {
        street: `${randInt(10, 999)} ${pick(['Aurora', 'Katipunan', 'EDSA', 'Ortigas', 'Shaw', 'Marcos Hwy'])} St.`,
        barangay: pick(BARANGAYS),
        city: pick(CITIES),
        province: pick(PROVINCES),
        zip: String(randInt(1000, 1900)),
      },
      contact: {
        phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
        email: `${first}.${last}@student.avasolutions.ph`.toLowerCase().replace(/\s+/g, ''),
      },
      guardian: {
        father: {
          name: `${fatherFirst} ${pick(MIDDLE_INITIALS)}. ${parentLast}`,
          occupation: pick(['Engineer', 'Driver', 'OFW', 'Businessman', 'Government Employee', 'Teacher', 'Call Center Agent']),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
          email: `${fatherFirst}.${parentLast}@email.com`.toLowerCase(),
        },
        mother: {
          name: `${motherFirst} ${pick(MIDDLE_INITIALS)}. ${parentLast}`,
          occupation: pick(['Housewife', 'Nurse', 'Teacher', 'Accountant', 'OFW', 'Business Owner', 'Doctor']),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
          email: `${motherFirst}.${parentLast}@email.com`.toLowerCase(),
        },
        primaryContact: rand() > 0.4 ? 'mother' : 'father',
        emergencyContact: {
          name: `${pick(FIRST_NAMES_F)} ${parentLast}`,
          relationship: pick(['Aunt', 'Uncle', 'Grandmother', 'Grandfather']),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
        },
      },
      academic: {
        previousSchool: pick(PREVIOUS_SCHOOLS),
        previousGwa: (85 + rand() * 13).toFixed(2),
        honors: rand() > 0.75 ? pick(['With Honors', 'With High Honors', 'With Highest Honors']) : null,
      },
      documents: {
        psa: rand() > 0.05,
        form137: rand() > 0.3,
        form138: rand() > 0.2,
        goodMoral: rand() > 0.25,
        idPhoto: rand() > 0.1,
        medical: rand() > 0.4,
      },
      history: [
        { schoolYear: 'SY-2024-2025', gradeLevel: GRADE_LEVELS[Math.max(gl.order - 1, 0)].label, section: 'Previous Section', status: 'Promoted' },
        { schoolYear: 'SY-2023-2024', gradeLevel: GRADE_LEVELS[Math.max(gl.order - 2, 0)].label, section: 'Older Section', status: 'Promoted' },
      ],
    })
  }
  return list
})()

// Keep section student counts in sync
sections.forEach((s) => {
  s.studentCount = students.filter((st) => st.sectionId === s.id && st.status === 'ACTIVE').length
})

// ---- Enrollment applications ----
export const enrollmentApplications = (() => {
  const list = []
  const statuses = ['PENDING', 'FOR_REVIEW', 'APPROVED', 'REJECTED', 'ENROLLED']
  for (let i = 0; i < 36; i++) {
    const gender = rand() > 0.5 ? 'M' : 'F'
    const first = gender === 'M' ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F)
    const last = pick(SURNAMES)
    const gl = pick(GRADE_LEVELS)
    const status = pick(statuses)
    const submittedAt = new Date(2026, 0, randInt(1, 105)).toISOString()
    list.push({
      id: `APP-${new Date().getFullYear()}-${String(1001 + i).padStart(4, '0')}`,
      applicantName: `${last}, ${first}`,
      firstName: first,
      lastName: last,
      lrn: generateLRN(1000 + i),
      gender,
      gradeLevelId: gl.id,
      type: i % 4 === 0 ? 'New' : 'Re-enrollment',
      status,
      submittedAt,
      previousSchool: pick(PREVIOUS_SCHOOLS),
      guardian: `${pick([...FIRST_NAMES_M, ...FIRST_NAMES_F])} ${last}`,
      contact: `+63 9${randInt(10, 99)} ${randInt(1000000, 9999999)}`,
      requirements: {
        psa: rand() > 0.15,
        form137: rand() > 0.3,
        form138: rand() > 0.25,
        goodMoral: rand() > 0.35,
        idPhoto: rand() > 0.15,
      },
      notes: rand() > 0.7 ? 'Please expedite — family relocating.' : '',
      reviewer: status !== 'PENDING' ? pick(['R. Mendoza', 'E. Cruz', 'M. Villanueva']) : null,
    })
  }
  return list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
})()

// ---- Grades (quarterly) ----
const SUBJECTS_ELEM = ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'MAPEH', 'Edukasyon sa Pagpapakatao', 'Mother Tongue']
const SUBJECTS_JHS = ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'MAPEH', 'Values Education', 'Technology & Livelihood Education']
const SUBJECTS_SHS = ['Oral Communication', 'General Mathematics', 'Earth & Life Science', 'Physical Science', 'Philippine Politics', 'Media & Information Literacy', 'PE & Health', 'Personal Development']

function subjectsFor(glId) {
  const order = GRADE_LEVELS.find((g) => g.id === glId)?.order ?? 0
  if (order <= 7) return SUBJECTS_ELEM
  if (order <= 11) return SUBJECTS_JHS
  return SUBJECTS_SHS
}

export const grades = students.flatMap((s) => {
  const subs = subjectsFor(s.gradeLevelId)
  return subs.map((sub) => {
    const q1 = randInt(78, 97)
    const q2 = Math.max(75, Math.min(99, q1 + randInt(-5, 5)))
    const q3 = Math.max(75, Math.min(99, q2 + randInt(-4, 6)))
    const q4 = Math.max(75, Math.min(99, q3 + randInt(-3, 5)))
    const final = Math.round((q1 + q2 + q3 + q4) / 4)
    return {
      studentId: s.id,
      subject: sub,
      q1, q2, q3, q4, final,
      remarks: final >= 75 ? 'Passed' : 'Failed',
      schoolYearId: s.schoolYearId,
    }
  })
})

// ---- Attendance ----
const today = new Date()
export const attendance = (() => {
  const list = []
  for (let d = 0; d < 20; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() - d)
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue
    students.forEach((s) => {
      if (s.status !== 'ACTIVE') return
      const r = rand()
      let status = 'PRESENT'
      if (r > 0.97) status = 'ABSENT'
      else if (r > 0.93) status = 'LATE'
      else if (r > 0.90) status = 'EXCUSED'
      list.push({
        id: `ATT-${s.id}-${date.toISOString().slice(0, 10)}`,
        studentId: s.id,
        sectionId: s.sectionId,
        gradeLevelId: s.gradeLevelId,
        date: date.toISOString().slice(0, 10),
        status,
        timeIn: status === 'PRESENT' || status === 'LATE' ? (status === 'LATE' ? '7:42 AM' : '7:15 AM') : null,
        notifiedParent: status === 'ABSENT' || status === 'LATE' ? rand() > 0.3 : false,
      })
    })
  }
  return list
})()

// ---- Documents ----
export const documentRequests = (() => {
  const list = []
  const types = ['GOOD_MORAL', 'CERT_ENROLLMENT', 'REPORT_CARD', 'FORM_137', 'TRANSCRIPT']
  const statuses = ['PENDING', 'PROCESSING', 'READY', 'RELEASED']
  for (let i = 0; i < 42; i++) {
    const s = pick(students)
    const type = pick(types)
    const submitted = new Date(today)
    submitted.setDate(today.getDate() - randInt(0, 14))
    const estDays = ({ GOOD_MORAL: 3, CERT_ENROLLMENT: 2, REPORT_CARD: 5, FORM_137: 7, TRANSCRIPT: 5 })[type]
    const eta = new Date(submitted)
    eta.setDate(submitted.getDate() + estDays)
    list.push({
      id: `DOC-${new Date().getFullYear()}-${String(3000 + i).padStart(4, '0')}`,
      referenceCode: `LR${Math.floor(100000 + rand() * 900000)}`,
      studentId: s.id,
      studentName: s.fullName,
      gradeLevel: GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)?.label,
      type,
      purpose: pick(['Transfer', 'Scholarship Application', 'College Application', 'Personal Record', 'Enrollment']),
      status: pick(statuses),
      requestedAt: submitted.toISOString(),
      estimatedRelease: eta.toISOString(),
      copies: randInt(1, 3),
      fee: randInt(50, 250),
      requestedBy: `${s.guardian.mother.name}`,
    })
  }
  return list.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
})()

// ---- Activities ----
export const activities = [
  { id: 1, type: 'enrollment', actor: 'R. Mendoza', action: 'approved enrollment application', target: 'APP-2026-1023', at: 'a few minutes ago', tone: 'success' },
  { id: 2, type: 'document', actor: 'E. Cruz', action: 'marked Form 137 request as ready', target: 'DOC-2026-3012', at: '22 minutes ago', tone: 'info' },
  { id: 3, type: 'student', actor: 'System', action: 'archived inactive record', target: students[12]?.fullName, at: '1 hour ago', tone: 'muted' },
  { id: 4, type: 'grade', actor: 'Ms. Villanueva', action: 'submitted Q3 grades for Grade 9 — Einstein', target: '32 students', at: '3 hours ago', tone: 'primary' },
  { id: 5, type: 'attendance', actor: 'Mr. Santos', action: 'flagged 4 consecutive absences', target: students[4]?.fullName, at: '5 hours ago', tone: 'warn' },
  { id: 6, type: 'enrollment', actor: 'Applicant', action: 'submitted new enrollment', target: 'APP-2026-1041', at: 'Yesterday', tone: 'neutral' },
  { id: 7, type: 'section', actor: 'Admin', action: 'created new section Grade 11 STEM-Archimedes', target: 'SEC-0044', at: '2 days ago', tone: 'neutral' },
]

// ---- KPI helpers ----
export function computeKpis() {
  const totalStudents = students.length
  const newEnrollees = enrollmentApplications.filter((a) => a.type === 'New' && ['ENROLLED', 'APPROVED'].includes(a.status)).length
  const pendingApprovals = enrollmentApplications.filter((a) => ['PENDING', 'FOR_REVIEW'].includes(a.status)).length
  const pendingDocs = documentRequests.filter((d) => d.status !== 'RELEASED').length
  const sectionCount = sections.length
  return { totalStudents, newEnrollees, pendingApprovals, pendingDocs, sectionCount }
}

export function studentsPerGradeLevel() {
  return GRADE_LEVELS.map((gl) => ({
    label: gl.label,
    short: gl.label.replace('Grade ', 'G').replace('Kindergarten', 'K').replace('Preschool', 'Pre'),
    value: students.filter((s) => s.gradeLevelId === gl.id && s.status === 'ACTIVE').length,
    department: gl.department,
  }))
}

export function genderDistribution() {
  const m = students.filter((s) => s.gender === 'M').length
  const f = students.filter((s) => s.gender === 'F').length
  return { male: m, female: f }
}

export function enrollmentTrend() {
  // Returns last 10 "weeks" enrolled count for line chart
  return Array.from({ length: 10 }, (_, i) => ({
    label: `W${i + 1}`,
    value: 12 + Math.round(Math.sin(i / 1.4) * 8) + randInt(3, 14),
  }))
}
