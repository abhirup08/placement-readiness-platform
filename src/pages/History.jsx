import { Link } from 'react-router-dom'
import { getHistory } from '../lib/history'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'

export default function History() {
  const { entries, skippedCount } = getHistory()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">History</h2>
        <p className="text-slate-600 mt-1">
          Past JD analyses. Click an entry to view full results.
        </p>
      </div>

      {skippedCount > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800" role="alert">
          One saved entry couldn&apos;t be loaded. Create a new analysis.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Saved analyses</CardTitle>
          <CardDescription>
            Stored in this browser only (localStorage). Persists after refresh.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <p className="text-slate-600 py-8 text-center">
              No analyses yet. Run one from the Analyze page.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {entries.map(entry => (
                <li key={entry.id}>
                  <Link
                    to={`/dashboard/results?id=${entry.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {entry.company || 'No company'} {entry.role && `· ${entry.role}`}
                      </p>
                      <p className="text-sm text-slate-500">
                        {new Date(entry.updatedAt ?? entry.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className="flex-shrink-0 inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium bg-primary/10 text-primary">
                      {entry.finalScore ?? entry.baseScore} score
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
