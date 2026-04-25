// Realistic Philippine school mock data. Structured so API replacement is one-liner.
import {
  GRADE_LEVELS, SCHOOL_INFO,
  SUBJECTS_ELEM, SUBJECTS_JHS, SUBJECTS_SHS_CORE, SUBJECTS_SHS_APPLIED, SUBJECTS_SHS_SPECIALIZED,
  subjectsForGrade,
} from './constants.js'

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
  'Penafrancia', 'San Felipe', 'Sta. Cruz', 'San Isidro', 'Bagong Silang', 'Concepcion Pequeña', 'San Jose', 'Triangulo',
  'Tabuco', 'Dinaga', 'Calauag', 'Pacol', 'Carolina', 'Mabolo', 'Lerma',
]
const CITIES = ['Naga City', 'Pili', 'Magarao', 'Camaligan', 'Canaman', 'Gainza', 'Milaor', 'Minalabac']
const PROVINCES = ['Camarines Sur']

const MIDDLE_INITIALS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const SECTION_THEMES = {
  PRESCHOOL: ['Sunflower', 'Daisy', 'Rosebud'],
  KINDER: ['Acacia', 'Narra', 'Molave'],
  G1: ['Sampaguita', 'Ilang-ilang'],
  G2: ['Orchid', 'Gumamela'],
  G3: ['Jasmine', 'Dahlia'],
  G4: ['Mabini', 'Bonifacio'],
  G5: ['Rizal', 'Del Pilar'],
  G6: ['Luna', 'Aguinaldo'],
  G7: ['Aquinas', 'Copernicus'],
  G8: ['Newton', 'Darwin'],
  G9: ['Einstein', 'Curie'],
  G10: ['Hawking', 'Sagan'],
  G11: ['Aristotle', 'Plato'],
  G12: ['Socrates', 'Archimedes'],
}

const SHS_STRANDS = ['STEM', 'ABM', 'HUMSS', 'GAS', 'TVL-ICT']

const PREVIOUS_SCHOOLS = [
  { name: 'St. Catherine Academy', address: 'Naga City, Camarines Sur' },
  { name: 'Holy Cross School', address: 'Pili, Camarines Sur' },
  { name: 'Divine Shepherd Institute', address: 'Magarao, Camarines Sur' },
  { name: 'Maria Montessori School', address: 'Naga City, Camarines Sur' },
  { name: 'Colegio de San Lorenzo', address: 'Camaligan, Camarines Sur' },
  { name: 'Philippine Christian Academy', address: 'Canaman, Camarines Sur' },
  { name: 'Aurora Public Elementary', address: 'Naga City, Camarines Sur' },
  { name: 'Camarines Sur National High School', address: 'Pili, Camarines Sur' },
  { name: 'Universidad de Sta. Isabel', address: 'Naga City, Camarines Sur' },
]

const EDUCATIONAL_ATTAINMENTS = [
  'Elementary Graduate', 'High School Graduate', 'Vocational',
  'College Undergraduate', 'College Graduate', 'Master\'s Degree',
]
const OCCUPATIONS_M = ['Engineer', 'Driver', 'OFW', 'Businessman', 'Government Employee', 'Teacher', 'Call Center Agent', 'Farmer', 'Carpenter', 'Mechanic']
const OCCUPATIONS_F = ['Housewife', 'Nurse', 'Teacher', 'Accountant', 'OFW', 'Business Owner', 'Doctor', 'Cashier', 'Sari-sari Store Owner', 'Government Employee']

function fullName(first, middle, last) {
  return `${last}, ${first} ${middle}.`
}

function generateLRN(index) {
  const regionCode = '1360' // Bicol pseudo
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
        const adviserPrefix = pick(['Mr.', 'Ms.', 'Mrs.'])
        const adviserSurname = pick(SURNAMES)
        list.push({
          id: `SEC-${String(sid).padStart(4, '0')}`,
          gradeLevelId: gl.id,
          name: sectionName,
          strand,
          adviser: `${adviserPrefix} ${adviserSurname}`,
          adviserId: null, // backfilled below
          adviserEmail: `${adviserSurname.toLowerCase()}.adviser@nps.edu.ph`,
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

// ---- Teachers ----
// Subject teachers + advisers. Each teacher may teach 1–3 subjects across multiple sections.
export const teachers = (() => {
  const list = []
  for (let i = 0; i < 36; i++) {
    const isMale = rand() > 0.55
    const first = isMale ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F)
    const last = pick(SURNAMES)
    const mid = pick(MIDDLE_INITIALS)
    const honorific = isMale ? 'Mr.' : pick(['Ms.', 'Mrs.'])
    const id = `TCH-${String(1000 + i)}`
    list.push({
      id,
      firstName: first,
      middleInitial: mid,
      lastName: last,
      gender: isMale ? 'M' : 'F',
      fullName: `${first} ${mid}. ${last}`,
      displayName: `${honorific} ${last}`,
      honorific,
      email: `${first}.${last}@nps.edu.ph`.toLowerCase(),
      phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
      department: pick(['Early Years', 'Elementary', 'Junior High', 'Senior High']),
      employeeNo: `EMP-${String(2000 + i)}`,
      hiredAt: new Date(2018 + randInt(0, 7), randInt(0, 11), randInt(1, 28)).toISOString().slice(0, 10),
    })
  }
  return list
})()

// Assign each section an adviser from teachers (best-effort by department).
sections.forEach((s, idx) => {
  const gl = GRADE_LEVELS.find((g) => g.id === s.gradeLevelId)
  const candidates = teachers.filter((t) => t.department === gl?.department)
  const t = (candidates.length ? candidates : teachers)[idx % (candidates.length || teachers.length)]
  s.adviserId = t.id
  s.adviser = `${t.honorific} ${t.lastName}`
  s.adviserEmail = t.email
})

// ---- Teacher subject assignments ----
// For each section, assign a teacher per subject. Stored as a flat list of
// { id, teacherId, sectionId, subject, schoolYearId }.
export const teacherAssignments = (() => {
  const list = []
  let id = 1
  for (const sec of sections) {
    const gl = GRADE_LEVELS.find((g) => g.id === sec.gradeLevelId)
    const subs = subjectsForGrade(sec.gradeLevelId)
    for (const sub of subs) {
      const candidates = teachers.filter((t) => t.department === gl?.department) || teachers
      const teacher = candidates[(id + sub.length) % candidates.length] || teachers[0]
      list.push({
        id: `ASG-${String(1000 + id)}`,
        teacherId: teacher.id,
        sectionId: sec.id,
        subject: sub,
        schoolYearId: 'SY-2025-2026',
      })
      id++
    }
    // SHS specialized subjects per strand
    if (sec.strand && SUBJECTS_SHS_SPECIALIZED[sec.strand]) {
      for (const sub of SUBJECTS_SHS_SPECIALIZED[sec.strand]) {
        const teacher = teachers[(id * 3) % teachers.length]
        list.push({
          id: `ASG-${String(1000 + id)}`,
          teacherId: teacher.id,
          sectionId: sec.id,
          subject: sub,
          schoolYearId: 'SY-2025-2026',
        })
        id++
      }
    }
  }
  return list
})()

// ---- Students ----
const today = new Date()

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
    const birthday = new Date(birthYearBase, randInt(0, 11), randInt(1, 28))
    const birthplace = `${pick(CITIES)}, ${pick(PROVINCES)}`
    const baptismDate = new Date(birthYearBase, randInt(0, 11), randInt(1, 28))
    const baptismPlace = pick([
      'Naga Metropolitan Cathedral', 'Penafrancia Basilica', 'Sta. Clara Parish',
      'San Francisco Parish', 'Holy Cross Parish',
    ])

    const parentLast = last
    const fatherFirst = pick(FIRST_NAMES_M)
    const motherFirst = pick(FIRST_NAMES_F)
    const motherMaidenLast = pick(SURNAMES.filter((s) => s !== parentLast))

    const status = (() => {
      const r = rand()
      if (r < 0.78) return 'ACTIVE'
      if (r < 0.86) return 'INACTIVE'
      if (r < 0.92) return 'TRANSFERRED'
      if (r < 0.98) return 'GRADUATED'
      return 'ARCHIVED'
    })()

    const isNew = i % 4 === 0
    const previousSchoolEntry = pick(PREVIOUS_SCHOOLS)

    const totalDays = 200
    const daysPresent = randInt(150, 198)
    const promotion = (() => {
      if (status === 'GRADUATED') return 'Graduated'
      if (status === 'TRANSFERRED') return 'Transferred'
      if (status === 'INACTIVE') return 'Conditional'
      return 'Promoted'
    })()

    list.push({
      id: generateStudentID(i, 'SY-2025-2026'),
      lrn: generateLRN(i),
      firstName: first,
      middleName: `${middle}.`,
      middleInitial: middle,
      lastName: last,
      nameExtension: rand() > 0.95 ? pick(['Jr.', 'III']) : '',
      fullName: fullName(first, middle, last),
      gender,
      birthday: birthday.toISOString().slice(0, 10),
      birthplace,
      baptism: { date: baptismDate.toISOString().slice(0, 10), place: baptismPlace },
      nationality: 'Filipino',
      religion: pick(['Roman Catholic', 'Christian', 'Iglesia ni Cristo', 'Muslim', 'Born Again']),
      gradeLevelId: gl.id,
      sectionId: sec?.id,
      schoolYearId: 'SY-2025-2026',
      status,
      isNewEnrollee: isNew,
      enrolledAt: enrolledDate,
      dateOfAdmission: enrolledDate.slice(0, 10),
      yearEnrolled: 2025 - gl.order,
      photo: null,
      messengerId: `${first.toLowerCase()}.${last.toLowerCase()}`,
      address: {
        street: `${randInt(10, 999)} ${pick(['Magsaysay', 'Penafrancia', 'Maharlika', 'Diversion', 'Roxas'])} St.`,
        barangay: pick(BARANGAYS),
        city: pick(CITIES),
        province: pick(PROVINCES),
        zip: String(randInt(4400, 4499)),
      },
      contact: {
        phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
        email: `${first}.${last}@student.nps.edu.ph`.toLowerCase().replace(/\s+/g, ''),
      },
      guardian: {
        father: {
          name: `${fatherFirst} ${pick(MIDDLE_INITIALS)}. ${parentLast}`,
          firstName: fatherFirst,
          lastName: parentLast,
          occupation: pick(OCCUPATIONS_M),
          education: pick(EDUCATIONAL_ATTAINMENTS),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
          email: `${fatherFirst}.${parentLast}@email.com`.toLowerCase(),
          messenger: `${fatherFirst.toLowerCase()}.${parentLast.toLowerCase()}`,
        },
        mother: {
          name: `${motherFirst} ${pick(MIDDLE_INITIALS)}. ${parentLast}`,
          maidenName: `${motherFirst} ${pick(MIDDLE_INITIALS)}. ${motherMaidenLast}`,
          firstName: motherFirst,
          lastName: parentLast,
          maidenLastName: motherMaidenLast,
          occupation: pick(OCCUPATIONS_F),
          education: pick(EDUCATIONAL_ATTAINMENTS),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
          email: `${motherFirst}.${parentLast}@email.com`.toLowerCase(),
          messenger: `${motherFirst.toLowerCase()}.${parentLast.toLowerCase()}`,
        },
        primaryContact: rand() > 0.4 ? 'mother' : 'father',
        emergencyContact: {
          name: `${pick(FIRST_NAMES_F)} ${parentLast}`,
          relationship: pick(['Aunt', 'Uncle', 'Grandmother', 'Grandfather']),
          phone: `+63 9${randInt(10, 99)} ${randInt(100, 999)} ${randInt(1000, 9999)}`,
        },
      },
      academic: {
        previousSchool: previousSchoolEntry.name,
        previousSchoolAddress: previousSchoolEntry.address,
        previousGwa: (85 + rand() * 13).toFixed(2),
        honors: rand() > 0.78 ? pick(['With Honors', 'With High Honors', 'With Highest Honors']) : null,
      },
      // For ESC subsidy / billing — these track which DepEd subjects are subsidized
      esc: {
        eligible: gl.department === 'Junior High' && rand() > 0.4,
        subjects: { Fil: randInt(82, 96), Eng: randInt(82, 96), Math: randInt(80, 95), Sci: randInt(80, 95) },
      },
      // NCAE — only for G9/G10
      ncae: ['G9', 'G10'].includes(gl.id) ? {
        CES: randInt(75, 99), Fil: randInt(75, 99), Eng: randInt(75, 99),
        Math: randInt(75, 99), Sci: randInt(75, 99), AP: randInt(75, 99), TLE: randInt(75, 99),
      } : null,
      attendanceSummary: {
        totalDays,
        daysPresent,
        daysAbsent: totalDays - daysPresent,
        average: ((daysPresent / totalDays) * 100).toFixed(1),
      },
      promotion,
      remarks: status === 'GRADUATED'
        ? 'Completed all requirements'
        : status === 'TRANSFERRED'
          ? 'Transferred mid-year'
          : status === 'INACTIVE'
            ? 'Withdrew due to relocation'
            : 'In good standing',
      documents: {
        psa: rand() > 0.05,
        form137: rand() > 0.3,
        form138: rand() > 0.2,
        goodMoral: rand() > 0.25,
        idPhoto: rand() > 0.1,
        medical: rand() > 0.4,
      },
      history: [
        { schoolYear: 'SY-2024-2025', gradeLevel: GRADE_LEVELS[Math.max(gl.order - 1, 0)].label, section: 'Previous Section', status: 'Promoted', daysPresent: randInt(180, 200), average: (88 + rand() * 8).toFixed(2) },
        { schoolYear: 'SY-2023-2024', gradeLevel: GRADE_LEVELS[Math.max(gl.order - 2, 0)].label, section: 'Older Section', status: 'Promoted', daysPresent: randInt(180, 200), average: (88 + rand() * 8).toFixed(2) },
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
    const prev = pick(PREVIOUS_SCHOOLS)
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
      previousSchool: prev.name,
      previousSchoolAddress: prev.address,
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

// ---- Grades (quarterly) — DepEd-aligned subjects, with teacher attribution ----
function subjectsForStudent(student) {
  const sec = sections.find((s) => s.id === student.sectionId)
  const base = subjectsForGrade(student.gradeLevelId)
  if (sec?.strand && SUBJECTS_SHS_SPECIALIZED[sec.strand]) {
    return [...base, ...SUBJECTS_SHS_SPECIALIZED[sec.strand]]
  }
  return base
}

function teacherForSubject(sectionId, subject) {
  return teacherAssignments.find((a) => a.sectionId === sectionId && a.subject === subject)
}

export const grades = students.flatMap((s) => {
  const subs = subjectsForStudent(s)
  return subs.map((sub) => {
    const q1 = randInt(78, 97)
    const q2 = Math.max(75, Math.min(99, q1 + randInt(-5, 5)))
    const q3 = Math.max(75, Math.min(99, q2 + randInt(-4, 6)))
    const q4 = Math.max(75, Math.min(99, q3 + randInt(-3, 5)))
    const final = Math.round((q1 + q2 + q3 + q4) / 4)
    const assign = teacherForSubject(s.sectionId, sub)
    return {
      id: `GRD-${s.id}-${sub.replace(/\s+/g, '')}`.slice(0, 64),
      studentId: s.id,
      sectionId: s.sectionId,
      subject: sub,
      teacherId: assign?.teacherId || null,
      q1, q2, q3, q4,
      final,
      remarks: final >= 75 ? 'Passed' : 'Failed',
      schoolYearId: s.schoolYearId,
      // SF10 SHS lays out per-semester (S1 = Q1+Q2, S2 = Q3+Q4)
      s1Avg: Math.round((q1 + q2) / 2),
      s2Avg: Math.round((q3 + q4) / 2),
      lastSubmittedAt: new Date(today.getFullYear(), today.getMonth(), randInt(1, 28)).toISOString(),
    }
  })
})

// In-memory grade store helpers (frontend-only). Allows teacher portal to mutate.
export function findGrade(studentId, subject) {
  return grades.find((g) => g.studentId === studentId && g.subject === subject)
}

export function setGrade(studentId, subject, quarter, value, teacherId) {
  let g = findGrade(studentId, subject)
  if (!g) {
    const s = students.find((x) => x.id === studentId)
    g = {
      id: `GRD-${studentId}-${subject.replace(/\s+/g, '')}`.slice(0, 64),
      studentId, sectionId: s?.sectionId, subject, teacherId,
      q1: null, q2: null, q3: null, q4: null,
      final: null, remarks: null, schoolYearId: s?.schoolYearId,
    }
    grades.push(g)
  }
  g[quarter] = value
  if (teacherId) g.teacherId = teacherId
  const qs = [g.q1, g.q2, g.q3, g.q4].filter((x) => x != null)
  g.final = qs.length ? Math.round(qs.reduce((a, b) => a + b, 0) / qs.length) : null
  g.remarks = g.final == null ? null : g.final >= 75 ? 'Passed' : 'Failed'
  g.s1Avg = (g.q1 != null && g.q2 != null) ? Math.round((g.q1 + g.q2) / 2) : null
  g.s2Avg = (g.q3 != null && g.q4 != null) ? Math.round((g.q3 + g.q4) / 2) : null
  g.lastSubmittedAt = new Date().toISOString()
  return g
}

// ---- Attendance ----
export const attendance = (() => {
  const list = []
  for (let d = 0; d < 20; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() - d)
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
  { id: 3, type: 'grade', actor: 'Ms. Villanueva', action: 'submitted Q3 grades for Grade 9 — Einstein', target: '32 students', at: '3 hours ago', tone: 'primary' },
  { id: 4, type: 'attendance', actor: 'Mr. Santos', action: 'flagged 4 consecutive absences', target: students[4]?.fullName, at: '5 hours ago', tone: 'warn' },
  { id: 5, type: 'enrollment', actor: 'Applicant', action: 'submitted new enrollment', target: 'APP-2026-1041', at: 'Yesterday', tone: 'neutral' },
  { id: 6, type: 'section', actor: 'Admin', action: 'created new section Grade 11 STEM-Archimedes', target: 'SEC-0044', at: '2 days ago', tone: 'neutral' },
]

// ---- KPI helpers ----
export function computeKpis() {
  const totalStudents = students.length
  const newEnrollees = students.filter((s) => s.isNewEnrollee).length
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
  return Array.from({ length: 10 }, (_, i) => ({
    label: `W${i + 1}`,
    value: 12 + Math.round(Math.sin(i / 1.4) * 8) + randInt(3, 14),
  }))
}

// ---- Alumni ----
export const alumni = (() => {
  const out = []
  // Generate alumni per graduating level
  const levels = [
    { id: 'G6', label: 'Grade 6 Alumni', count: 28 },
    { id: 'G10', label: 'Grade 10 Alumni', count: 32 },
    { id: 'G12', label: 'Grade 12 Alumni', count: 24 },
  ]
  for (const lvl of levels) {
    for (let i = 0; i < lvl.count; i++) {
      const gender = rand() > 0.5 ? 'M' : 'F'
      const first = gender === 'M' ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F)
      const last = pick(SURNAMES)
      out.push({
        id: `ALU-${lvl.id}-${String(100 + i)}`,
        gradeLevelId: lvl.id,
        gradeLabel: lvl.label,
        name: `${last}, ${first}`,
        firstName: first,
        lastName: last,
        gender,
        gradYear: 2024 + (i % 3),
        gwa: (88 + rand() * 9).toFixed(2),
        honor: rand() > 0.7 ? pick(['With Honors', 'With High Honors', 'With Highest Honors']) : null,
      })
    }
  }
  return out
})()

// ---- "Not enrolled this SY" — students whose record exists but status is INACTIVE/TRANSFERRED ----
export const notEnrolledThisSY = students.filter((s) => ['INACTIVE', 'TRANSFERRED'].includes(s.status))
