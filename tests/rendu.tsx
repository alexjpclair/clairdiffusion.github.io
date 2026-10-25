import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '@/routes'

// Rendu de l'application complète à une adresse donnée.
export function afficher(chemin: string) {
  const router = createMemoryRouter(routes, { initialEntries: [chemin] })
  render(<RouterProvider router={router} />)
  return router
}
