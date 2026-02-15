/**
 * Proof + Final Submission. Stored in localStorage under prp_final_submission.
 * Shipped status = all 8 steps done + 10/10 checklist + 3 valid proof links.
 */

import { allTestsPassed } from './testChecklist'

const STORAGE_KEY = 'prp_final_submission'

const DEFAULT_STEP_COUNT = 6

const defaultSubmission = () => ({
  stepCompleted: Array(DEFAULT_STEP_COUNT).fill(false),
  lovableUrl: '',
  githubUrl: '',
  deployedUrl: '',
})

/**
 * @param {string} url
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateUrl(url) {
  const s = typeof url === 'string' ? url.trim() : ''
  if (!s) return { valid: false, message: 'Required' }
  try {
    const u = new URL(s)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return { valid: false, message: 'Must use http or https' }
    }
    return { valid: true }
  } catch {
    return { valid: false, message: 'Invalid URL' }
  }
}

/**
 * @returns {{ stepCompleted: boolean[], lovableUrl: string, githubUrl: string, deployedUrl: string }}
 */
export function getProofSubmission() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultSubmission()
    const parsed = JSON.parse(raw)
    const stepCompleted = Array.isArray(parsed.stepCompleted)
      ? parsed.stepCompleted.slice(0, DEFAULT_STEP_COUNT).map(Boolean)
      : defaultSubmission().stepCompleted
    while (stepCompleted.length < DEFAULT_STEP_COUNT) stepCompleted.push(false)
    return {
      stepCompleted: stepCompleted.slice(0, DEFAULT_STEP_COUNT),
      lovableUrl: typeof parsed.lovableUrl === 'string' ? parsed.lovableUrl : '',
      githubUrl: typeof parsed.githubUrl === 'string' ? parsed.githubUrl : '',
      deployedUrl: typeof parsed.deployedUrl === 'string' ? parsed.deployedUrl : '',
    }
  } catch {
    return defaultSubmission()
  }
}

/**
 * @param {{ stepCompleted?: boolean[], lovableUrl?: string, githubUrl?: string, deployedUrl?: string }} data
 */
export function setProofSubmission(data) {
  const current = getProofSubmission()
  const next = {
    stepCompleted: Array.isArray(data.stepCompleted)
      ? data.stepCompleted.slice(0, DEFAULT_STEP_COUNT).map(Boolean)
      : current.stepCompleted,
    lovableUrl: typeof data.lovableUrl === 'string' ? data.lovableUrl : current.lovableUrl,
    githubUrl: typeof data.githubUrl === 'string' ? data.githubUrl : current.githubUrl,
    deployedUrl: typeof data.deployedUrl === 'string' ? data.deployedUrl : current.deployedUrl,
  }
  while (next.stepCompleted.length < DEFAULT_STEP_COUNT) next.stepCompleted.push(false)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (e) {
    console.warn('Failed to save proof submission', e)
  }
}

/**
 * Step 7 = all 10 test checklist items passed. Step 8 = all 3 proof URLs valid.
 * @returns {{ step7: boolean, step8: boolean, allLinksValid: boolean }}
 */
export function getDerivedSteps() {
  const submission = getProofSubmission()
  const lovable = validateUrl(submission.lovableUrl)
  const github = validateUrl(submission.githubUrl)
  const deployed = validateUrl(submission.deployedUrl)
  return {
    step7: allTestsPassed(),
    step8: lovable.valid && github.valid && deployed.valid,
    allLinksValid: lovable.valid && github.valid && deployed.valid,
  }
}

/**
 * Shipped ONLY IF: all 8 steps completed + 10/10 checklist + 3 proof links valid.
 * Does NOT bypass checklist lock.
 * @returns {boolean}
 */
export function isShipped() {
  const submission = getProofSubmission()
  const allSteps1to6 = submission.stepCompleted.length >= DEFAULT_STEP_COUNT &&
    submission.stepCompleted.every(Boolean)
  const { step7, step8 } = getDerivedSteps()
  return Boolean(allSteps1to6 && step7 && step8)
}

/**
 * Formatted final submission text for copy.
 * @param {{ lovableUrl: string, githubUrl: string, deployedUrl: string }} submission
 */
export function getFinalSubmissionText(submission) {
  const lovable = submission?.lovableUrl?.trim() || '[not set]'
  const github = submission?.githubUrl?.trim() || '[not set]'
  const deployed = submission?.deployedUrl?.trim() || '[not set]'
  return `------------------------------------------
Placement Readiness Platform — Final Submission

Lovable Project: ${lovable}
GitHub Repository: ${github}
Live Deployment: ${deployed}

Core Capabilities:
- JD skill extraction (deterministic)
- Round mapping engine
- 7-day prep plan
- Interactive readiness scoring
- History persistence
------------------------------------------`
}

export { STORAGE_KEY }
