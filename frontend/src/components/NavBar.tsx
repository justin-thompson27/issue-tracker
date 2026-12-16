import { NavLink, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/permissions'
import { authClient } from '../lib/authClient'
 
function linkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-md px-2 py-1 text-sm',
    isActive ? 'bg-purple-900 text-red-500 font-semibold border border-black' : 'text-foreground hover:bg-accent hover:text-destructive',
  )
}
 
// On a phone the links stack. From the "sm" width up they sit in a row.
export function NavBar() {
  const auth = useAuth()
  const navigate = useNavigate()
 
  async function handleSignOut() {
    await authClient.signOut()
    navigate('/sign-in')
  }
 
  return (
    <nav aria-label="Main" className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4 text-fuchsia-500 ">
      {auth.status === 'signed-in' && (
        <NavLink to="/issues" end className={linkClass}>
          <span className="text-fuchsia-500">Issues</span>
        </NavLink>
      )}
      {auth.status === 'signed-in' && (
        <NavLink to="/search" className={linkClass} >
          <span className="text-fuchsia-500"> Search</span>
        </NavLink>
      )}
      {auth.status === 'signed-in' && (
        <span className="px-2 text-sm text-red-300">
          {auth.user.name}
          {hasRole(auth.user.role) ? ` (${auth.user.role})` : ' (no role yet)'}
        </span>
      )}
       {auth.status === 'signed-in' && (
        <NavLink to="/dashboard" className={linkClass}>
          <span className="text-fuchsia-500"> Dashboard</span>
        </NavLink>
      )}
      {auth.status === 'signed-in' && (
        <NavLink to="/board" className={linkClass}>
          <span className="text-fuchsia-500">Board</span>
        </NavLink>
      )}
      {auth.status === 'signed-in' && (
        <NavLink to="/manage-users" className={linkClass}>
          <span className="text-fuchsia-500">Users</span>
        </NavLink>
      )}
      {auth.status === 'signed-in' && (
        <Button type="button" variant="outline" size="sm" onClick={handleSignOut} className="border border-black hover:bg-accent">
          Sign out
        </Button>
      )}
      {auth.status === 'signed-out' && (
        <NavLink to="/sign-in" className={ 'block w-full text-center sm:text-left rounded-lg  border border-black hover:bg-accent whitespace-nowrap shrink-0 w-auto px-4' + linkClass}>
          Sign in
        </NavLink>
      )}
    </nav>
  )
}
