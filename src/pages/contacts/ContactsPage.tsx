import { EnPreparation } from '@/components/layout/EnPreparation'
import { PageEnTete } from '@/components/layout/PageEnTete'

export function ContactsPage() {
  return (
    <>
      <PageEnTete titre="Contacts" description="Votre annuaire de contacts professionnels." />
      <EnPreparation etape="étape 5" />
    </>
  )
}
