import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '@/routes'

function afficher(chemin: string) {
  const router = createMemoryRouter(routes, { initialEntries: [chemin] })
  render(<RouterProvider router={router} />)
  return router
}

describe('coque de l\'application', () => {
  beforeEach(() => document.documentElement.classList.remove('dark'))

  it('redirige la racine vers les contacts', async () => {
    const router = afficher('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Contacts' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/contacts')
  })

  it('affiche les cinq entrées dans chaque navigation et marque la page active', async () => {
    afficher('/tickets')
    const navigations = await screen.findAllByRole('navigation', { name: 'Navigation principale' })
    expect(navigations).toHaveLength(2)
    for (const nav of navigations) {
      expect(nav.querySelectorAll('a')).toHaveLength(5)
      expect(nav.querySelector('a[aria-current="page"]')).toHaveTextContent('Tickets')
    }
  })

  it('bascule entre thème clair et thème sombre', async () => {
    afficher('/contacts')
    const [bouton] = await screen.findAllByRole('button', { name: 'Passer au thème sombre' })
    await userEvent.click(bouton!)
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('affiche les pages légales hors de la coque', async () => {
    afficher('/legal/cgu')
    expect(await screen.findByRole('heading', { name: "Conditions générales d'utilisation" })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navigation principale' })).not.toBeInTheDocument()
  })

  it('affiche une page introuvable pour une adresse inconnue', async () => {
    afficher('/inexistant')
    expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeInTheDocument()
  })
})
