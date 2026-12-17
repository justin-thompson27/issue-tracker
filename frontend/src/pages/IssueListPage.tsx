import { useEffect, useState } from 'react'
import { ApiError, assignIssue, createIssue, deleteIssue, listIssues, listUsers, setStatus } from '../api'
import type { IssueDraft } from '../api'
import { AddIssueForm } from '../components/AddIssueForm'
import { IssueList } from '../components/IssueList'
import { notify } from '../lib/notify.ts'
import type { Issue, Status } from '../types'
import type { CombinedExtendedUser } from '../../../src/schema/userSchemas.ts'

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; issues: Issue[] , users: CombinedExtendedUser[] }
 
const alertClass = 'rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive'
 
function messageFor(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Could not reach the server'
}
 
type IssueListPageProps = {
  onSelect?: (id: string) => void
  onUnauthorized?: () => void
  canCreate?: boolean
  canChangeStatus?: boolean
  canDelete?: boolean
  canAssign? : boolean
}

 //A "page" in this project is the component a route draws, and it owns the loading of its own data. It lives in src/pages. The card and the list are pieces: they live in src/components, stay simple, and only draw what they are handed 
export function IssueListPage({
  onSelect,
  onUnauthorized,
  canCreate = true,
  canChangeStatus = true,
  canDelete = true,
  canAssign =true
}: IssueListPageProps) {

  const [state, setState] = useState<LoadState>({ kind: 'loading' })
  const [actionError, setActionError] = useState<string | null>(null)
 
  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const issues = await listIssues()  //lists issues that have been parse to the schema and returns an array of issues if they all pass the schema check otherwise it will throw an error
        const needsUsers = canAssign || issues.some((i) => i.assignedTo)
        const users = needsUsers ? await listUsers().catch(() => []) : []//if users fails it crates an empty list
          
        if (!ignore) setState({ kind: 'loaded', issues , users }) //if ignore is false  then the state will be set to loaded and loaded takes an array of issues as a parameter 
      } catch (err) {
        if (ignore) return
         if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
          onUnauthorized()
          return
        }
        setState({ kind: 'error', message: messageFor(err) }) //if ignore is true then it returns otherwise if a error is thrown the stat becomes error which takes a parameter of message which will be the api error message other it will default to "could not reach the server" if the error is not an instance of ApiError
        //when we use the send function for api.ts it can throw the APIerror if the request fails and the error will be caught here and the message will be displayed to the user
      }
    }
    load()
    return () => {
      ignore = true
    } // once this it set to true the code in load will stop before it can set the state to loaded or error because the component has been unmounted 
  }, [onUnauthorized, canAssign]) //since the array is empty this effect will only run once when the component is mounted and not again when it is updated or unmounts (is removed from the screen).
 
 
  function replaceIssues(change: (issues: Issue[]) => Issue[]) {
    setState((current) =>
      current.kind === 'loaded' ? {
      ...current,
      issues: change(current.issues)
    } : current,
    )
  }
 
   function failAction(err: unknown) {
    if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
      onUnauthorized()
      return
    }
    setActionError(messageFor(err))
  }

   async function handleAdd(draft: IssueDraft) {
    const created = await createIssue(draft)
    replaceIssues((issues) => [...issues, created])
    notify('Issue added')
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


async function handleAssign(id: string, userId: string) {
  setActionError(null)

  try {
    // Send the assignment request to the backend
   

    // Find the selected user in the loaded users array
    const user = state.kind === 'loaded'
      ? state.users.find((u) => u.userId === userId)
      : undefined


      if (user) {
        await assignIssue(id, user.userId , user.fullName )
      }
       
    if (!user) {
      throw new Error('Could not find the selected user')
    }

    // Update the issue in React state
    replaceIssues((issues) =>
      issues.map((i) =>
        i._id === id
          ? {
              ...i,
              assignedTo: {
                userId: user.userId,
                fullName: user.fullName,
              },
            }
          : i
      )
    )
    notify('Issue Assigned')
  } catch (err) {
    failAction(err)
  }
}

 
   async function handleDelete(id: string) {
    setActionError(null)
    try {
      await deleteIssue(id)
      replaceIssues((issues) => issues.filter((i) => i._id !== id))
      notify('Issue deleted')
    } catch (err) {
      failAction(err)
    }
  }
  

 
  if (state.kind === 'loading') return <p role="status" className="text-sm text-muted-foreground">Loading issues…</p>
  if (state.kind === 'error') return <p role="alert" className={alertClass}>{state.message}</p>
 //what this function returns is the array of issues from the loaded state which was assigned to it by the set state function in load 
  return (
    <div className="flex flex-col gap-6">
      {canCreate && <AddIssueForm onAdd={handleAdd} />}
      {actionError && <p role="alert" className={alertClass}>{actionError}</p>}
      {state.issues.length === 0 ? (
        <p className="text-sm text-muted-foreground">No issues yet. Add the first one.</p>
      ) : (
        <IssueList
          issues={state.issues}
          users={state.users}
          onSelect={onSelect}
          onStatusChange={canChangeStatus ? handleStatusChange : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          onAssign={handleAssign}
          canAssign={canAssign}
        />
      )}
    </div>
  )
}








