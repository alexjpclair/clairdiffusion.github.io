import { SignOut } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { MessageErreur } from '@/components/layout/MessageErreur'
import { Button } from '@/components/ui/button'
import { messageErreur } from '@/lib/erreurs'
import { supabase } from '@/lib/supabase'

export function BoutonDeconnexion() {
  const naviguer = useNavigate()
  const [erreur, setErreur] = useState<string | null>(null)

  async function deconnecter() {
    setErreur(null)
    const { error } = await supabase.auth.signOut()
    if (error) {
      setErreur(messageErreur(error))
      return
    }
    naviguer('/connexion', { replace: true })
  }

  return (
    <div className="flex flex-col gap-3">
      {erreur && <MessageErreur>{erreur}</MessageErreur>}
      <Button variant="outline" onClick={deconnecter} className="self-start">
        <SignOut aria-hidden />
        Se déconnecter
      </Button>
    </div>
  )
}
