/**
 * Persist analysis history in localStorage. No external APIs.
 * All entries are normalized via analysisSchema. Corrupted entries are skipped.
 */

import { normalizeEntry } from './analysisSchema'

const STORAGE_KEY = 'placement-readiness-history'

/**
 * @returns {{ entries: import('./analysisSchema').AnalysisEntry[], skippedCount: number }}
 */
export function getHistory() {
  let skippedCount = 0
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { entries: [], skippedCount: 0 }
    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed) ? parsed : []
    const entries = []
    for (const item of list) {
      const normalized = normalizeEntry(item)
      if (normalized) entries.push(normalized)
      else skippedCount++
    }
    return { entries, skippedCount }
  } catch {
    return { entries: [], skippedCount: 0 }
  }
}

/**
 * @param { import('./analysisSchema').AnalysisEntry } entry - will be normalized before save
 */
export function saveEntry(entry) {
  const normalized = normalizeEntry(entry)
  if (!normalized) return null
  const { entries } = getHistory()
  const newList = [normalized, ...entries]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newList))
    return normalized.id
  } catch (e) {
    console.warn('Failed to save to localStorage', e)
    return null
  }
}

function getRawList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/**
 * @param { string } id
 * @returns { import('./analysisSchema').AnalysisEntry | null }
 */
export function getEntryById(id) {
  const { entries } = getHistory()
  const fromList = entries.find(e => e.id === id)
  if (fromList) return fromList
  const raw = getRawList().find(e => e && e.id === id)
  return normalizeEntry(raw ?? null)
}

/**
 * Update an existing entry by id. Persists normalized entry.
 * @param { import('./analysisSchema').AnalysisEntry } entry
 */
export function updateEntry(entry) {
  const normalized = normalizeEntry(entry)
  if (!normalized) return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const list = raw ? JSON.parse(raw) : []
    if (!Array.isArray(list)) return
    const index = list.findIndex(e => e && e.id === normalized.id)
    if (index === -1) return
    const next = [...list]
    next[index] = normalized
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (e) {
    console.warn('Failed to update localStorage', e)
  }
}

export { STORAGE_KEY }
