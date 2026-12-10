import { useEffect, useState } from 'react'
import { ApiError, listIssues, setStatus } from '../api'

import { notify } from '../lib/notify'
import type { Issue, Status } from '../types'
import { IssueCard } from '@/components/IssueCard'


type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; issues: Issue[] } //load state similar to the list page

const alertClass = 'rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive'


function messageFor(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Could not reach the server' //same as the list page
}

const columns: { status: Status; label: string }[] = [
  { status: 'open', label: 'Open' },
  { status: 'in-progress', label: 'In progress' }, // check your real Status values
  { status: 'closed', label: 'Closed' },
] //this will be used to create the columns when we use map to loop through everything and create a column for each one 


type BoardPageProps = { //props for the function but only onSelect, onUnauthorized, and canChangeStatus are needed for the board page
  onSelect?: (id: string) => void
  onUnauthorized?: () => void
  canChangeStatus?: boolean

}

 export function BoardPage({
  onSelect,
  onUnauthorized,
  canChangeStatus = true,
}: BoardPageProps) {

  const [state, setState] = useState<LoadState>({ kind: 'loading' }) //similar to to the list page
  const [actionError, setActionError] = useState<string | null>(null) //errors are set to null at the start and are handle by this use state

  useEffect(() => { //similar structure to the list page 
      let ignore = false
      const load = async () => {
        try {
          const issues = await listIssues()
          if (!ignore) setState({ kind: 'loaded', issues })
        } catch (err) {
          if (ignore) return
          if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
            onUnauthorized()
            return
          }
          setState({ kind: 'error', message: messageFor(err) })
        }
      }
      load()
      return () => {
        ignore = true
      }
    }, [onUnauthorized])

    

  function replaceIssues(change: (issues: Issue[]) => Issue[]) {
    setState((current) =>
      current.kind === 'loaded' ? { kind: 'loaded', issues: change(current.issues) } :
current,
    )
  }

  function failAction(err: unknown) {
    if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
      onUnauthorized()
      return
    }
    setActionError(messageFor(err))
  }
 async function handleStatusChange(id: string, status: Status) {
    setActionError(null)
    try {
      const updated = await setStatus(id, status)
      replaceIssues((issues) => issues.map((i) => (i._id === id ? updated : i)))
      notify('Status updated')
    } catch (err) {
      failAction(err)
    }
  }


  if (state.kind === 'loading') return <p role="status" className="text-sm text-muted-foreground">Loading issues…</p>
    if (state.kind === 'error') return <p role="alert" className={alertClass}
    >{state.message}</p>


  return ( //first return is for the board page
    //if there is an action error, it will be displayed here
    //maps through the the columns array creating a section for each column only containing the issues that match the status of the column
    <div className="flex flex-col gap-6 text-fuchsia-500"> 
      <h2>Board</h2> 
      {actionError && <p role="alert" className={alertClass}>{actionError}</p>} 
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {columns.map(({ status, label }) => {
          const cards = state.issues.filter((i) => i.status === status) //filters te issues based on the status
          const headingId = `column-${status}` //the key is for react to know which column gets updated when the page updates 

          return ( //second return is the columns created by the map function 
            //if the column is empty it displays Nothing Here
            <section key={status} aria-labelledby={headingId} className="min-w-0">
              <h3 id={headingId}>{label}</h3>
             <p>{cards.length} {cards.length === 1 ? 'issue' : 'issues'}</p> 
              {cards.length === 0 ? (
                <p>Nothing here.</p>
              ) :  (
              <div className="mt-2 flex flex-col gap-4">
              {cards.map((issue) => (
              <IssueCard
                key={issue._id}
                issue={issue}
                onSelect={onSelect}
                onStatusChange={canChangeStatus ? handleStatusChange : undefined}
              />
            ))}
          </div>
          )}
          </section>
          )
        })}
      </div>
    </div>
  )
}
  


