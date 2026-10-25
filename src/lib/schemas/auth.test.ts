import { schemaConnexion, schemaEmail, schemaNouveauMotDePasse } from './auth'

function erreurs(resultat: { success: boolean; error?: { issues: { message: string }[] } }) {
  return resultat.error?.issues.map((i) => i.message) ?? []
}

describe('schémas d’authentification', () => {
  it('exige email et mot de passe à la connexion', () => {
    expect(erreurs(schemaConnexion.safeParse({ email: '', motDePasse: '' }))).toEqual([
      'Saisissez votre adresse email.',
      'Saisissez votre mot de passe.',
    ])
  })

  it('refuse un email mal formé et nettoie les espaces', () => {
    expect(erreurs(schemaEmail.safeParse({ email: 'pas-un-email' }))).toEqual(['Adresse email invalide.'])
    expect(schemaEmail.parse({ email: '  a@b.fr ' }).email).toBe('a@b.fr')
  })

  it('applique les règles du mot de passe', () => {
    expect(erreurs(schemaNouveauMotDePasse.safeParse({ motDePasse: 'court', confirmation: 'court' }))).toEqual([
      'Au moins 10 caractères.',
      'Au moins une majuscule.',
      'Au moins un chiffre.',
    ])
    expect(schemaNouveauMotDePasse.safeParse({ motDePasse: 'Valide12345', confirmation: 'Valide12345' }).success).toBe(true)
  })

  it('vérifie que la confirmation correspond', () => {
    expect(erreurs(schemaNouveauMotDePasse.safeParse({ motDePasse: 'Valide12345', confirmation: 'Autre12345A' }))).toEqual([
      'Les deux mots de passe ne correspondent pas.',
    ])
  })
})
