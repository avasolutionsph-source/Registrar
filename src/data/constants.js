// Centralized constants. Replace with API-backed enums when backend lands.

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
  { id: 'FORM_137', label: 'Permanent Record (Form 137)', days: 7 },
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

export const ROLES = {
  REGISTRAR: { id: 'REGISTRAR', label: 'Registrar', color: 'ink' },
}

// Registrar is the only role — has access to every module.
export const ROLE_PERMISSIONS = {
  REGISTRAR: ['dashboard', 'students', 'enrollment', 'sections', 'grades', 'attendance', 'documents', 'school-years', 'reports', 'settings'],
}
