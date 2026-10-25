import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Saisissez votre adresse email.')
  .pipe(z.email('Adresse email invalide.'))

// Règles identiques à la configuration Supabase (supabase/config.toml).
const motDePasse = z
  .string()
  .min(10, 'Au moins 10 caractères.')
  .regex(/[a-z]/, 'Au moins une minuscule.')
  .regex(/[A-Z]/, 'Au moins une majuscule.')
  .regex(/[0-9]/, 'Au moins un chiffre.')

export const schemaConnexion = z.object({
  email,
  motDePasse: z.string().min(1, 'Saisissez votre mot de passe.'),
})
export type DonneesConnexion = z.infer<typeof schemaConnexion>

export const schemaEmail = z.object({ email })
export type DonneesEmail = z.infer<typeof schemaEmail>

export const schemaNouveauMotDePasse = z
  .object({
    motDePasse,
    confirmation: z.string().min(1, 'Confirmez le mot de passe.'),
  })
  .refine((d) => d.motDePasse === d.confirmation, {
    path: ['confirmation'],
    message: 'Les deux mots de passe ne correspondent pas.',
  })
export type DonneesNouveauMotDePasse = z.infer<typeof schemaNouveauMotDePasse>
