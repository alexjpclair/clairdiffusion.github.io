import { createContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export interface EtatAuth {
  session: Session | null
  chargement: boolean
}

export const AuthContext = createContext<EtatAuth | null>(null)
