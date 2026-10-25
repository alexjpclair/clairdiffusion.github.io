import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function EnTeteMobile() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card px-4 pt-[env(safe-area-inset-top)] md:hidden">
      <Logo />
      <ThemeToggle />
    </header>
  )
}
