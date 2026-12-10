import { Outlet, Route, Routes, useNavigate } from 'react-router'
import { Toaster } from '@/components/ui/toast'
import { RequireAuth } from './auth/RequireAuth'
import { useAuth } from './auth/AuthContext'
import { useExpiredSession } from './auth/useExpiredSession'
import { can, hasRole } from './auth/permissions'
import { NavBar } from './components/NavBar'
import { IssueEditPage } from './pages/IssueEditPage'
import { IssueListPage } from './pages/IssueListPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SearchPage } from './pages/SearchPage'
import { SignInPage } from './pages/SignInPage'
import { DashboardPage } from './pages/DashboardPage'
import { BoardPage } from './pages/BoardPage'
import { UserPage } from './pages/UserPage'

function Layout() {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold text-fuchsia-600">Issue Tracker</h1>
          <NavBar />
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-4">
        <Outlet />
      </main>
      <Toaster />
    </>
  )
}
 
// The list page does not know about the router or the session.
// This small wrapper connects them and decides which buttons to show.
function ListRoute() {
  const navigate = useNavigate()
  const auth = useAuth()
  const handleExpired = useExpiredSession()
  const role = auth.status === 'signed-in' ? auth.user.role : undefined
 
  return (
    <>
      {!hasRole(role) && (
        <p className="mb-4 rounded-md border p-3 text-sm text-muted-foreground">
          You are signed in, but your account has no role yet, so you can look but not change anything.
        </p>
      )}
      <IssueListPage
        onSelect={(id) => navigate(`/edit/${id}`)}
        onUnauthorized={handleExpired}
        canCreate={can(role, 'issue:create')}
        // Closing needs the issue:close role. Any other status change needs the person to be the
        // assignee, which the page cannot see. So anybody with a role gets the dropdown and the
        // API decides, and its message is shown if it says no.
        canChangeStatus={hasRole(role)}
        canDelete={can(role, 'issue:delete')}
      />
    </>
  )
}

function ListUserRoute() {


  const auth = useAuth()
  const handleExpired = useExpiredSession()
  const role = auth.status === 'signed-in' ? auth.user.role : undefined
 
  return (
    <>
      {!hasRole(role) && (
        <p className="mb-4 rounded-md border p-3 text-sm text-muted-foreground">
          You are signed in, but your account has no role yet, so you can look but not change anything.
        </p>
      )}
      <UserPage
        onUnauthorized={handleExpired}
        canFire={can(role, 'user:ban')}
        // Closing needs the issue:close role. Any other status change needs the person to be the
        // assignee, which the page cannot see. So anybody with a role gets the dropdown and the
        // API decides, and its message is shown if it says no.
        canChangeStatus={can(role , 'user:update')}
      />
    </>
  )
}
 
function SearchRoute() {
  const navigate = useNavigate()
  const handleExpired = useExpiredSession()
  return <SearchPage onSelect={(id) => navigate(`/edit/${id}`)} onUnauthorized={handleExpired} />
}

function DashboardRoute() {
  const handleExpired = useExpiredSession()
  return <DashboardPage onUnauthorized={handleExpired} />
}

function BoardRoute(){
  const auth = useAuth()
  const navigate = useNavigate()
  const handleExpired = useExpiredSession()
  const role = auth.status === 'signed-in' ? auth.user.role : undefined
  return <BoardPage onSelect={(id) => navigate(`/edit/${id}`)}
onUnauthorized={handleExpired} canChangeStatus={hasRole(role)} />
}
 
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="sign-in" element={<SignInPage />} />
        <Route element={<RequireAuth />}>
          <Route index element={<ListRoute />} />
          <Route path="edit/:id" element={<IssueEditPage />} />
          <Route path="search" element={<SearchRoute />} />
           <Route path="dashboard" element={<DashboardRoute />} />
          <Route path="board" element={<BoardRoute />} />
          <Route path="manage-users" element={<ListUserRoute />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
