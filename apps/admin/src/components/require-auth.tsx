import { Spinner } from '@template/ui'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../lib/auth-client.js'

/** Gate for every authenticated route. Reads the reactive Better Auth session
 * store directly instead of round-tripping through the API, so navigation
 * reacts the instant sign-in/sign-out settles. A 401 from any API call also
 * lands here via `ApiError` handling at the call site. */
export function RequireAuth() {
  const { data, isPending } = useSession()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner size={24} />
      </div>
    )
  }

  if (!data?.user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
