import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'

export function ComptePage() {
  return (
    <>
      <PageEnTete titre="Compte" description="Votre profil, votre offre et la gestion de votre compte." />
      <EnPreparation etape="étape 11" />
    </>
  )
}
