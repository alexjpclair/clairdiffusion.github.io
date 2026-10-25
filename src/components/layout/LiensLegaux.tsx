import { Link } from 'react-router'
import { PAGES_LEGALES } from '@/constants/navigation'
import { cn } from '@/lib/utils'

export function LiensLegaux({ className }: { className?: string }) {
  return (
    <nav aria-label="Informations légales" className={cn('flex flex-wrap gap-x-3 gap-y-1 text-xs', className)}>
      {PAGES_LEGALES.map((page) => (
        <Link key={page.chemin} to={page.chemin} className="text-muted-foreground hover:text-foreground hover:underline pointer-coarse:py-3">
          {page.libelle}
        </Link>
      ))}
    </nav>
  )
}
