/**
 * Heuristic skill extraction from JD text (case-insensitive).
 * No external APIs. No scraping.
 */

const CATEGORIES = {
  'Core CS': ['DSA', 'OOP', 'DBMS', 'OS', 'Networks'],
  'Languages': ['C++', 'C#', 'TypeScript', 'JavaScript', 'Java', 'Python', 'C', 'Go'],
  'Web': ['Next.js', 'Node.js', 'GraphQL', 'React', 'Express', 'REST'],
  'Data': ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'SQL'],
  'Cloud/DevOps': ['Kubernetes', 'Docker', 'CI/CD', 'AWS', 'Azure', 'GCP', 'Linux'],
  'Testing': ['Playwright', 'Selenium', 'Cypress', 'JUnit', 'PyTest'],
}

const GENERAL_FRESHER = 'General fresher stack'

/**
 * @param {string} jdText
 * @returns {{ byCategory: Record<string, string[]>, categoryNames: string[], isGeneralFresher: boolean }}
 */
export function extractSkills(jdText) {
  if (!jdText || typeof jdText !== 'string') {
    return { byCategory: { [GENERAL_FRESHER]: [] }, categoryNames: [GENERAL_FRESHER], isGeneralFresher: true }
  }

  const lower = jdText.toLowerCase()
  const byCategory = {}
  const categoryNames = []

  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    const found = []
    for (const kw of keywords) {
      const kwLower = kw.toLowerCase()
      if (kwLower.length <= 2) {
        const re = new RegExp(`\\b${kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
        if (re.test(jdText)) found.push(kw)
      } else {
        if (lower.includes(kwLower)) found.push(kw)
      }
    }
    if (found.length > 0) {
      byCategory[category] = found
      categoryNames.push(category)
    }
  }

  if (categoryNames.length === 0) {
    byCategory[GENERAL_FRESHER] = []
    categoryNames.push(GENERAL_FRESHER)
    return { byCategory, categoryNames, isGeneralFresher: true }
  }

  return { byCategory, categoryNames, isGeneralFresher: false }
}

export { CATEGORIES, GENERAL_FRESHER }
