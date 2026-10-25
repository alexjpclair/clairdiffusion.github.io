import { CircleNotch } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export function BoutonEnvoi({ enCours, children }: { enCours: boolean; children: ReactNode }) {
  return (
    <Button type="submit" disabled={enCours} className="w-full">
      {enCours && <CircleNotch className="animate-spin" aria-hidden />}
      {children}
    </Button>
  )
}
