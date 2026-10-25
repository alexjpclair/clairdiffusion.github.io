import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'

export function ImportPage() {
  return (
    <>
      <PageEnTete titre="Import" description="Importer des contacts depuis un fichier CSV." />
      <EnPreparation etape="étape 10" />
    </>
  )
}
