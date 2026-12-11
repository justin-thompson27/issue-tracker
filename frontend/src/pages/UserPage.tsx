import { useEffect, useState } from 'react'
import { ApiError, listUsers,  setUserStatus } from '../api'
import { notify } from '../lib/notify'
import type { CombinedExtendedUser , EmployeeStatus } from '../../../src/schema/userSchemas'

import { UserList } from '@/components/UserList'
import { ZodError } from 'zod'



type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; users: CombinedExtendedUser[] } //load state similar to the list page

const alertClass = 'rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive'


function messageFor(err: unknown): string {
  console.log('Error:', err)
  return err instanceof ApiError ? err.message : 'Could not reach the server' //same as the list page
}


type UserPageProps = { //props for the function but only onSelect, onUnauthorized, and canChangeStatus are needed for the board page
  
  onUnauthorized?: () => void
  canChangeStatus?: boolean
  canFire?: boolean
}

 export function UserPage({
  onUnauthorized,
  canChangeStatus =false,
  canFire = false,
}: UserPageProps) {

  const [state, setState] = useState<LoadState>({ kind: 'loading' }) //similar to to the list page
  const [actionError, setActionError] = useState<string | null>(null) //errors are set to null at the start and are handle by this use state

  useEffect(() => { //similar structure to the list page 
      let ignore = false
      const load = async () => {
        try {
          const users = await listUsers()
          if (!ignore) setState({ kind: 'loaded', users})
        } catch (err) {
        /* console.error('listUsers failed:', err)  */
          if (ignore) return
       /*    if (err instanceof ZodError) {
  console.table(err.issues.map(i => ({ path: i.path.join('.'), message: i.message })))
} */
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

    

  function replaceUsers(change: (users: CombinedExtendedUser[]) => CombinedExtendedUser[]) {
    setState((current) =>
      current.kind === 'loaded' ? { kind: 'loaded', users: change(current.users) } :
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
 async function handleStatusChange(id: string, status: EmployeeStatus) {
    setActionError(null)
    try {
      const updated = await setUserStatus(id, status)
          console.log("UPDATED USER FROM SERVER:", updated)
    console.log("CREATED AT:", updated.createdAt)
      replaceUsers((users) => users.map((u) => (u.userId === id ? updated : u)))
      notify('Status updated')
    } catch (err) {
       if (err instanceof ZodError) {
    console.table(err.issues.map(i => ({ path: i.path.join('.'), message: i.message })))
  }
      failAction(err)
    }
  }

    async function handleFire(id: string) {
      setActionError(null)
    try {
      const updated = await setUserStatus(id, "banned")
      replaceUsers((users) => users.map((u) => (u.userId === id ? updated : u)))
      notify('User Fired')
    } catch (err) {
      failAction(err)
    }
    }


  if (state.kind === 'loading') return <p role="status" className="text-sm text-muted-foreground">Loading users…</p>
    if (state.kind === 'error') return <p role="alert" className={alertClass}
    >{state.message}</p>


  return ( //first return is for the board page
    //if there is an action error, it will be displayed here
    //maps through the the columns array creating a section for each column only containing the issues that match the status of the column
    <div className="flex flex-col gap-6"> 
      <h2 className="text-fuchsia-500 font-bold">Users</h2> 
      {actionError && <p role="alert" className={alertClass}>{actionError}</p>} 
     {state.users.length === 0 ? (
            <p className="text-sm text-zinc-500">No users yet. Add the first one.</p>
          ) : (
            <UserList
              users={state.users}
              onEmployeeStatusChange={canChangeStatus ? handleStatusChange : undefined}
              onFire={canFire? handleFire : undefined}
            />
          )}
        </div>
     
  )
}
  


