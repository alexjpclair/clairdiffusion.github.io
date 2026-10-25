import { useContext } from 'react'
import { AuthContext } from '@/contexts/auth'

export function useSession() {
  const etat = useContext(AuthContext)
  if (!etat) throw new Error('useSession doit être utilisé sous AuthProvider.')
  return etat
}
