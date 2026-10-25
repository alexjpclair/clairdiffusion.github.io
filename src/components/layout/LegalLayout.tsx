import { ArrowLeft } from '@phosphor-icons/react'
import { Link, Outlet } from 'react-router'
import { Button } from '@/components/ui/button'
import { LiensLegaux } from './LiensLegaux'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

// Mise en page des pages légales, accessibles sans être connecté.
export function LegalLayout() {
  return (
    <div className="min-h-dvh">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-4">
          <Logo />
          <ThemeToggle />
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-3xl px-4 py-8">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-3">
          <Link to="/">
            <ArrowLeft aria-hidden />
            Retour à l'application
          </Link>
        </Button>
        <Outlet />
        <LiensLegaux className="mt-10 border-t pt-4" />
      </main>
    </div>
  )
}
