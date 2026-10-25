import { Wrench } from '@phosphor-icons/react'

// Contenu provisoire des écrans dont l'étape n'est pas encore réalisée.
export function EnPreparation({ etape }: { etape: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card p-10 text-center">
      <Wrench size={32} className="text-muted-foreground" aria-hidden />
      <p className="text-sm text-muted-foreground">Écran en préparation ({etape}).</p>
    </div>
  )
}
