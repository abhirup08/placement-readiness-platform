import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { runAnalysis } from '../lib/analysis'
import { saveEntry } from '../lib/history'
import { createEntry } from '../lib/analysisSchema'
import { getCompanyIntel } from '../lib/companyIntel'
import { generateRoundMapping } from '../lib/roundMapping'

const JD_MIN_LENGTH = 200

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [jdTouched, setJdTouched] = useState(false)

  const jdTrimmed = jdText.trim()
  const jdTooShort = jdTrimmed.length > 0 && jdTrimmed.length < JD_MIN_LENGTH
  const canSubmit = jdTrimmed.length > 0

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setIsSubmitting(true)
    try {
      const result = runAnalysis(company, role, jdText)
      const companyTrimmed = company.trim()
      const companyIntel = companyTrimmed
        ? getCompanyIntel(companyTrimmed, jdText)
        : null
      const roundMappingRaw = companyIntel
        ? generateRoundMapping(companyIntel.sizeCategory, result.extractedSkills)
        : []
      const entry = createEntry(result, companyTrimmed, role.trim(), jdTrimmed, companyIntel, roundMappingRaw)
      saveEntry(entry)
      navigate('/dashboard/results', { state: { entry } })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Analyze JD</h2>
        <p className="text-slate-600 mt-1">
          Paste a job description to extract skills, get a readiness score, and a tailored prep plan.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Job details</CardTitle>
            <CardDescription>
              Optional but improve score: company and role add +10 each. JD length &gt; 800 chars adds +10.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1.5">
                Company name
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="e.g. Google, Microsoft"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1.5">
                Role
              </label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={e => setRole(e.target.value)}
                placeholder="e.g. SDE 1, Full Stack Developer"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="jd" className="block text-sm font-medium text-slate-700 mb-1.5">
                Job description (paste full text) <span className="text-slate-500 font-normal">Required</span>
              </label>
              <textarea
                id="jd"
                value={jdText}
                onChange={e => setJdText(e.target.value)}
                onBlur={() => setJdTouched(true)}
                placeholder="Paste the full job description here. Skills are detected from keywords (DSA, React, Java, AWS, etc.)."
                rows={12}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-y min-h-[200px]"
              />
              {jdTooShort && (
                <p className="mt-1.5 text-sm text-amber-700" role="status">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </p>
              )}
              {jdTouched && jdTrimmed.length === 0 && (
                <p className="mt-1.5 text-sm text-slate-500">Paste a job description to continue.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !canSubmit}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors disabled:opacity-60 disabled:pointer-events-none"
            >
              {isSubmitting ? 'Analyzing…' : 'Analyze'}
            </button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
