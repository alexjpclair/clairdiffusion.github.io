import { Outlet } from 'react-router'
import { EnTeteMobile } from './EnTeteMobile'
import { NavBasse } from './NavBasse'
import { NavLaterale } from './NavLaterale'

export function AppShell() {
  return (
    <div className="flex min-h-dvh">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu
      </a>
      <NavLaterale />
      <div className="flex min-w-0 flex-1 flex-col">
        <EnTeteMobile />
        <main id="contenu" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:px-8 md:pb-10">
          <Outlet />
        </main>
      </div>
      <NavBasse />
    </div>
  )
}
