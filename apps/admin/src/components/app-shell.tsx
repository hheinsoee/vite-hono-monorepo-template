import { Button } from '@template/ui'
import { LayoutGrid, LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useMe } from '../hooks/use-me.js'
import { signOut } from '../lib/auth-client.js'

const NAV_ITEMS = [{ to: '/', label: 'Items', icon: LayoutGrid }]

/** One shared chrome for every authenticated screen. Add a nav entry here
 * whenever a new top-level resource route is introduced. */
export function AppShell() {
  const navigate = useNavigate()
  const meQuery = useMe()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-dvh">
      <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-background p-4">
        <p className="mb-6 px-2 text-sm font-semibold text-foreground">Admin</p>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors duration-(--duration-fast) ${
                  isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`
              }
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6">
          <span className="text-sm text-muted-foreground">
            {meQuery.data ? (meQuery.data.name ?? meQuery.data.email) : ''}
          </span>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </Button>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
