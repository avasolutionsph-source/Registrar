// Centralized constants. Replace with API-backed enums when backend lands.

export const SCHOOL_INFO = {
  name: 'Naga Parochial School',
  shortName: 'NPS',
  schoolId: '403875',
  district: 'District of Naga City',
  division: 'Camarines Sur',
  region: 'Region V — Bicol',
  address: 'Peñafrancia Avenue, Naga City, Camarines Sur',
}

export const GRADE_LEVELS = [
  { id: 'PRESCHOOL', label: 'Preschool', department: 'Early Years', order: 0 },
  { id: 'KINDER', label: 'Kindergarten', department: 'Early Years', order: 1 },
  { id: 'G1', label: 'Grade 1', department: 'Elementary', order: 2 },
  { id: 'G2', label: 'Grade 2', department: 'Elementary', order: 3 },
  { id: 'G3', label: 'Grade 3', department: 'Elementary', order: 4 },
  { id: 'G4', label: 'Grade 4', department: 'Elementary', order: 5 },
  { id: 'G5', label: 'Grade 5', department: 'Elementary', order: 6 },
  { id: 'G6', label: 'Grade 6', department: 'Elementary', order: 7 },
  { id: 'G7', label: 'Grade 7', department: 'Junior High', order: 8 },
  { id: 'G8', label: 'Grade 8', department: 'Junior High', order: 9 },
  { id: 'G9', label: 'Grade 9', department: 'Junior High', order: 10 },
  { id: 'G10', label: 'Grade 10', department: 'Junior High', order: 11 },
  { id: 'G11', label: 'Grade 11', department: 'Senior High', order: 12 },
  { id: 'G12', label: 'Grade 12', department: 'Senior High', order: 13 },
]

export const DEPARTMENTS = ['Early Years', 'Elementary', 'Junior High', 'Senior High']

export const ENROLLMENT_STATUSES = [
  { id: 'PENDING', label: 'Pending', tone: 'neutral' },
  { id: 'FOR_REVIEW', label: 'For Review', tone: 'info' },
  { id: 'APPROVED', label: 'Approved', tone: 'success' },
  { id: 'REJECTED', label: 'Rejected', tone: 'danger' },
  { id: 'ENROLLED', label: 'Enrolled', tone: 'primary' },
]

export const STUDENT_STATUSES = [
  { id: 'ACTIVE', label: 'Active', tone: 'success' },
  { id: 'INACTIVE', label: 'Inactive', tone: 'neutral' },
  { id: 'GRADUATED', label: 'Graduated', tone: 'info' },
  { id: 'TRANSFERRED', label: 'Transferred', tone: 'warn' },
  { id: 'ARCHIVED', label: 'Archived', tone: 'muted' },
]

export const DOCUMENT_REQUEST_TYPES = [
  { id: 'GOOD_MORAL', label: 'Good Moral Certificate', days: 3 },
  { id: 'CERT_ENROLLMENT', label: 'Certificate of Enrollment', days: 2 },
  { id: 'REPORT_CARD', label: 'Report Card (Form 138)', days: 5 },
  { id: 'FORM_137', label: 'Permanent Record (Form 137 / SF10)', days: 7 },
  { id: 'TRANSCRIPT', label: 'Transcript of Records', days: 5 },
]

export const DOCUMENT_STATUSES = [
  { id: 'PENDING', label: 'Pending', tone: 'neutral' },
  { id: 'PROCESSING', label: 'Processing', tone: 'info' },
  { id: 'READY', label: 'Ready for Release', tone: 'warn' },
  { id: 'RELEASED', label: 'Released', tone: 'success' },
]

export const SCHOOL_YEARS = [
  { id: 'SY-2025-2026', label: 'SY 2025–2026', start: '2025-08-04', end: '2026-05-22', active: true },
  { id: 'SY-2024-2025', label: 'SY 2024–2025', start: '2024-08-05', end: '2025-05-23', active: false, archived: false },
  { id: 'SY-2023-2024', label: 'SY 2023–2024', start: '2023-08-07', end: '2024-05-24', active: false, archived: true },
  { id: 'SY-2022-2023', label: 'SY 2022–2023', start: '2022-08-15', end: '2023-05-26', active: false, archived: true },
]

// DepEd K-12 learning areas (SF10-aligned).
export const SUBJECTS_ELEM = [
  'Mother Tongue', 'Filipino', 'English', 'Mathematics', 'Science',
  'Araling Panlipunan', 'EPP / TLE', 'MAPEH', 'Edukasyon sa Pagpapakatao',
]
export const SUBJECTS_JHS = [
  'Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan',
  'Edukasyon sa Pagpapakatao', 'Technology and Livelihood Education', 'MAPEH',
]
// SHS Core (DepEd K-12 SHS curriculum)
export const SUBJECTS_SHS_CORE = [
  'Oral Communication', 'Reading and Writing',
  'Komunikasyon at Pananaliksik sa Wika at Kulturang Pilipino',
  'Pagbasa at Pagsusuri ng Iba\'t Ibang Teksto Tungo sa Pananaliksik',
  '21st Century Literature from the Philippines and the World',
  'Contemporary Philippine Arts from the Regions',
  'Media and Information Literacy',
  'General Mathematics', 'Statistics and Probability',
  'Earth and Life Science', 'Physical Science',
  'Personal Development', 'Understanding Culture, Society and Politics',
  'Introduction to the Philosophy of the Human Person',
  'Physical Education and Health',
]
export const SUBJECTS_SHS_APPLIED = [
  'English for Academic and Professional Purposes',
  'Practical Research 1', 'Practical Research 2',
  'Filipino sa Piling Larang', 'Empowerment Technologies',
  'Entrepreneurship', 'Inquiries, Investigations and Immersion',
]
export const SUBJECTS_SHS_SPECIALIZED = {
  STEM: ['Pre-Calculus', 'Basic Calculus', 'General Biology 1', 'General Biology 2', 'General Chemistry 1', 'General Physics 1', 'General Physics 2'],
  ABM: ['Applied Economics', 'Business Ethics & Social Responsibility', 'Fundamentals of ABM 1', 'Fundamentals of ABM 2', 'Business Math', 'Business Finance', 'Organization & Management'],
  HUMSS: ['Creative Writing', 'Creative Nonfiction', 'World Religions', 'Disciplines & Ideas in Social Sciences', 'Philippine Politics & Governance', 'Community Engagement', 'Trends, Networks, and Critical Thinking'],
  GAS: ['Humanities 1', 'Humanities 2', 'Social Science 1', 'Applied Economics', 'Disaster Readiness', 'Elective 1', 'Elective 2'],
  'TVL-ICT': ['Computer Systems Servicing NC II', 'Animation NC II', 'Programming (.Net Tech.)', 'Illustration NC II', 'Technical Drafting NC II'],
}

export const SHS_STRANDS = ['STEM', 'ABM', 'HUMSS', 'GAS', 'TVL-ICT']
export const SHS_TRACKS = {
  STEM: 'Academic', ABM: 'Academic', HUMSS: 'Academic', GAS: 'Academic',
  'TVL-ICT': 'TVL',
}
export const SEMESTERS = [
  { id: 'S1', label: '1st Semester', quarters: ['Q1', 'Q2'] },
  { id: 'S2', label: '2nd Semester', quarters: ['Q3', 'Q4'] },
]
export const QUARTERS = [
  { id: 'Q1', label: '1st Quarter', short: '1st' },
  { id: 'Q2', label: '2nd Quarter', short: '2nd' },
  { id: 'Q3', label: '3rd Quarter', short: '3rd' },
  { id: 'Q4', label: '4th Quarter', short: '4th' },
]

// DepEd K-12 grading components (DO 8, s. 2015) — teachers encode raw scores
// per assessment item; the system computes the transmuted quarter grade.
// Components: Written Work (Quizzes), Performance Tasks (Activities/Projects),
// Quarterly Assessment (Exam).
export const GRADE_COMPONENTS = [
  { id: 'ww', label: 'Quizzes',    singular: 'Quiz',     deped: 'Written Work',          short: 'WW' },
  { id: 'pt', label: 'Activities', singular: 'Activity', deped: 'Performance Tasks',     short: 'PT' },
  { id: 'qa', label: 'Exam',       singular: 'Exam',     deped: 'Quarterly Assessment',  short: 'QA' },
]

// Weight presets per learning-area family. Editable per (section, subject).
export const GRADE_WEIGHT_PRESETS = {
  // DepEd default for Languages, AP, EsP
  'Languages / AP / EsP':       { ww: 30, pt: 50, qa: 20 },
  // DepEd default for Science, Math
  'Math / Science':             { ww: 40, pt: 40, qa: 20 },
  // DepEd default for MAPEH, EPP/TLE, ICT-specialization (Kenn's example)
  'MAPEH / TLE / ICT':          { ww: 20, pt: 60, qa: 20 },
  // SHS Core
  'SHS Core':                   { ww: 25, pt: 50, qa: 25 },
  // SHS Academic Track
  'SHS Academic Track':         { ww: 25, pt: 45, qa: 30 },
  // SHS TVL/Sports/Arts
  'SHS TVL / Sports / Arts':    { ww: 20, pt: 60, qa: 20 },
}

// Pick a sensible default preset given a subject name.
export function defaultWeightsForSubject(subject) {
  const s = (subject || '').toLowerCase()
  if (/(math|science|biology|chemistry|physics|calculus)/.test(s)) return GRADE_WEIGHT_PRESETS['Math / Science']
  if (/(mapeh|music|arts|p\.?e|health|tle|epp|ict|technology|livelihood|computer)/.test(s)) return GRADE_WEIGHT_PRESETS['MAPEH / TLE / ICT']
  return GRADE_WEIGHT_PRESETS['Languages / AP / EsP']
}

// DepEd transmutation (DO 8, s. 2015) — piecewise linear approximation:
// 0 → 60, 60 → 75 (passing), 100 → 100.
export function transmuteGrade(initial) {
  if (initial == null || isNaN(initial)) return null
  const v = Math.max(0, Math.min(100, Number(initial)))
  if (v >= 60) return Math.round(75 + (v - 60) * (25 / 40))
  return Math.round(60 + v * (15 / 60))
}

// Helper — returns DepEd subjects for a grade level id.
export function subjectsForGrade(glId) {
  const order = GRADE_LEVELS.find((g) => g.id === glId)?.order ?? 0
  if (order <= 1) return ['Language', 'Reading & Literacy', 'Mathematics', 'Makabansa', 'GMRC']
  if (order <= 7) return SUBJECTS_ELEM
  if (order <= 11) return SUBJECTS_JHS
  // SHS — return Core + Applied; specialized handled per strand
  return [...SUBJECTS_SHS_CORE, ...SUBJECTS_SHS_APPLIED]
}

export const ROLES = {
  REGISTRAR: { id: 'REGISTRAR', label: 'Registrar', color: 'ink' },
  TEACHER: { id: 'TEACHER', label: 'Subject Teacher', color: 'ochre' },
}

// Module-level access control. Teacher only sees their portal.
export const ROLE_PERMISSIONS = {
  REGISTRAR: [
    'dashboard', 'students', 'enrollment', 'sections', 'grades', 'attendance',
    'documents', 'school-years', 'reports', 'settings',
    'class-records', 'statistics', 'enrollment-details', 'teachers', 'sf10',
  ],
  TEACHER: ['teacher-dashboard', 'teacher-grades', 'teacher-classes'],
}
