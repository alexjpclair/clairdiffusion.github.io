import { NavLink } from 'react-router'
import { NAVIGATION } from '@/constants/navigation'
import { cn } from '@/lib/utils'
import { LiensLegaux } from './LiensLegaux'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function NavLaterale() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-card md:flex">
      <div className="flex h-16 items-center justify-between gap-2 border-b px-4">
        <Logo />
        <ThemeToggle />
      </div>
      <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-1 p-3">
        {NAVIGATION.map(({ chemin, libelle, icone: Icone }) => (
          <NavLink
            key={chemin}
            to={chemin}
            className={({ isActive }) =>
              cn(
                'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors pointer-coarse:h-11',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )
            }
          >
            <Icone size={20} aria-hidden />
            {libelle}
          </NavLink>
        ))}
      </nav>
      <LiensLegaux className="border-t p-4" />
    </aside>
  )
}
