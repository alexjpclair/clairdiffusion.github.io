import { CircleNotch } from '@phosphor-icons/react'

export function Chargement({ libelle = 'Chargement' }: { libelle?: string }) {
  return (
    <div role="status" className="flex min-h-[50dvh] items-center justify-center gap-2 text-muted-foreground">
      <CircleNotch size={20} className="animate-spin" aria-hidden />
      <span className="text-sm">{libelle}</span>
    </div>
  )
}
