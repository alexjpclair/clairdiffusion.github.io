import type { Session } from '@supabase/supabase-js'
import { vi } from 'vitest'

// Doublure du client Supabase pour les tests unitaires : aucun appel réseau.
let sessionCourante: Session | null = null
type Ecouteur = (evenement: string, session: Session | null) => void
const ecouteurs = new Set<Ecouteur>()

export function definirSession(session: Session | null) {
  sessionCourante = session
}

export function fausseSession(email = 'test@exemple.test'): Session {
  return {
    access_token: 'jeton',
    refresh_token: 'jeton',
    expires_in: 3600,
    token_type: 'bearer',
    user: { id: '00000000-0000-0000-0000-000000000001', email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '' },
  } as Session
}

export const lienAuth = { type: null as string | null, erreur: null as string | null }

export const supabase = {
  auth: {
    onAuthStateChange: vi.fn((rappel: Ecouteur) => {
      ecouteurs.add(rappel)
      queueMicrotask(() => rappel('INITIAL_SESSION', sessionCourante))
      return { data: { subscription: { unsubscribe: vi.fn(() => ecouteurs.delete(rappel)) } } }
    }),
    signInWithPassword: vi.fn(async () => ({ data: {}, error: null as unknown })),
    resetPasswordForEmail: vi.fn(async () => ({ data: {}, error: null as unknown })),
    updateUser: vi.fn(async () => ({ data: {}, error: null as unknown })),
    // Comme le vrai client, la déconnexion prévient les écouteurs avant de rendre la main.
    signOut: vi.fn(async () => {
      sessionCourante = null
      ecouteurs.forEach((rappel) => rappel('SIGNED_OUT', null))
      return { error: null as unknown }
    }),
  },
}
