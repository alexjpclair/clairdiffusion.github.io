import { NavLink } from 'react-router'
import { NAVIGATION } from '@/constants/navigation'
import { cn } from '@/lib/utils'

export function NavBasse() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAVIGATION.map(({ chemin, libelle, icone: Icone }) => (
          <li key={chemin}>
            <NavLink
              to={chemin}
              className={({ isActive }) =>
                cn(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icone size={24} weight={isActive ? 'fill' : 'regular'} aria-hidden />
                  {libelle}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
