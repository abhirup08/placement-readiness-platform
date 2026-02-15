import { useLocation, useSearchParams } from 'react-router-dom'
import { useEffect, useState, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { getHistory, getEntryById, updateEntry } from '../lib/history'
import {
  getAllSkillsFromSchema,
  computeFinalScore,
  CATEGORY_KEYS,
} from '../lib/analysisSchema'
import { getCompanyIntel } from '../lib/companyIntel'
import { generateRoundMapping } from '../lib/roundMapping'
import { Copy, Download } from 'lucide-react'

const CATEGORY_LABELS = {
  coreCS: 'Core CS',
  languages: 'Languages',
  web: 'Web',
  data: 'Data',
  cloud: 'Cloud/DevOps',
  testing: 'Testing',
  other: 'Other',
}

const CIRCLE_R = 45
const CIRCLE_C = 2 * Math.PI * CIRCLE_R

function ReadinessCircle({ score }) {
  const dash = (score / 100) * CIRCLE_C
  return (
    <div className="relative w-36 h-36">
      <svg
        className="w-full h-full -rotate-90"
        viewBox={`0 0 ${(CIRCLE_R + 8) * 2} ${(CIRCLE_R + 8) * 2}`}
      >
        <circle
          cx={CIRCLE_R + 8}
          cy={CIRCLE_R + 8}
          r={CIRCLE_R}
          fill="none"
          stroke="rgb(226 232 240)"
          strokeWidth="8"
        />
        <circle
          cx={CIRCLE_R + 8}
          cy={CIRCLE_R + 8}
          r={CIRCLE_R}
          fill="none"
          stroke="hsl(245, 58%, 51%)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${CIRCLE_C}`}
          style={{ transition: 'stroke-dasharray 200ms ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">{score}</span>
        <span className="text-slate-500 text-xs">Readiness</span>
      </div>
    </div>
  )
}

function formatPlanText(plan7Days) {
  if (!plan7Days?.length) return ''
  return plan7Days
    .map(d => `Day ${d.day}: ${d.focus}\n${(d.tasks || []).join('\n')}`)
    .join('\n\n')
}

function formatChecklistText(checklist) {
  if (!checklist?.length) return ''
  return checklist
    .map(r => `${r.roundTitle}\n${(r.items || []).map(i => `  • ${i}`).join('\n')}`)
    .join('\n\n')
}

function formatQuestionsText(questions) {
  if (!questions?.length) return ''
  return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
}

function fullExportText(entry) {
  const { company, role, createdAt, checklist, plan7Days, questions, finalScore } = entry
  const lines = [
    'Placement Readiness – Analysis Export',
    `${company || '—'} · ${role || '—'} · ${new Date(createdAt).toLocaleString()}`,
    `Readiness score: ${finalScore ?? entry.baseScore}`,
    '',
    '--- Round-wise checklist ---',
    formatChecklistText(checklist),
    '',
    '--- 7-day plan ---',
    formatPlanText(plan7Days ?? entry.plan),
    '',
    '--- 10 likely questions ---',
    formatQuestionsText(questions),
  ]
  return lines.join('\n')
}

export default function Results() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const idFromUrl = searchParams.get('id')
  const [entry, setEntry] = useState(location.state?.entry ?? null)
  const [loaded, setLoaded] = useState(!idFromUrl && !location.state?.entry)

  useEffect(() => {
    if (entry) {
      setLoaded(true)
      return
    }
    if (idFromUrl) {
      const fromHistory = getEntryById(idFromUrl)
      setEntry(fromHistory)
      setLoaded(true)
      return
    }
    const { entries } = getHistory()
    if (entries.length > 0) {
      setEntry(entries[0])
    }
    setLoaded(true)
  }, [idFromUrl, entry])

  // Backfill company intel for older entries that have company but no companyIntel
  useEffect(() => {
    if (!entry?.company?.trim() || entry.companyIntel) return
    const companyIntel = getCompanyIntel(entry.company, entry.jdText)
    if (!companyIntel) return
    const oldStyleSkills = entry.extractedSkills ? {
      byCategory: {
        'Core CS': entry.extractedSkills.coreCS ?? [],
        'Languages': entry.extractedSkills.languages ?? [],
        'Web': entry.extractedSkills.web ?? [],
        'Data': entry.extractedSkills.data ?? [],
        'Cloud/DevOps': entry.extractedSkills.cloud ?? [],
        'Testing': entry.extractedSkills.testing ?? [],
        'General fresher stack': entry.extractedSkills.other ?? [],
      },
      categoryNames: CATEGORY_KEYS.filter(k => (entry.extractedSkills[k]?.length ?? 0) > 0).map(k => CATEGORY_LABELS[k] ?? k),
    } : {}
    const rawRounds = generateRoundMapping(companyIntel.sizeCategory, oldStyleSkills)
    const roundMapping = rawRounds.map(r => ({
      roundTitle: r.title ?? r.roundTitle ?? '',
      focusAreas: r.description ? [r.description] : (r.focusAreas ?? []),
      whyItMatters: r.whyItMatters ?? '',
    }))
    const next = { ...entry, companyIntel, roundMapping: roundMapping.length > 0 ? roundMapping : undefined }
    updateEntry(next)
    setEntry(prev => prev ? { ...prev, companyIntel, roundMapping: roundMapping.length > 0 ? roundMapping : undefined } : null)
  }, [entry?.id, entry?.company])

  const persistEntry = useCallback((nextEntry) => {
    setEntry(nextEntry)
    updateEntry(nextEntry)
  }, [])

  const extractedSkills = entry?.extractedSkills ?? {}
  const allSkills = getAllSkillsFromSchema(extractedSkills)
  const skillConfidenceMap = entry?.skillConfidenceMap ?? {}
  const baseScore = entry?.baseScore ?? 0
  const displayScore = entry
    ? (typeof entry.finalScore === 'number' ? entry.finalScore : computeFinalScore(baseScore, skillConfidenceMap, allSkills))
    : 0

  const setSkillConfidence = useCallback((skill, value) => {
    if (!entry) return
    const nextMap = { ...(entry.skillConfidenceMap || {}), [skill]: value }
    const newFinalScore = computeFinalScore(entry.baseScore ?? baseScore, nextMap, allSkills)
    const next = {
      ...entry,
      skillConfidenceMap: nextMap,
      finalScore: newFinalScore,
      updatedAt: new Date().toISOString(),
    }
    persistEntry(next)
  }, [entry, baseScore, allSkills, persistEntry])

  const copyPlan = useCallback(() => {
    const text = formatPlanText(entry?.plan7Days ?? entry?.plan)
    if (text) navigator.clipboard.writeText(text)
  }, [entry?.plan7Days, entry?.plan])

  const copyChecklist = useCallback(() => {
    const text = formatChecklistText(entry?.checklist ?? [])
    if (text) navigator.clipboard.writeText(text)
  }, [entry?.checklist])

  const copyQuestions = useCallback(() => {
    const text = formatQuestionsText(entry?.questions)
    if (text) navigator.clipboard.writeText(text)
  }, [entry?.questions])

  const downloadTxt = useCallback(() => {
    if (!entry) return
    const text = fullExportText(entry)
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-readiness-${entry.company || 'export'}-${entry.id.slice(0, 8)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [entry])

  const weakSkills = entry
    ? allSkills.filter(s => (skillConfidenceMap[s] || 'practice') === 'practice').slice(0, 3)
    : []

  if (!loaded) {
    return (
      <div className="text-slate-600">Loading…</div>
    )
  }

  if (!entry) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Results</h2>
        <Card>
          <CardContent className="py-12 text-center text-slate-600">
            No analysis yet. Run an analysis from the Analyze page to see your readiness score and plan.
          </CardContent>
        </Card>
      </div>
    )
  }

  const { company, role, checklist, plan7Days, questions, createdAt, companyIntel, roundMapping } = entry
  const plan = plan7Days ?? entry.plan ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Analysis results</h2>
          <p className="text-slate-600 mt-1">
            {company && <span>{company}</span>}
            {company && role && ' · '}
            {role && <span>{role}</span>}
            {!company && !role && 'No company/role provided'}
            {' · '}
            <span className="text-slate-500 text-sm">{new Date(createdAt).toLocaleDateString()}</span>
          </p>
        </div>
        <ReadinessCircle score={displayScore} />
      </div>

      {/* Company Intel – only when company provided */}
      {companyIntel && (
        <Card>
          <CardHeader>
            <CardTitle>Company intel</CardTitle>
            <CardDescription>Heuristic estimate from company name and JD. Not from external data.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Company</p>
                <p className="font-medium text-slate-900">{companyIntel.companyName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Industry</p>
                <p className="text-slate-800">{companyIntel.industry}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estimated size</p>
                <p className="text-slate-800">{companyIntel.sizeLabel}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Typical hiring focus</p>
              <p className="text-sm text-slate-700">{companyIntel.typicalHiringFocus}</p>
            </div>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              Demo Mode: Company intel generated heuristically.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Round Mapping – vertical timeline */}
      {roundMapping && roundMapping.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Round mapping</CardTitle>
            <CardDescription>Expected interview flow based on company size and detected skills.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {roundMapping.map((round, index) => (
                <div key={index} className="flex gap-4 pb-6 last:pb-0">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <span className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-semibold">
                      {index + 1}
                    </span>
                    {index < roundMapping.length - 1 && (
                      <div className="w-0.5 flex-1 min-h-[24px] bg-slate-200 my-1" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <h4 className="font-medium text-slate-900">{round.roundTitle}</h4>
                    {(round.focusAreas?.length ?? 0) > 0 && (
                      <ul className="text-sm text-slate-600 mt-0.5 list-disc list-inside">
                        {round.focusAreas.map((fa, i) => (
                          <li key={i}>{fa}</li>
                        ))}
                      </ul>
                    )}
                    {round.whyItMatters && (
                      <p className="text-sm text-slate-500 mt-2 italic">Why this round matters: {round.whyItMatters}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key skills extracted – interactive */}
      <Card>
        <CardHeader>
          <CardTitle>Key skills extracted</CardTitle>
          <CardDescription>
            Toggle per skill. Score updates live. Choices are saved to this analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_KEYS.map(catKey => {
              const skills = extractedSkills[catKey] ?? []
              if (skills.length === 0 && catKey !== 'other') return null
              const label = CATEGORY_LABELS[catKey] ?? catKey
              return (
              <div key={catKey} className="space-y-1.5">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide block">
                  {label}
                </span>
                <div className="flex flex-wrap gap-2">
                  {skills.length === 0 ? (
                    <span className="text-sm text-slate-500">—</span>
                  ) : (
                    skills.map(skill => {
                      const confidence = skillConfidenceMap[skill] || 'practice'
                      return (
                        <div
                          key={skill}
                          className="inline-flex items-center gap-1.5 rounded-lg border bg-slate-50/80 overflow-hidden"
                        >
                          <span className="px-2.5 py-1 text-sm font-medium text-slate-800">
                            {skill}
                          </span>
                          <div className="flex border-l border-slate-200">
                            <button
                              type="button"
                              onClick={() => setSkillConfidence(skill, 'practice')}
                              className={`px-2 py-1 text-xs font-medium transition-colors ${
                                confidence === 'practice'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'text-slate-500 hover:bg-slate-100'
                              }`}
                              title="Need practice"
                            >
                              Need practice
                            </button>
                            <button
                              type="button"
                              onClick={() => setSkillConfidence(skill, 'know')}
                              className={`px-2 py-1 text-xs font-medium transition-colors ${
                                confidence === 'know'
                                  ? 'bg-primary/15 text-primary border border-primary/30'
                                  : 'text-slate-500 hover:bg-slate-100'
                              }`}
                              title="I know this"
                            >
                              I know this
                            </button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )})}
          </div>
        </CardContent>
      </Card>

      {/* Export tools */}
      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
          <CardDescription>Copy sections or download everything as a single file.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyPlan}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={copyChecklist}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={copyQuestions}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download as TXT
          </button>
        </CardContent>
      </Card>

      {/* Round-wise checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Round-wise preparation checklist</CardTitle>
          <CardDescription>Template-based; adapt to your timeline</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {(checklist || []).map((round, idx) => (
            <div key={round.roundTitle || idx}>
              <h4 className="font-medium text-slate-900 mb-2">{round.roundTitle}</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                {(round.items || []).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7-day plan */}
      <Card>
        <CardHeader>
          <CardTitle>7-day plan</CardTitle>
          <CardDescription>Adapted to detected skills</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {(plan || []).map(day => (
              <li key={day.day} className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                  {day.day}
                </span>
                <div>
                  <span className="font-medium text-slate-900">{day.focus ?? day.title}</span>
                  {(day.tasks?.length ?? 0) > 0 ? (
                    <ul className="text-sm text-slate-600 mt-0.5 list-disc list-inside">
                      {day.tasks.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-600 mt-0.5">{day.description ?? ''}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 10 likely questions */}
      <Card>
        <CardHeader>
          <CardTitle>10 likely interview questions</CardTitle>
          <CardDescription>Based on detected skills</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
            {(questions || []).map((q, i) => (
              <li key={i} className="pl-1">{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Action Next */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-slate-900">Action next</CardTitle>
          <CardDescription>Focus on weak areas first.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {weakSkills.length > 0 ? (
            <>
              <p className="text-sm text-slate-700">
                Top weak skills to practice: <strong>{weakSkills.join(', ')}</strong>
              </p>
              <p className="text-sm text-slate-600">
                Start Day 1 plan now.
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              All listed skills marked as known. Start Day 1 plan now to reinforce.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
