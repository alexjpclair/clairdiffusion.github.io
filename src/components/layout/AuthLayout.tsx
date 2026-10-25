import { Outlet } from 'react-router'
import { LiensLegaux } from './LiensLegaux'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="flex w-full max-w-sm items-center justify-between">
        <Logo />
        <ThemeToggle />
      </div>
      <main id="contenu" className="w-full max-w-sm">
        <Outlet />
      </main>
      <LiensLegaux className="justify-center" />
    </div>
  )
}
