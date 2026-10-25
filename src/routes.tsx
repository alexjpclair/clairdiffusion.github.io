import { Navigate, type RouteObject } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { LegalLayout } from '@/components/layout/LegalLayout'
import { ComptePage } from '@/pages/compte/ComptePage'
import { ContactsPage } from '@/pages/contacts/ContactsPage'
import { ImportPage } from '@/pages/import/ImportPage'
import { PageLegale } from '@/pages/legal/PageLegale'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SocietesPage } from '@/pages/societes/SocietesPage'
import { TicketsPage } from '@/pages/tickets/TicketsPage'

export const routes: RouteObject[] = [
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
]
