import Badge from './Badge.jsx'
import { ENROLLMENT_STATUSES, STUDENT_STATUSES, DOCUMENT_STATUSES } from '../../data/constants.js'

const MAP = {
  enrollment: Object.fromEntries(ENROLLMENT_STATUSES.map((s) => [s.id, s])),
  student: Object.fromEntries(STUDENT_STATUSES.map((s) => [s.id, s])),
  document: Object.fromEntries(DOCUMENT_STATUSES.map((s) => [s.id, s])),
}

export default function StatusBadge({ type = 'enrollment', value }) {
  const status = MAP[type]?.[value]
  if (!status) return <Badge tone="muted" dot>{value}</Badge>
  return (
    <Badge tone={status.tone} dot>
      {status.label}
    </Badge>
  )
}
