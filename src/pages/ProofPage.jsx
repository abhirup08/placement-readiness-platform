import { useState, useEffect, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  getProofSubmission,
  setProofSubmission,
  getDerivedSteps,
  isShipped,
  validateUrl,
  getFinalSubmissionText,
} from '../lib/proofSubmission'

const STEP_LABELS = [
  'Landing & Get Started',
  'JD input & analysis',
  'Skill extraction (Results)',
  'Round mapping & company intel',
  'Readiness score & skill toggles',
  'History & persistence',
  'Test checklist (10/10 passed)',
  'Proof artifacts (3 links)',
]

export default function ProofPage() {
  const [submission, setSubmissionState] = useState(getProofSubmission)
  const [touched, setTouched] = useState({ lovable: false, github: false, deployed: false })
  const [copyFeedback, setCopyFeedback] = useState(false)

  const derived = getDerivedSteps()
  const shipped = isShipped()

  useEffect(() => {
    setSubmissionState(getProofSubmission())
  }, [])

  const persist = useCallback((next) => {
    setProofSubmission(next)
    setSubmissionState(getProofSubmission())
  }, [])

  const toggleStep = (index) => {
    if (index >= 6) return
    const next = [...submission.stepCompleted]
    next[index] = !next[index]
    persist({ ...submission, stepCompleted: next })
  }

  const setLink = (key, value) => {
    setTouched(prev => ({ ...prev, [key]: true }))
    persist({ ...submission, [key]: value })
  }

  const lovableValidation = validateUrl(submission.lovableUrl)
  const githubValidation = validateUrl(submission.githubUrl)
  const deployedValidation = validateUrl(submission.deployedUrl)

  const handleCopyFinalSubmission = () => {
    const text = getFinalSubmissionText(submission)
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(true)
      setTimeout(() => setCopyFeedback(false), 2000)
    })
  }

  const step7Done = derived.step7
  const step8Done = derived.step8

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Proof & Submission</h1>
            <p className="text-slate-600 mt-1">Complete steps and add artifact links for final submission.</p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
              shipped
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'bg-slate-200 text-slate-700 border border-slate-200'
            }`}
          >
            {shipped ? 'Shipped' : 'In Progress'}
          </span>
        </div>

        {shipped && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="py-6">
              <p className="text-slate-800 font-medium leading-relaxed">
                You built a real product.
              </p>
              <p className="text-slate-700 mt-1 leading-relaxed">
                Not a tutorial. Not a clone.
              </p>
              <p className="text-slate-700 leading-relaxed">
                A structured tool that solves a real problem.
              </p>
              <p className="text-slate-800 font-medium mt-3">
                This is your proof of work.
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Step Completion Overview</CardTitle>
            <CardDescription>Mark steps 1–6 when done. Steps 7 and 8 are completed automatically when conditions are met.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {STEP_LABELS.map((label, index) => {
              const isDerived = index >= 6
              const completed = index < 6
                ? submission.stepCompleted[index]
                : (index === 6 ? step7Done : step8Done)
              return (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    completed ? 'border-primary/20 bg-primary/5' : 'border-slate-100 bg-slate-50/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    id={`step-${index}`}
                    checked={completed}
                    onChange={() => toggleStep(index)}
                    disabled={isDerived}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary accent-primary cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                  <label htmlFor={isDerived ? undefined : `step-${index}`} className={`flex-1 text-sm font-medium ${isDerived ? 'cursor-default' : 'cursor-pointer'}`}>
                    {index + 1}. {label}
                    {isDerived && (
                      <span className="text-slate-500 font-normal ml-1">(auto)</span>
                    )}
                  </label>
                  <span className={`text-xs font-medium ${completed ? 'text-primary' : 'text-slate-500'}`}>
                    {completed ? 'Completed' : 'Pending'}
                  </span>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Artifact Inputs</CardTitle>
            <CardDescription>Required for Ship status. All three URLs must be valid (http/https).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="lovable" className="block text-sm font-medium text-slate-700 mb-1.5">
                Lovable Project Link
              </label>
              <input
                id="lovable"
                type="url"
                value={submission.lovableUrl}
                onChange={e => setLink('lovableUrl', e.target.value)}
                placeholder="https://..."
                className={`w-full px-3 py-2 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                  touched.lovable && !lovableValidation.valid ? 'border-amber-500' : 'border-slate-200'
                }`}
              />
              {touched.lovable && !lovableValidation.valid && (
                <p className="mt-1 text-sm text-amber-700">{lovableValidation.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="github" className="block text-sm font-medium text-slate-700 mb-1.5">
                GitHub Repository Link
              </label>
              <input
                id="github"
                type="url"
                value={submission.githubUrl}
                onChange={e => setLink('githubUrl', e.target.value)}
                placeholder="https://github.com/..."
                className={`w-full px-3 py-2 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                  touched.github && !githubValidation.valid ? 'border-amber-500' : 'border-slate-200'
                }`}
              />
              {touched.github && !githubValidation.valid && (
                <p className="mt-1 text-sm text-amber-700">{githubValidation.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="deployed" className="block text-sm font-medium text-slate-700 mb-1.5">
                Deployed URL
              </label>
              <input
                id="deployed"
                type="url"
                value={submission.deployedUrl}
                onChange={e => setLink('deployedUrl', e.target.value)}
                placeholder="https://..."
                className={`w-full px-3 py-2 rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                  touched.deployed && !deployedValidation.valid ? 'border-amber-500' : 'border-slate-200'
                }`}
              />
              {touched.deployed && !deployedValidation.valid && (
                <p className="mt-1 text-sm text-amber-700">{deployedValidation.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Final Submission Export</CardTitle>
            <CardDescription>Copy the formatted submission text (includes your links and core capabilities).</CardDescription>
          </CardHeader>
          <CardContent>
            <button
              type="button"
              onClick={handleCopyFinalSubmission}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              {copyFeedback ? 'Copied!' : 'Copy Final Submission'}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
