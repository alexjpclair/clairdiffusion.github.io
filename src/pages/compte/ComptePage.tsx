import { BoutonDeconnexion } from '@/components/auth/BoutonDeconnexion'
import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'
import { useSession } from '@/hooks/useSession'

export function ComptePage() {
  const { session } = useSession()
  return (
    <>
      <PageEnTete
        titre="Compte"
        description={session?.user.email ? `Connecté en tant que ${session.user.email}.` : undefined}
        actions={<BoutonDeconnexion />}
      />
      <EnPreparation etape="étape 11" />
    </>
  )
}
