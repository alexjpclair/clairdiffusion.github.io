import { messageErreur } from './erreurs'

describe('messageErreur', () => {
  it('traduit les codes d’authentification', () => {
    expect(messageErreur({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toBe(
      'Email ou mot de passe incorrect.',
    )
    expect(messageErreur('otp_expired')).toMatch(/expiré/)
  })

  it('explique une limite de l’offre atteinte', () => {
    expect(
      messageErreur({
        code: 'P0001',
        message: 'LIMITE_OFFRE_ATTEINTE',
        details: 'contacts',
        hint: 'L’offre gratuite est limitée à 200 pour cette ressource.',
      }),
    ).toBe('Limite de l’offre gratuite atteinte pour les contacts. L’offre gratuite est limitée à 200 pour cette ressource.')
  })

  it('traduit les erreurs de base de données courantes', () => {
    expect(messageErreur({ code: '23505' })).toMatch(/doublon/)
    expect(messageErreur({ code: '42501' })).toBe('Action non autorisée.')
  })

  it('signale une coupure réseau', () => {
    expect(messageErreur(new TypeError('Failed to fetch'))).toMatch(/connexion internet/)
  })

  it('ne renvoie jamais de message vide', () => {
    for (const valeur of [null, undefined, 42, {}, { code: 'inconnu' }]) {
      expect(messageErreur(valeur)).toBe('Une erreur est survenue. Réessayez.')
    }
  })
})
