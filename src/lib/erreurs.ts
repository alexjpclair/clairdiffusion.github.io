// Traduction des erreurs techniques en messages compréhensibles. Aucune erreur n'est ignorée :
// un code inconnu produit un message générique, jamais une absence de message.

const MESSAGES_AUTH: Record<string, string> = {
  invalid_credentials: 'Email ou mot de passe incorrect.',
  email_not_confirmed: 'Votre adresse email n’est pas encore confirmée. Consultez l’email reçu.',
  user_banned: 'Ce compte est suspendu.',
  over_request_rate_limit: 'Trop de tentatives. Patientez quelques minutes avant de réessayer.',
  over_email_send_rate_limit: 'Trop d’emails envoyés. Patientez quelques minutes avant de réessayer.',
  weak_password: 'Ce mot de passe est trop faible.',
  same_password: 'Le nouveau mot de passe doit être différent de l’ancien.',
  session_not_found: 'Votre session a expiré. Reconnectez-vous.',
  otp_expired: 'Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.',
  access_denied: 'Ce lien n’est plus valide. Demandez-en un nouveau.',
  signup_disabled: 'Les inscriptions se font uniquement sur invitation.',
}

const RESSOURCES_LIMITE: Record<string, string> = {
  contacts: 'contacts',
  filtres_favoris: 'filtres favoris',
  tickets_ouverts: 'tickets ouverts',
}

interface ErreurAvecCode {
  code?: unknown
  message?: unknown
  details?: unknown
  hint?: unknown
  status?: unknown
}

export function messageErreur(erreur: unknown): string {
  if (typeof erreur === 'string') return MESSAGES_AUTH[erreur] ?? 'Une erreur est survenue. Réessayez.'
  if (!erreur || typeof erreur !== 'object') return 'Une erreur est survenue. Réessayez.'

  const { code, message, details, hint } = erreur as ErreurAvecCode

  if (typeof code === 'string' && MESSAGES_AUTH[code]) return MESSAGES_AUTH[code]

  if (message === 'LIMITE_OFFRE_ATTEINTE') {
    const ressource = typeof details === 'string' ? RESSOURCES_LIMITE[details] : undefined
    const precision = typeof hint === 'string' ? ` ${hint}` : ''
    return `Limite de l’offre gratuite atteinte${ressource ? ` pour les ${ressource}` : ''}.${precision}`
  }
  if (code === '23505') return 'Cet élément existe déjà (doublon).'
  if (code === '23503') return 'Cet élément est lié à d’autres données et ne peut pas être modifié ainsi.'
  if (code === '23514' || code === '22001') return 'Une valeur saisie n’est pas valide.'
  if (code === '42501') return 'Action non autorisée.'
  if (message === 'Failed to fetch' || (erreur instanceof TypeError && /fetch/i.test(String(message)))) {
    return 'Connexion au serveur impossible. Vérifiez votre connexion internet.'
  }
  return 'Une erreur est survenue. Réessayez.'
}
