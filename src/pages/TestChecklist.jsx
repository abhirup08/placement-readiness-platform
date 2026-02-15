import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { getTestChecklist, setTestChecklist, resetTestChecklist } from '../lib/testChecklist'

const TESTS = [
  {
    label: 'JD required validation works',
    hint: 'Leave JD empty; Analyze button should be disabled. Submit should not run.',
  },
  {
    label: 'Short JD warning shows for <200 chars',
    hint: 'Enter 1–199 characters in JD; the amber warning message should appear.',
  },
  {
    label: 'Skills extraction groups correctly',
    hint: 'Paste a JD containing DSA, React, Java; Key skills should show Core CS, Web, Languages with correct tags.',
  },
  {
    label: 'Round mapping changes based on company + skills',
    hint: 'Analyze with "Infosys" + DSA in JD → 4 rounds. With "Acme" + React → 3 rounds (practical coding, etc.).',
  },
  {
    label: 'Score calculation is deterministic',
    hint: 'Same company, role, JD length, and skills twice → same baseScore both times.',
  },
  {
    label: 'Skill toggles update score live',
    hint: 'On Results, toggle a skill to "I know"; circle score should increase by 2 immediately.',
  },
  {
    label: 'Changes persist after refresh',
    hint: 'Toggle skills on Results, refresh page, reopen same analysis from History; toggles and score should match.',
  },
  {
    label: 'History saves and loads correctly',
    hint: 'Run an analysis, go to History; entry appears. Click it → Results with same data.',
  },
  {
    label: 'Export buttons copy the correct content',
    hint: 'Click "Copy 7-day plan"; paste in notepad; plan text should match the 7-day section.',
  },
  {
    label: 'No console errors on core pages',
    hint: 'Open Landing, Dashboard, Analyze, Results, History; Console should show no errors.',
  },
]

export default function TestChecklist() {
  const [checked, setChecked] = useState(() => getTestChecklist())

  useEffect(() => {
    setTestChecklist(checked)
  }, [checked])

  const passed = checked.filter(Boolean).length
  const allPassed = passed === 10

  const toggle = (index) => {
    setChecked(prev => {
      const next = [...prev]
      next[index] = !next[index]
      return next
    })
  }

  const handleReset = () => {
    resetTestChecklist()
    setChecked(getTestChecklist())
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Test Checklist</h1>
          <p className="text-slate-600 mt-1">Verify placement readiness platform before shipping.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tests Passed: {passed} / 10</CardTitle>
            <CardDescription>
              {allPassed
                ? 'All tests passed. You can proceed to Ship.'
                : 'Complete each item after verifying the behavior.'}
            </CardDescription>
            {allPassed && (
              <Link
                to="/prp/08-ship"
                className="text-sm font-medium text-primary hover:underline"
              >
                Go to Ship →
              </Link>
            )}
            {!allPassed && (
              <p className="text-sm text-amber-700 font-medium mt-2" role="alert">
                Fix issues before shipping.
              </p>
            )}
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checklist</CardTitle>
            <CardDescription>Check each box only after you have verified the test.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TESTS.map((test, index) => (
              <div
                key={index}
                className="flex gap-4 items-start p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50 transition-colors"
              >
                <input
                  type="checkbox"
                  id={`test-${index}`}
                  checked={checked[index] ?? false}
                  onChange={() => toggle(index)}
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary accent-primary cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <label htmlFor={`test-${index}`} className="font-medium text-slate-900 cursor-pointer block">
                    {test.label}
                  </label>
                  {test.hint && (
                    <p className="text-sm text-slate-500 mt-1">How to test: {test.hint}</p>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
          <CardContent className="pt-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset checklist
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
