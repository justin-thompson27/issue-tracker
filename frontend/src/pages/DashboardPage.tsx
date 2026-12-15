import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Card, CardContent } from '@/components/ui/card'
import { ApiError, searchIssues } from '../api'
import type { Issue, Priority, Status } from '../types'

// 50 is the most the API will send in one answer. Asking for the default (20) would
// make the counts wrong as soon as the project has 21 issues.
const LIMIT = 50

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; issues: Issue[] }

const statusRows: { value: Status; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'closed', label: 'Closed' },
]

const priorityRows: { value: Priority; label: string }[] = [
  { value: 'high', label: 'High priority' },
  { value: 'medium', label: 'Medium priority' },
  { value: 'low', label: 'Low priority' },
]

const linkClass = 'block rounded-md border px-3 py-2 text-sm hover:bg-muted'

type DashboardPageProps = {
  onUnauthorized?: () => void
}

export function DashboardPage({ onUnauthorized }: DashboardPageProps) {
  const [state, setState] = useState<LoadState>({ kind: 'loading' })

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const issues = await searchIssues({ limit: LIMIT })
        if (!ignore) setState({ kind: 'loaded', issues })
      } catch (err) {
        if (ignore) return
        // 401 means "the server does not know who you are": go sign in again.
        // Anything else means "something went wrong": show the server's message.
        if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
          onUnauthorized()
          return
        }
        setState({
          kind: 'error',
          message: err instanceof ApiError ? err.message : 'Could not reach the server',
        })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [onUnauthorized])

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-fuchsia-500">Dashboard</h2>

      {state.kind === 'loading' && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading the dashboard…
        </p>
      )}

      {state.kind === 'error' && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {state.message}
        </p>
      )}

      {state.kind === 'loaded' && state.issues.length === 0 && (
        <p className="text-sm text-muted-foreground italic">No issues yet.</p>
      )}

      {state.kind === 'loaded' && state.issues.length > 0 && (
        <>
          <p className="text-sm  italic text-fuchsia-500">
            {`Counted from ${state.issues.length} ${state.issues.length === 1 ? 'issue' : 'issues'}.`}
          </p>

          {state.issues.length === LIMIT && (
            <p className="rounded-md border p-3 text-sm text-muted-foreground italic">
              There may be more than 50 issues.
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-[#a39bd3]">
              <CardContent className="flex flex-col gap-3 text-pink-800 ">
                <h3 id="by-status-heading" className="text-base font-medium text-black">
                  Issues by status
                </h3>
                <ul aria-labelledby="by-status-heading" className="flex flex-col gap-2">
                  {statusRows.map((row) => {
                    // A derived value: worked out from the list, never stored.
                    const count = state.issues.filter((i) => i.status === row.value).length
                    return (
                      <li key={row.value}>
                        <Link to={`/search?status=${row.value}`} className={`${linkClass} border-black`}>
                          {`${row.label}: ${count}`}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-[#a39bd3]">
              <CardContent className="flex flex-col gap-3 text-pink-600 ">
                <h3 id="by-priority-heading" className="text-base font-medium text-black ">
                  Issues by priority
                </h3>
                <ul aria-labelledby="by-priority-heading" className="flex flex-col gap-2">
                  {priorityRows.map((row) => {
                    const count = state.issues.filter((i) => i.priority === row.value).length
                    return (
                      <li key={row.value}>
                        <Link to={`/search?priority=${row.value}`} className={`${linkClass} text-pink-800  border-black`}>
                          {`${row.label}: ${count}`}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </section>
  )
}