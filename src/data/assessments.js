// Assessment store — DepEd-style class record per (section, subject, quarter).
// Persists to localStorage so a teacher's draft survives reloads.
//
// Shape per key:
// {
//   weights: { ww: 20, pt: 60, qa: 20 },           // must total 100
//   items: [
//     { id: 'a-xxx', component: 'ww'|'pt'|'qa', name: 'Quiz 1', maxScore: 20 }
//   ],
//   scores: { [studentId]: { [itemId]: number } }
// }

import { defaultWeightsForSubject, GRADE_COMPONENTS, transmuteGrade } from './constants.js'

const STORAGE_PREFIX = 'nps:assessments'

function key(sectionId, subject, quarter) {
  return `${STORAGE_PREFIX}:${sectionId}:${subject}:${quarter}`
}

function emptyBook(subject) {
  return {
    weights: { ...defaultWeightsForSubject(subject) },
    items: [],
    scores: {},
  }
}

export function loadBook(sectionId, subject, quarter) {
  if (!sectionId || !subject || !quarter) return emptyBook(subject)
  try {
    const raw = localStorage.getItem(key(sectionId, subject, quarter))
    if (!raw) return emptyBook(subject)
    const parsed = JSON.parse(raw)
    return {
      weights: parsed.weights || defaultWeightsForSubject(subject),
      items: Array.isArray(parsed.items) ? parsed.items : [],
      scores: parsed.scores || {},
    }
  } catch {
    return emptyBook(subject)
  }
}

export function saveBook(sectionId, subject, quarter, book) {
  if (!sectionId || !subject || !quarter) return
  localStorage.setItem(key(sectionId, subject, quarter), JSON.stringify(book))
}

let nextSeq = 1
export function newItemId() {
  return `a-${Date.now().toString(36)}-${(nextSeq++).toString(36)}`
}

// ---- Computation ----

export function componentTotals(book, componentId, studentId) {
  const items = book.items.filter((it) => it.component === componentId)
  let raw = 0, max = 0
  for (const it of items) {
    const s = book.scores?.[studentId]?.[it.id]
    if (s == null || s === '' || isNaN(Number(s))) continue
    raw += Number(s)
    max += Number(it.maxScore || 0)
  }
  return { raw, max, ps: max > 0 ? (raw / max) * 100 : null, hasItems: items.length > 0 }
}

// Returns { ww, pt, qa, initial, transmuted } for one student.
export function computeQuarterGrade(book, studentId) {
  const out = {}
  let initial = 0
  let weightUsed = 0
  for (const c of GRADE_COMPONENTS) {
    const t = componentTotals(book, c.id, studentId)
    out[c.id] = t
    const w = Number(book.weights[c.id] || 0)
    if (t.ps != null && w > 0) {
      initial += t.ps * (w / 100)
      weightUsed += w
    }
  }
  // If only some components have entries, scale up so partial drafts still
  // produce a meaningful preview (final submission should have all components).
  if (weightUsed > 0 && weightUsed < 100) {
    initial = (initial / weightUsed) * 100
  }
  // Only surface a grade once at least one component has an actual score.
  const hasAnyScore = GRADE_COMPONENTS.some((c) => out[c.id].ps != null)
  return {
    ...out,
    initial: hasAnyScore ? initial : null,
    transmuted: hasAnyScore ? transmuteGrade(initial) : null,
  }
}

// ---- Mutators ----

export function addItem(book, component, name, maxScore) {
  const item = { id: newItemId(), component, name: name || 'New item', maxScore: Number(maxScore) || 0 }
  return { ...book, items: [...book.items, item] }
}

export function removeItem(book, itemId) {
  const items = book.items.filter((it) => it.id !== itemId)
  const scores = { ...book.scores }
  for (const sid of Object.keys(scores)) {
    if (scores[sid]) {
      const { [itemId]: _gone, ...rest } = scores[sid]
      scores[sid] = rest
    }
  }
  return { ...book, items, scores }
}

export function updateItem(book, itemId, patch) {
  return {
    ...book,
    items: book.items.map((it) => it.id === itemId ? { ...it, ...patch } : it),
  }
}

export function setScore(book, studentId, itemId, value) {
  const scores = { ...book.scores }
  scores[studentId] = { ...(scores[studentId] || {}) }
  if (value === '' || value == null) delete scores[studentId][itemId]
  else scores[studentId][itemId] = Number(value)
  return { ...book, scores }
}

export function setWeights(book, weights) {
  return { ...book, weights: { ...weights } }
}
