/**
 * Test checklist for placement readiness platform.
 * Persisted in localStorage. Used to gate /prp/08-ship.
 */

const STORAGE_KEY = 'placement-readiness-test-checklist'

const DEFAULT_CHECKED = Array(10).fill(false)

/**
 * @returns {boolean[]}
 */
export function getTestChecklist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_CHECKED]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length !== 10) return [...DEFAULT_CHECKED]
    return parsed.map(Boolean)
  } catch {
    return [...DEFAULT_CHECKED]
  }
}

/**
 * @param {boolean[]} checked - length 10
 */
export function setTestChecklist(checked) {
  const list = Array.isArray(checked) && checked.length >= 10
    ? checked.slice(0, 10).map(Boolean)
    : [...DEFAULT_CHECKED]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (e) {
    console.warn('Failed to save test checklist', e)
  }
}

/**
 * @returns {boolean}
 */
export function allTestsPassed() {
  const list = getTestChecklist()
  return list.length === 10 && list.every(Boolean)
}

export function resetTestChecklist() {
  setTestChecklist(DEFAULT_CHECKED)
}

export { STORAGE_KEY }
