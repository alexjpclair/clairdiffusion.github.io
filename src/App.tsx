import { AddressBook } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

export function App() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 p-6">
      <div className="flex items-center gap-3 text-primary">
        <AddressBook size={32} aria-hidden />
        <h1 className="text-2xl font-semibold text-foreground">CRM CLAIR DIFFUSION</h1>
      </div>
      <p className="text-muted-foreground">Socle technique en place. Les écrans arrivent aux étapes suivantes.</p>
      <div className="flex gap-3">
        <Button>Action principale</Button>
        <Button variant="secondary">Accent</Button>
        <Button variant="outline">Secondaire</Button>
      </div>
    </main>
  )
}
