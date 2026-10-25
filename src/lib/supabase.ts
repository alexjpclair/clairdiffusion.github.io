import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const url = import.meta.env.VITE_SUPABASE_URL
const clePublique = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !clePublique) {
  throw new Error('Configuration manquante : VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY (voir .env.example).')
}

// Type et erreur du lien reçu par email (invitation, réinitialisation), lus avant que le client
// Supabase n'efface le fragment de l'adresse.
const fragment = new URLSearchParams(window.location.hash.slice(1))
export const lienAuth = {
  type: fragment.get('type'),
  erreur: fragment.get('error_code') ?? fragment.get('error'),
}

export const supabase = createClient<Database>(url, clePublique, {
  auth: {
    // Les invitations envoyées depuis le tableau de bord utilisent ce flux.
    flowType: 'implicit',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
