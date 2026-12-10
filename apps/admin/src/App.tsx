import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/app-shell.js'
import { RequireAuth } from './components/require-auth.js'
import { ItemDetailPage } from './pages/item-detail-page.js'
import { ItemsPage } from './pages/items-page.js'
import { LoginPage } from './pages/login-page.js'

/** Copy this file's route shape for a new resource: one list route, one
 * detail route, both nested under the guarded `AppShell` layout. */
export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<ItemsPage />} />
          <Route path="items/:id" element={<ItemDetailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
