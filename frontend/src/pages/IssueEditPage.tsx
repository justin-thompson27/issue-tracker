import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError, getIssue, updateIssue , generateIssueTitle, } from '../api'
import { useExpiredSession } from '../auth/useExpiredSession'
import type { IssueDraft } from '../api'
import { AddIssueForm } from '../components/AddIssueForm'
import type { Issue } from '../types'
import  type { TriageTitleSuggestion } from '@/schemas/triageSchemas'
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
  
  const [suggestion, setSuggestion] = useState<TriageTitleSuggestion | null>(null)
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)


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


  async function handleGenerateTitle() {
  try {
    setGenerating(true)
    setGenerateError(null)
    setSuggestion(null)

    const result = await generateIssueTitle(id)

    setSuggestion(result)
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      void handleExpired()
      return
    }

    setGenerateError(
      err instanceof ApiError
        ? err.message
        : 'Could not generate a title'
    )
  } finally {
    setGenerating(false)
  }
}
 
  return (
    <>
        <button
      type="button"
      onClick={handleGenerateTitle}
      className='border border-black rounded-3xl text-pink-400 w-fit items-center px-4 py-2 mx-auto'
      disabled={generating}
    >
      {generating ? 'Generating...' : '✨ Generate Title with AI'}
    </button>

    {generateError && (
      <p role="alert">{generateError}</p>
    )}

   {suggestion && (
  <div className='text-fuchsia-500'>
    <p  className='py-2 '> Suggested title: <span className='font-medium'>{suggestion.title}</span></p>
    <p className='italic'>{suggestion.reason}</p>

    <button
    className='border-2 border-black rounded-lg py-1 px-2 bg-primary text-white my-1 '
      type="button"
      onClick={() => setSuggestion(null)}>
      Dismiss
    </button>
  </div>
)}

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
    <section className="flex flex-col gap-4 text-pink-600">
      <h2>Edit issue</h2>
      <Link to="/">Back to all issues</Link>
      {id && <IssueEditor key={id} id={id} />}
     
    </section>
  )
}
