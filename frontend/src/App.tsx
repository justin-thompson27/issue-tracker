import { Outlet, Route, Routes, useNavigate , useLocation } from 'react-router'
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
import { LandingPage } from './pages/landingPage'
import gengarSideToSide from '@/assets/gengarSideToSide.gif'
import sableye from '@/assets/sableye.gif'
import chadleure from '@/assets/chadelure.gif'
import cerludge from '@/assets/cerludge.gif'
import evoline from '@/assets/evolline.gif'
import gengar from '@/assets/gengar.gif'
import gengarDisappearingLegs from '@/assets/gengarDisappearingLegs.gif'


const backgrounds: Record<string, string> = {
  '/issues': gengarSideToSide,
  '/search': sableye,
  '/dashboard': chadleure,
  '/board': cerludge,
  '/manage-users': evoline,
  '/sign-in': gengar,
}
 


function Layout() {
  const { pathname } = useLocation()
  const bg = backgrounds[pathname] ?? gengarDisappearingLegs

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-black">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between ">
          <h1 className="text-xl font-semibold text-fuchsia-600 block w-full text-center sm:text-left ">Issue Tracker</h1>
          <NavBar />
        </div>
      </header>

      <div className="relative flex-1">
        <div
          className="absolute inset-0 opacity-30 bg-no-repeat bg-fixed bg-[length:300px]"
          style={{ backgroundImage: `url(${bg})`,  backgroundPosition: 'right 0 bottom 80px' }}
          
          aria-hidden="true"
        />
        <main className="relative mx-auto max-w-6xl p-4 flex-1 pb-24">
          <Outlet />
        </main>
        <footer className="w-full mt-1 bg-purple-900 text-white border border-black p-4 text-center fixed bottom-0 left-0  z-50">
          <p>© 2026 Truest Issues. All rights reserved.</p>
        </footer>
      </div>

      <Toaster />
    </div>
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
        canAssign={can(role, 'issue:assign')}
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
        <Route index element ={<LandingPage />} />
        <Route path="sign-in" element={<SignInPage />} />
        <Route element={<RequireAuth />}>
          <Route index path='issues' element={<ListRoute />} />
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
