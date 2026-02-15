/**
 * Company Intel – heuristic only. No external APIs or scraping.
 * Size: Startup (<200), Mid-size (200–2000), Enterprise (2000+).
 */

const KNOWN_ENTERPRISE = [
  'amazon', 'microsoft', 'google', 'meta', 'apple', 'netflix',
  'infosys', 'tcs', 'wipro', 'hcl', 'cognizant', 'accenture',
  'capgemini', 'tech mahindra', 'oracle', 'ibm', 'sap', 'salesforce',
  'adobe', 'intel', 'cisco', 'vmware', 'dell', 'hp', 'genpact',
]

const KNOWN_MID_SIZE = [
  'freshworks', 'zoho', 'thoughtworks', 'atlassian', 'spotify',
  'swiggy', 'zomato', 'ola', 'paytm', 'razorpay', 'phonepe',
]

const INDUSTRY_KEYWORDS = [
  { keywords: ['fintech', 'banking', 'finance', 'payment', 'insurance'], industry: 'Financial Services' },
  { keywords: ['health', 'medical', 'pharma', 'clinical'], industry: 'Healthcare' },
  { keywords: ['ecommerce', 'retail', 'marketplace'], industry: 'Retail & E-commerce' },
  { keywords: ['edtech', 'education', 'learning'], industry: 'Education' },
  { keywords: ['saas', 'enterprise software', 'b2b'], industry: 'Enterprise Software' },
]

const DEFAULT_INDUSTRY = 'Technology Services'

/**
 * @param {string} companyName
 * @returns {'startup' | 'mid-size' | 'enterprise'}
 */
export function getCompanySize(companyName) {
  if (!companyName || typeof companyName !== 'string') return 'startup'
  const lower = companyName.trim().toLowerCase()
  if (KNOWN_ENTERPRISE.some(n => lower.includes(n))) return 'enterprise'
  if (KNOWN_MID_SIZE.some(n => lower.includes(n))) return 'mid-size'
  return 'startup'
}

/**
 * @param {string} jdText
 * @returns {string}
 */
export function getIndustry(jdText) {
  if (!jdText || typeof jdText !== 'string') return DEFAULT_INDUSTRY
  const lower = jdText.toLowerCase()
  for (const { keywords, industry } of INDUSTRY_KEYWORDS) {
    if (keywords.some(kw => lower.includes(kw))) return industry
  }
  return DEFAULT_INDUSTRY
}

/**
 * @param {'startup' | 'mid-size' | 'enterprise'} size
 * @returns {string}
 */
export function getTypicalHiringFocus(size) {
  if (size === 'enterprise') {
    return 'Structured DSA and core CS fundamentals; standardized online tests and technical rounds. Strong emphasis on problem-solving and system design basics.'
  }
  if (size === 'mid-size') {
    return 'Balance of fundamentals and practical skills; coding rounds and project discussions. Often look for both depth and breadth in the stack.'
  }
  return 'Practical problem-solving and stack depth; hands-on coding and system discussion. Culture fit and ownership matter early.'
}

/**
 * @param {string} companyName
 * @param {string} jdText
 * @returns {{ companyName: string, industry: string, sizeCategory: 'startup' | 'mid-size' | 'enterprise', sizeLabel: string, typicalHiringFocus: string } | null}
 */
export function getCompanyIntel(companyName, jdText) {
  const trimmed = companyName?.trim()
  if (!trimmed) return null

  const sizeCategory = getCompanySize(trimmed)
  const sizeLabels = {
    startup: 'Startup (<200)',
    'mid-size': 'Mid-size (200–2000)',
    enterprise: 'Enterprise (2000+)',
  }

  return {
    companyName: trimmed,
    industry: getIndustry(jdText || ''),
    sizeCategory,
    sizeLabel: sizeLabels[sizeCategory],
    typicalHiringFocus: getTypicalHiringFocus(sizeCategory),
  }
}
