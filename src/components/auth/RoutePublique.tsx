import { Navigate, Outlet } from 'react-router'
import { Chargement } from '@/components/layout/Chargement'
import { useSession } from '@/hooks/useSession'

// Pages réservées aux visiteurs non connectés (connexion, mot de passe oublié).
export function RoutePublique() {
  const { session, chargement } = useSession()
  if (chargement) return <Chargement />
  if (session) return <Navigate to="/contacts" replace />
  return <Outlet />
}
