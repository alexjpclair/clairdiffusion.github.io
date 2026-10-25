import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { AuthContext } from '@/contexts/auth'
import { lienAuth, supabase } from '@/lib/supabase'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [chargement, setChargement] = useState(true)
  const naviguer = useNavigate()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evenement, nouvelleSession) => {
      setSession(nouvelleSession)
      setChargement(false)
      if (evenement === 'PASSWORD_RECOVERY') naviguer('/definir-mot-de-passe', { replace: true })
    })
    return () => data.subscription.unsubscribe()
  }, [naviguer])

  // Un lien d'invitation ou de réinitialisation mène à la définition du mot de passe ;
  // un lien expiré mène à la connexion, qui affiche le motif.
  useEffect(() => {
    if (lienAuth.erreur) naviguer('/connexion', { replace: true, state: { erreurLien: lienAuth.erreur } })
    else if (lienAuth.type === 'invite' || lienAuth.type === 'recovery') {
      naviguer('/definir-mot-de-passe', { replace: true })
    }
  }, [naviguer])

  return <AuthContext.Provider value={{ session, chargement }}>{children}</AuthContext.Provider>
}
