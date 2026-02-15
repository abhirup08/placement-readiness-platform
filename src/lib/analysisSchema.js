/**
 * Standardized analysis entry schema and normalization.
 * Every saved entry conforms to this shape. Corrupted entries return null.
 */

/**
 * @typedef {{
 *   id: string,
 *   createdAt: string,
 *   updatedAt: string,
 *   company: string,
 *   role: string,
 *   jdText: string,
 *   extractedSkills: { coreCS: string[], languages: string[], web: string[], data: string[], cloud: string[], testing: string[], other: string[] },
 *   roundMapping: { roundTitle: string, focusAreas: string[], whyItMatters: string }[],
 *   checklist: { roundTitle: string, items: string[] }[],
 *   plan7Days: { day: number, focus: string, tasks: string[] }[],
 *   questions: string[],
 *   baseScore: number,
 *   skillConfidenceMap: Record<string, 'know'|'practice'>,
 *   finalScore: number,
 *   companyIntel?: object
 * }} AnalysisEntry
 */

export const CATEGORY_KEYS = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing', 'other']

const OLD_CATEGORY_TO_KEY = {
  'Core CS': 'coreCS',
  'Languages': 'languages',
  'Web': 'web',
  'Data': 'data',
  'Cloud/DevOps': 'cloud',
  'Testing': 'testing',
  'General fresher stack': 'other',
}

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

function emptyExtractedSkills() {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: [],
  }
}

/**
 * @param {unknown} raw - extractedSkills from extractSkills() or from stored entry
 * @returns {{ coreCS: string[], languages: string[], web: string[], data: string[], cloud: string[], testing: string[], other: string[] }}
 */
export function normalizeExtractedSkills(raw) {
  const out = emptyExtractedSkills()
  if (!raw || typeof raw !== 'object') {
    out.other = [...DEFAULT_OTHER_SKILLS]
    return out
  }
  const byCategory = raw.byCategory ?? raw
  const categoryNames = raw.categoryNames ?? Object.keys(byCategory)
  const isGeneralFresher = raw.isGeneralFresher === true ||
    (categoryNames.length === 1 && (categoryNames[0] === 'General fresher stack' || categoryNames[0] === 'other'))

  for (const cat of categoryNames) {
    const key = OLD_CATEGORY_TO_KEY[cat] ?? (cat === 'other' ? 'other' : null)
    if (!key) continue
    const arr = byCategory[cat] ?? byCategory[key]
    const list = Array.isArray(arr) ? arr : []
    if (key === 'other' && list.length === 0 && isGeneralFresher) {
      out.other = [...DEFAULT_OTHER_SKILLS]
    } else if (list.length > 0) {
      out[key] = list.filter(s => typeof s === 'string')
    }
  }

  const hasAny = CATEGORY_KEYS.some(k => (out[k]?.length ?? 0) > 0)
  if (!hasAny) {
    out.other = [...DEFAULT_OTHER_SKILLS]
  }
  return out
}

/**
 * @param {unknown} raw - roundMapping array from generateRoundMapping or stored
 * @returns {{ roundTitle: string, focusAreas: string[], whyItMatters: string }[]}
 */
export function normalizeRoundMapping(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(r => {
    const title = r.roundTitle ?? r.title ?? ''
    const desc = r.description ?? (Array.isArray(r.focusAreas) ? r.focusAreas.join(' ') : '')
    const focusAreas = Array.isArray(r.focusAreas) ? r.focusAreas : (desc ? [desc] : [])
    return {
      roundTitle: String(title),
      focusAreas: focusAreas.filter(s => typeof s === 'string'),
      whyItMatters: String(r.whyItMatters ?? ''),
    }
  }).filter(r => r.roundTitle || r.focusAreas.length > 0 || r.whyItMatters)
}

/**
 * @param {unknown} raw - checklist array
 * @returns {{ roundTitle: string, items: string[] }[]}
 */
export function normalizeChecklist(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(c => ({
    roundTitle: String(c.roundTitle ?? c.name ?? ''),
    items: Array.isArray(c.items) ? c.items.filter(s => typeof s === 'string') : [],
  }))
}

/**
 * @param {unknown} raw - plan or plan7Days array
 * @returns {{ day: number, focus: string, tasks: string[] }[]}
 */
export function normalizePlan7Days(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(p => {
    const focus = p.focus ?? p.title ?? ''
    const desc = p.description ?? ''
    const tasks = Array.isArray(p.tasks) ? p.tasks : (desc ? [desc] : [])
    return {
      day: Number(p.day) || 0,
      focus: String(focus),
      tasks: tasks.filter(s => typeof s === 'string'),
    }
  }).filter(p => p.day >= 1)
}

/**
 * Flatten extractedSkills (normalized) to array of skill strings for display and score.
 * @param {{ coreCS: string[], languages: string[], web: string[], data: string[], cloud: string[], testing: string[], other: string[] }} es
 */
export function getAllSkillsFromSchema(es) {
  if (!es || typeof es !== 'object') return []
  const out = []
  for (const k of CATEGORY_KEYS) {
    const arr = es[k]
    if (Array.isArray(arr)) out.push(...arr)
  }
  return out
}

/**
 * Compute finalScore from baseScore and skillConfidenceMap.
 * @param {number} baseScore
 * @param {Record<string, 'know' | 'practice'>} skillConfidenceMap
 * @param {string[]} allSkills
 */
export function computeFinalScore(baseScore, skillConfidenceMap, allSkills) {
  let knowCount = 0
  let practiceCount = 0
  for (const skill of allSkills) {
    const c = skillConfidenceMap?.[skill] ?? 'practice'
    if (c === 'know') knowCount++
    else practiceCount++
  }
  const delta = 2 * knowCount - 2 * practiceCount
  return Math.max(0, Math.min(100, baseScore + delta))
}

/**
 * Build a new analysis entry in canonical schema (for Analyze page).
 * @param {{ extractedSkills: object, checklist: object[], plan: object[], questions: string[], readinessScore: number }} result - from runAnalysis()
 * @param {string} company
 * @param {string} role
 * @param {string} jdText
 * @param {object} [companyIntel]
 * @param {object[]} [roundMappingRaw]
 */
export function createEntry(result, company, role, jdText, companyIntel, roundMappingRaw) {
  const id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `analysis-${Date.now()}`
  const now = new Date().toISOString()
  const extractedSkills = normalizeExtractedSkills(result?.extractedSkills)
  const allSkills = getAllSkillsFromSchema(extractedSkills)
  const baseScore = typeof result?.readinessScore === 'number'
    ? Math.max(0, Math.min(100, result.readinessScore))
    : 35
  const skillConfidenceMap = {}
  const finalScore = computeFinalScore(baseScore, skillConfidenceMap, allSkills)

  const roundMapping = Array.isArray(roundMappingRaw) && roundMappingRaw.length > 0
    ? roundMappingRaw.map(r => ({
        roundTitle: r.title ?? r.roundTitle ?? '',
        focusAreas: r.description ? [r.description] : (r.focusAreas ?? []),
        whyItMatters: r.whyItMatters ?? '',
      }))
    : []

  return {
    id,
    createdAt: now,
    updatedAt: now,
    company: typeof company === 'string' ? company.trim() : '',
    role: typeof role === 'string' ? role.trim() : '',
    jdText: typeof jdText === 'string' ? jdText : '',
    extractedSkills,
    roundMapping,
    checklist: normalizeChecklist(result?.checklist),
    plan7Days: normalizePlan7Days(result?.plan),
    questions: Array.isArray(result?.questions) ? result.questions.filter(s => typeof s === 'string') : [],
    baseScore,
    skillConfidenceMap,
    finalScore,
    companyIntel: companyIntel ?? undefined,
  }
}

/**
 * Normalize a stored entry (migrate old schema) or validate. Returns null if corrupted.
 * @param {unknown} entry
 * @returns {AnalysisEntry | null}
 */
export function normalizeEntry(entry) {
  if (!entry || typeof entry !== 'object' || !entry.id) return null
  try {
    const id = String(entry.id)
    const createdAt = entry.createdAt && typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString()
    const updatedAt = entry.updatedAt && typeof entry.updatedAt === 'string' ? entry.updatedAt : createdAt
    const company = typeof entry.company === 'string' ? entry.company : ''
    const role = typeof entry.role === 'string' ? entry.role : ''
    const jdText = typeof entry.jdText === 'string' ? entry.jdText : ''
    const extractedSkills = normalizeExtractedSkills(entry.extractedSkills)
    const roundMapping = normalizeRoundMapping(entry.roundMapping)
    const checklist = normalizeChecklist(entry.checklist)
    const plan7Days = normalizePlan7Days(entry.plan ?? entry.plan7Days)
    const questions = Array.isArray(entry.questions) ? entry.questions.filter(s => typeof s === 'string') : []
    const baseScore = typeof entry.baseScore === 'number' ? Math.max(0, Math.min(100, entry.baseScore)) : (typeof entry.readinessScore === 'number' ? entry.readinessScore : 35)
    const skillConfidenceMap = entry.skillConfidenceMap && typeof entry.skillConfidenceMap === 'object' ? entry.skillConfidenceMap : {}
    const allSkills = getAllSkillsFromSchema(extractedSkills)
    const finalScore = typeof entry.finalScore === 'number'
      ? Math.max(0, Math.min(100, entry.finalScore))
      : computeFinalScore(baseScore, skillConfidenceMap, allSkills)

    return {
      id,
      createdAt,
      updatedAt,
      company,
      role,
      jdText,
      extractedSkills,
      roundMapping,
      checklist,
      plan7Days,
      questions,
      baseScore,
      skillConfidenceMap,
      finalScore,
      companyIntel: entry.companyIntel ?? undefined,
    }
  } catch {
    return null
  }
}
