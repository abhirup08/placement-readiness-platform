/**
 * Generate checklist, 7-day plan, questions, and readiness score from extracted skills.
 * No external APIs. Template-based.
 */

import { extractSkills } from './skillExtraction'

const ROUNDS = [
  { name: 'Round 1: Aptitude / Basics', key: 'round1' },
  { name: 'Round 2: DSA + Core CS', key: 'round2' },
  { name: 'Round 3: Tech interview (projects + stack)', key: 'round3' },
  { name: 'Round 4: Managerial / HR', key: 'round4' },
]

function round1Items(skills) {
  const items = [
    'Revise quantitative aptitude: percentages, ratios, time-speed-distance',
    'Practice logical reasoning and pattern recognition',
    'Review verbal ability and reading comprehension',
    'Time yourself on sample aptitude tests',
    'Brush up basic grammar and error correction',
  ]
  if (skills.categoryNames.some(c => c === 'Core CS')) {
    items.push('Quick revision of CS fundamentals (OS, DBMS, Networks)')
  }
  if (skills.byCategory['Languages']?.length) {
    items.push('Review syntax and basics of your primary language')
  }
  items.push('Prepare a short self-introduction (1–2 min)')
  return items.slice(0, 8)
}

function round2Items(skills) {
  const items = [
    'Revise arrays, strings, and two-pointer techniques',
    'Practice 5–8 medium DSA problems (arrays, trees, graphs)',
    'Review time/space complexity for common patterns',
  ]
  if (skills.byCategory['Core CS']?.includes('OOP')) {
    items.push('OOP concepts: encapsulation, inheritance, polymorphism, abstraction')
  }
  if (skills.byCategory['Core CS']?.includes('DBMS')) {
    items.push('ACID, normalisation, indexing, and basic SQL queries')
  }
  if (skills.byCategory['Core CS']?.includes('OS')) {
    items.push('Process vs thread, scheduling, memory management')
  }
  if (skills.byCategory['Core CS']?.includes('Networks')) {
    items.push('HTTP/HTTPS, TCP/IP, REST basics')
  }
  items.push('Prepare 2–3 problem-solving approaches you can explain clearly')
  return items.slice(0, 8)
}

function round3Items(skills) {
  const items = [
    'List 2–3 projects with STAR format (Situation, Task, Action, Result)',
    'Align project tech stack with JD (mention exact tools from JD)',
    'Prepare “Tell me about this project” for each project',
  ]
  const web = skills.byCategory['Web']
  if (web?.length) {
    items.push('Revise frontend/backend concepts: ' + web.slice(0, 3).join(', '))
    if (web.some(w => /react/i.test(w))) {
      items.push('Prepare: state management, hooks, and virtual DOM')
    }
    if (web.some(w => /node|express/i.test(w))) {
      items.push('Prepare: async I/O, REST APIs, and error handling')
    }
  }
  const data = skills.byCategory['Data']
  if (data?.length) {
    items.push('Revise database concepts: ' + data.join(', ') + ' (queries, design)')
  }
  const cloud = skills.byCategory['Cloud/DevOps']
  if (cloud?.length) {
    items.push('Brief revision of DevOps/cloud: ' + cloud.slice(0, 3).join(', '))
  }
  const test = skills.byCategory['Testing']
  if (test?.length) {
    items.push('Prepare testing concepts: ' + test.join(', '))
  }
  items.push('Prepare 2–3 “challenging bug you fixed” stories')
  return items.slice(0, 8)
}

function round4Items() {
  return [
    'Prepare “Tell me about yourself” (2 min)',
    'List 3 strengths and 3 weaknesses with improvement steps',
    'Prepare “Why this company?” and “Why this role?”',
    'Prepare 3–5 questions to ask the interviewer',
    'Review behavioural questions: conflict, failure, teamwork',
    'Practice salary expectation and notice period answers',
    'Dress code and punctuality checklist',
  ].slice(0, 8)
}

/**
 * @param {{ byCategory: Record<string, string[]>, categoryNames: string[], isGeneralFresher: boolean }} skills
 * @returns {{ name: string, items: string[] }[]}
 */
export function generateChecklist(skills) {
  return ROUNDS.map(({ name, key }) => ({
    name,
    items:
      key === 'round1' ? round1Items(skills) :
      key === 'round2' ? round2Items(skills) :
      key === 'round3' ? round3Items(skills) :
      round4Items(),
  }))
}

const DAY_TEMPLATES = [
  { day: 1, title: 'Basics + Core CS', defaultDesc: 'Revise CS fundamentals: OS, DBMS, OOP, Networks. Take notes on weak topics.' },
  { day: 2, title: 'Core CS continued', defaultDesc: 'Complete core CS revision. Practice short conceptual answers.' },
  { day: 3, title: 'DSA + Coding', defaultDesc: 'Solve 5–8 problems: arrays, strings, hashing. Focus on pattern recognition.' },
  { day: 4, title: 'DSA + Coding', defaultDesc: 'Trees, graphs, and 2–3 medium problems. Revise time complexity.' },
  { day: 5, title: 'Project + Resume', defaultDesc: 'Align resume with JD. Prepare project stories in STAR format.' },
  { day: 6, title: 'Mock interview Q&A', defaultDesc: 'Practice likely interview questions. Record and review answers.' },
  { day: 7, title: 'Revision + Weak areas', defaultDesc: 'Revise weak areas. Light practice. Rest before interview.' },
]

/**
 * @param {{ byCategory: Record<string, string[]>, categoryNames: string[] }} skills
 * @returns { { day: number, title: string, description: string }[] }
 */
export function generatePlan(skills) {
  const hasReact = skills.byCategory['Web']?.some(w => /react/i.test(w))
  const hasDSA = skills.byCategory['Core CS']?.includes('DSA') || skills.categoryNames.includes('Core CS')
  const hasData = (skills.byCategory['Data']?.length ?? 0) > 0

  return DAY_TEMPLATES.map((t, i) => {
    let description = t.defaultDesc
    if (i === 0 || i === 1) {
      if (skills.byCategory['Core CS']?.length) {
        description = `Revise: ${skills.byCategory['Core CS'].join(', ')}. Take notes on weak topics.`
      }
    }
    if (i === 2 || i === 3) {
      if (hasDSA) {
        description = i === 2
          ? 'Solve 5–8 problems: arrays, strings, hashing. Focus on pattern recognition.'
          : 'Trees, graphs, and 2–3 medium problems. Revise time complexity.'
      }
    }
    if (i === 5) {
      if (hasReact) {
        description = 'Practice frontend/system design and behavioural questions. Include: state management, hooks.'
      }
    }
    if (i === 6 && hasData) {
      description = 'Revision + SQL/database concepts. Revise weak areas. Rest before interview.'
    }
    return { day: t.day, title: t.title, description }
  })
}

const QUESTION_GENERATORS = [
  { match: skills => skills.byCategory['Data']?.some(d => /sql/i.test(d)), q: 'Explain indexing in databases and when it helps.' },
  { match: skills => skills.byCategory['Web']?.some(w => /react/i.test(w)), q: 'Explain state management options in React (useState, Context, Redux).' },
  { match: skills => skills.byCategory['Core CS']?.includes('DSA') || skills.categoryNames.some(c => c === 'Core CS'), q: 'How would you optimize search in sorted data? Discuss time complexity.' },
  { match: skills => skills.byCategory['Core CS']?.includes('OOP'), q: 'Explain polymorphism with a real-world example.' },
  { match: skills => skills.byCategory['Core CS']?.includes('DBMS'), q: 'What is normalisation? Why is it used?' },
  { match: skills => skills.byCategory['Core CS']?.includes('OS'), q: 'Difference between process and thread.' },
  { match: skills => skills.byCategory['Web']?.some(w => /node|express/i.test(w)), q: 'How does Node.js handle asynchronous I/O? Explain event loop.' },
  { match: skills => skills.byCategory['Cloud/DevOps']?.length, q: 'Explain the difference between Docker and Kubernetes in brief.' },
  { match: skills => skills.byCategory['Web']?.some(w => /rest/i.test(w)), q: 'REST vs GraphQL: when would you choose one over the other?' },
  { match: skills => skills.byCategory['Languages']?.some(l => /java/i.test(l)), q: 'Explain JVM and garbage collection in Java.' },
  { match: skills => skills.byCategory['Languages']?.some(l => /python/i.test(l)), q: 'How does Python manage memory? Discuss GIL briefly.' },
  { match: skills => skills.byCategory['Data']?.some(d => /mongo|redis/i.test(d)), q: 'When would you choose a NoSQL store over a relational database?' },
  { match: skills => skills.byCategory['Core CS']?.includes('Networks'), q: 'Explain HTTP vs HTTPS. What is TLS?' },
  { match: skills => skills.byCategory['Testing']?.length, q: 'How do you approach writing tests for a new feature?' },
  { match: () => true, q: 'Describe a challenging bug you fixed and how you debugged it.' },
  { match: () => true, q: 'Where do you see yourself in 2–3 years?' },
]

/**
 * @param {{ byCategory: Record<string, string[]>, categoryNames: string[] }} skills
 * @returns { string[] }
 */
export function generateQuestions(skills) {
  const chosen = []
  for (const { match, q } of QUESTION_GENERATORS) {
    if (chosen.length >= 10) break
    if (match(skills) && !chosen.includes(q)) chosen.push(q)
  }
  while (chosen.length < 10) {
    const fallback = QUESTION_GENERATORS.find(x => !chosen.includes(x.q))
    if (fallback) chosen.push(fallback.q)
    else break
  }
  return chosen.slice(0, 10)
}

/**
 * @param {string} company
 * @param {string} role
 * @param {string} jdText
 * @param {{ categoryNames: string[] }} skills
 * @returns { number } 0–100
 */
export function computeReadinessScore(company, role, jdText, skills) {
  let score = 35
  const categoryCount = skills.categoryNames.filter(c => c !== 'General fresher stack').length
  score += Math.min(categoryCount * 5, 30)
  if (company?.trim()) score += 10
  if (role?.trim()) score += 10
  if (jdText && jdText.length > 800) score += 10
  return Math.min(100, Math.max(0, score))
}

/**
 * Run full analysis. No side effects (no localStorage here).
 * @param {string} company
 * @param {string} role
 * @param {string} jdText
 * @returns {{ extractedSkills: { byCategory: Record<string, string[]>, categoryNames: string[], isGeneralFresher: boolean }, checklist: { name: string, items: string[] }[], plan: { day: number, title: string, description: string }[], questions: string[], readinessScore: number }}
 */
export function runAnalysis(company, role, jdText) {
  const extractedSkills = extractSkills(jdText)
  const checklist = generateChecklist(extractedSkills)
  const plan = generatePlan(extractedSkills)
  const questions = generateQuestions(extractedSkills)
  const readinessScore = computeReadinessScore(company, role, jdText, extractedSkills)
  return {
    extractedSkills,
    checklist,
    plan,
    questions,
    readinessScore,
  }
}
