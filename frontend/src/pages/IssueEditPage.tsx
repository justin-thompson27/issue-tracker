import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError, getIssue, updateIssue } from '../api'
import { useExpiredSession } from '../auth/useExpiredSession'
import type { IssueDraft } from '../api'
import { AddIssueForm } from '../components/AddIssueForm'
import type { Issue } from '../types'
 
type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; issue: Issue }
 
// The page gives this component a key made from the id, so a different issue
// starts a fresh editor that begins as loading. The old one is thrown away.
function IssueEditor({ id }: { id: string }) {
  const navigate = useNavigate()
  const handleExpired = useExpiredSession()
  const [state, setState] = useState<LoadState>({ kind: 'loading' })
 
  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const issue = await getIssue(id)
        if (!ignore) setState({ kind: 'loaded', issue })
      } catch (err) {
        if (ignore) return
        if (err instanceof ApiError && err.status === 401) {
          void handleExpired()
          return
        }
        const message = err instanceof ApiError ? err.message : 'Could not reach the server'
        setState({ kind: 'error', message })
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [id, handleExpired])
 
  async function handleSave(draft: IssueDraft) {
    await updateIssue(id, draft)
    navigate('/')
  }
 
  return (
    <>
      {state.kind === 'loading' && <p role="status">Loading issue…</p>}
      {state.kind === 'error' && <p role="alert">{state.message}</p>}
      {state.kind === 'loaded' && (
        <AddIssueForm
          onAdd={handleSave}
          initial={{
            title: state.issue.title,
            description: state.issue.description,
            stepsToReproduce: state.issue.stepsToReproduce,
            priority: state.issue.priority,
          }}
          submitLabel="Save changes"
          clearOnSuccess={false}
        />
      )}
    </>
  )
}
 
export function IssueEditPage() {
  const { id } = useParams<{ id: string }>()
 
  return (
    <section className="flex flex-col gap-4">
      <h2>Edit issue</h2>
      <Link to="/">Back to all issues</Link>
      {id && <IssueEditor key={id} id={id} />}
    </section>
  )
}
