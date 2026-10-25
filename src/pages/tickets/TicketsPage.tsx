import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'

export function TicketsPage() {
  return (
    <>
      <PageEnTete titre="Tickets" description="Le suivi de vos dossiers par société." />
      <EnPreparation etape="étape 8" />
    </>
  )
}
