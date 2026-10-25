import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'

export function SocietesPage() {
  return (
    <>
      <PageEnTete titre="Sociétés" description="Les sociétés de votre réseau, leurs contacts et leurs dossiers." />
      <EnPreparation etape="étape 4" />
    </>
  )
}
