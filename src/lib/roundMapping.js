/**
 * Round Mapping Engine – dynamic rounds from company size + detected skills.
 * No external APIs. Heuristic only.
 */

/**
 * @param {'startup' | 'mid-size' | 'enterprise'} companySize
 * @param {{ byCategory: Record<string, string[]>, categoryNames: string[] }} extractedSkills
 * @returns {{ roundNumber: number, title: string, description: string, whyItMatters: string }[]}
 */
export function generateRoundMapping(companySize, extractedSkills) {
  const byCategory = extractedSkills?.byCategory ?? {}
  const categoryNames = extractedSkills?.categoryNames ?? []
  const hasDSA = byCategory['Core CS']?.includes('DSA') || categoryNames.includes('Core CS')
  const hasWeb = (byCategory['Web']?.length ?? 0) > 0
  const hasReactOrNode = byCategory['Web']?.some(s => /react|node/i.test(s))

  if (companySize === 'enterprise') {
    if (hasDSA) {
      return [
        {
          roundNumber: 1,
          title: 'Round 1: Online Test (DSA + Aptitude)',
          description: 'Coding problems, aptitude, and sometimes logical reasoning. Time-bound.',
          whyItMatters: 'This screen determines whether you reach the interview stage. Strong DSA and time management are critical.',
        },
        {
          roundNumber: 2,
          title: 'Round 2: Technical (DSA + Core CS)',
          description: 'Live coding or problem-solving plus core CS (OS, DBMS, OOP, Networks).',
          whyItMatters: 'Interviewers assess depth of fundamentals and how you think under pressure. Clarify approach before coding.',
        },
        {
          roundNumber: 3,
          title: 'Round 3: Tech + Projects',
          description: 'Discussion on your projects, tech stack, and system design basics.',
          whyItMatters: 'Shows you can apply knowledge to real problems. Prepare STAR-style project stories.',
        },
        {
          roundNumber: 4,
          title: 'Round 4: HR',
          description: 'Behavioural questions, fit, salary, and logistics.',
          whyItMatters: 'Final gate. Be clear on motivation, strengths, and questions for them.',
        },
      ]
    }
    return [
      {
        roundNumber: 1,
        title: 'Round 1: Online Assessment',
        description: 'Aptitude and/or technical MCQs. May include coding.',
        whyItMatters: 'First filter. Prepare for both aptitude and basic technical concepts.',
      },
      {
        roundNumber: 2,
        title: 'Round 2: Technical Interview',
        description: 'Core CS and problem-solving or coding.',
        whyItMatters: 'Core fundamentals and logical thinking are evaluated here.',
      },
      {
        roundNumber: 3,
        title: 'Round 3: Projects & HR',
        description: 'Project discussion and behavioural fit.',
        whyItMatters: 'Demonstrate ownership and communication. Align with company values.',
      },
    ]
  }

  if (companySize === 'mid-size') {
    return [
      {
        roundNumber: 1,
        title: 'Round 1: Coding + Fundamentals',
        description: 'Practical coding and core CS or system basics.',
        whyItMatters: 'Mid-size companies often combine coding and fundamentals in one round. Be ready for both.',
      },
      {
        roundNumber: 2,
        title: 'Round 2: System & Projects',
        description: 'Deep dive into projects and system design discussion.',
        whyItMatters: 'They want to see how you build and reason about systems. Prepare project stories.',
      },
      {
        roundNumber: 3,
        title: 'Round 3: Culture & Fit',
        description: 'Behavioural and team fit; sometimes with a lead or manager.',
        whyItMatters: 'Team size is smaller; fit and communication matter as much as tech.',
      },
    ]
  }

  if (hasReactOrNode || hasWeb) {
    return [
      {
        roundNumber: 1,
        title: 'Round 1: Practical coding',
        description: 'Hands-on coding in your stack (e.g. React, Node). Often a small task or pair programming.',
        whyItMatters: 'Startups care about shipping. Show you can write working code quickly.',
      },
      {
        roundNumber: 2,
        title: 'Round 2: System discussion',
        description: 'How you’d design a feature or fix a problem. Architecture and trade-offs.',
        whyItMatters: 'They need people who can own parts of the product. Think out loud and justify choices.',
      },
      {
        roundNumber: 3,
        title: 'Round 3: Culture fit',
        description: 'Values, motivation, and how you work in a small team.',
        whyItMatters: 'Early hires shape the team. Be genuine and show you can collaborate.',
      },
    ]
  }

  return [
    {
      roundNumber: 1,
      title: 'Round 1: Technical screen',
      description: 'Coding or problem-solving; may be shared screen or take-home.',
      whyItMatters: 'First signal of technical ability. Clarify requirements and communicate your approach.',
    },
    {
      roundNumber: 2,
      title: 'Round 2: Discussion',
      description: 'Projects, experience, and fit.',
      whyItMatters: 'Startups value ownership. Tie your experience to what they need.',
    },
  ]
}
