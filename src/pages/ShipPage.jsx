import { Link } from 'react-router-dom'
import { allTestsPassed } from '../lib/testChecklist'
import { isShipped } from '../lib/proofSubmission'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { Lock, CheckCircle } from 'lucide-react'

export default function ShipPage() {
  const unlocked = allTestsPassed()
  const shipped = isShipped()

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Ship</h1>
            <p className="text-slate-600 mt-1">
              {!unlocked
                ? 'Complete the test checklist to unlock.'
                : shipped
                  ? 'All conditions met. Status: Shipped.'
                  : 'All tests passed. Complete Proof page for Shipped status.'}
            </p>
          </div>
          {unlocked && (
            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                shipped ? 'bg-primary/15 text-primary border border-primary/30' : 'bg-slate-200 text-slate-700 border border-slate-200'
              }`}
            >
              {shipped ? 'Shipped' : 'In Progress'}
            </span>
          )}
        </div>

        {!unlocked ? (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-slate-900">Locked</CardTitle>
                  <CardDescription>
                    Complete all 10 tests on the Test Checklist to unlock shipping.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link
                to="/prp/07-test"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
              >
                Go to Test Checklist
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {shipped && (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="py-6">
                  <p className="text-slate-800 font-medium leading-relaxed">You built a real product.</p>
                  <p className="text-slate-700 mt-1 leading-relaxed">Not a tutorial. Not a clone.</p>
                  <p className="text-slate-700 leading-relaxed">A structured tool that solves a real problem.</p>
                  <p className="text-slate-800 font-medium mt-3">This is your proof of work.</p>
                </CardContent>
              </Card>
            )}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-slate-900">Ready to ship</CardTitle>
                    <CardDescription>
                      All 10 tests are passed.
                      {shipped ? ' Proof and links complete. Status: Shipped.' : ' Complete the Proof page (8 steps + 3 links) for Shipped status.'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-3">
                  Run the test checklist again anytime from the Test page to re-verify before a release.
                </p>
                <Link
                  to="/prp/proof"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Go to Proof & Submission →
                </Link>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
