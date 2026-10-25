import { Navigate, Outlet, useLocation } from 'react-router'
import { Chargement } from '@/components/layout/Chargement'
import { useSession } from '@/hooks/useSession'

export function RouteProtegee() {
  const { session, chargement } = useSession()
  const emplacement = useLocation()

  if (chargement) return <Chargement />
  if (!session) return <Navigate to="/connexion" replace state={{ retour: emplacement.pathname }} />
  return <Outlet />
}
