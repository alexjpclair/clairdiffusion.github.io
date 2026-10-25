import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthApiError } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { definirSession, fausseSession } from '../../../tests/mocks/supabase'
import { afficher } from '../../../tests/rendu'

describe('authentification', () => {
  beforeEach(() => definirSession(null))

  it('redirige un visiteur vers la connexion', async () => {
    const router = afficher('/tickets')
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/connexion')
  })

  it('affiche les erreurs en ligne sans appeler le serveur', async () => {
    afficher('/connexion')
    await userEvent.click(await screen.findByRole('button', { name: 'Se connecter' }))
    expect(await screen.findByText('Saisissez votre adresse email.')).toBeInTheDocument()
    expect(screen.getByText('Saisissez votre mot de passe.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('affiche le motif d’un échec de connexion', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
      data: { user: null, session: null },
      error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'),
    })
    afficher('/connexion')
    await userEvent.type(await screen.findByLabelText('Email'), 'a@b.fr')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect.')
  })

  it('ramène à la page demandée après connexion', async () => {
    const router = afficher('/tickets')
    await userEvent.type(await screen.findByLabelText('Email'), 'a@b.fr')
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/tickets'))
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'a@b.fr', password: 'secret' })
  })

  it('confirme l’envoi du lien de réinitialisation', async () => {
    afficher('/mot-de-passe-oublie')
    await userEvent.type(await screen.findByLabelText('Email'), 'a@b.fr')
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer le lien' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Si un compte existe')
    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('a@b.fr', {
      redirectTo: `${window.location.origin}/definir-mot-de-passe`,
    })
  })

  it('signale un lien invalide sans session', async () => {
    afficher('/definir-mot-de-passe')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ce lien n’est plus valide')
  })

  it('enregistre le nouveau mot de passe avec la session du lien', async () => {
    definirSession(fausseSession('invite@exemple.test'))
    const router = afficher('/definir-mot-de-passe')
    expect(await screen.findByText('Compte : invite@exemple.test')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Nouveau mot de passe'), 'Valide12345')
    await userEvent.type(screen.getByLabelText('Confirmation'), 'Valide12345')
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/contacts'))
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: 'Valide12345' })
  })

  it('déconnecte depuis la page compte', async () => {
    definirSession(fausseSession())
    const router = afficher('/compte')
    await userEvent.click(await screen.findByRole('button', { name: 'Se déconnecter' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/connexion'))
    expect(supabase.auth.signOut).toHaveBeenCalled()
  })
})
