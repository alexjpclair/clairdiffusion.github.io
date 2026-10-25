import { Navigate, Outlet, type RouteObject } from 'react-router'
import { AuthProvider } from '@/components/auth/AuthProvider'
import { RouteProtegee } from '@/components/auth/RouteProtegee'
import { RoutePublique } from '@/components/auth/RoutePublique'
import { AppShell } from '@/components/layout/AppShell'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { LegalLayout } from '@/components/layout/LegalLayout'
import { ConnexionPage } from '@/pages/auth/ConnexionPage'
import { DefinirMotDePassePage } from '@/pages/auth/DefinirMotDePassePage'
import { MotDePasseOubliePage } from '@/pages/auth/MotDePasseOubliePage'
import { ComptePage } from '@/pages/compte/ComptePage'
import { ContactsPage } from '@/pages/contacts/ContactsPage'
import { ImportPage } from '@/pages/import/ImportPage'
import { PageLegale } from '@/pages/legal/PageLegale'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SocietesPage } from '@/pages/societes/SocietesPage'
import { TicketsPage } from '@/pages/tickets/TicketsPage'

export const routes: RouteObject[] = [
  {
    element: (
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    ),
    children: [
      {
        path: '/legal',
        element: <LegalLayout />,
        children: [
          { path: 'mentions-legales', element: <PageLegale titre="Mentions légales" /> },
          { path: 'confidentialite', element: <PageLegale titre="Politique de confidentialité" /> },
          { path: 'cgu', element: <PageLegale titre="Conditions générales d'utilisation" /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          { path: '/definir-mot-de-passe', element: <DefinirMotDePassePage /> },
          {
            element: <RoutePublique />,
            children: [
              { path: '/connexion', element: <ConnexionPage /> },
              { path: '/mot-de-passe-oublie', element: <MotDePasseOubliePage /> },
            ],
          },
        ],
      },
      {
        element: <RouteProtegee />,
        children: [
          {
            path: '/',
            element: <AppShell />,
            children: [
              { index: true, element: <Navigate to="/contacts" replace /> },
              { path: 'contacts', element: <ContactsPage /> },
              { path: 'societes', element: <SocietesPage /> },
              { path: 'tickets', element: <TicketsPage /> },
              { path: 'import', element: <ImportPage /> },
              { path: 'compte', element: <ComptePage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
