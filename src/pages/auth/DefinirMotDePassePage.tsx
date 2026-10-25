import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { BoutonEnvoi } from '@/components/formulaire/BoutonEnvoi'
import { ChampTexte } from '@/components/formulaire/ChampTexte'
import { Chargement } from '@/components/layout/Chargement'
import { MessageErreur } from '@/components/layout/MessageErreur'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { useSession } from '@/hooks/useSession'
import { messageErreur } from '@/lib/erreurs'
import { schemaNouveauMotDePasse, type DonneesNouveauMotDePasse } from '@/lib/schemas/auth'
import { supabase } from '@/lib/supabase'

// Atteinte par le lien d'invitation ou de réinitialisation, qui ouvre une session.
export function DefinirMotDePassePage() {
  const { session, chargement } = useSession()
  const naviguer = useNavigate()
  const [erreur, setErreur] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DonneesNouveauMotDePasse>({ resolver: zodResolver(schemaNouveauMotDePasse) })

  async function envoyer({ motDePasse }: DonneesNouveauMotDePasse) {
    setErreur(null)
    const { error } = await supabase.auth.updateUser({ password: motDePasse })
    if (error) {
      setErreur(messageErreur(error))
      return
    }
    naviguer('/contacts', { replace: true })
  }

  if (chargement) return <Chargement />

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl">Définir votre mot de passe</h1>
        </CardTitle>
        {session?.user.email && <CardDescription>Compte : {session.user.email}</CardDescription>}
      </CardHeader>
      <CardContent>
        {!session ? (
          <div className="flex flex-col gap-4">
            <MessageErreur>Ce lien n’est plus valide. Demandez-en un nouveau.</MessageErreur>
            <Link
              to="/mot-de-passe-oublie"
              className="inline-flex min-h-11 items-center justify-center text-sm text-primary hover:underline"
            >
              Recevoir un nouveau lien
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(envoyer)} noValidate>
            <FieldGroup>
              {erreur && <MessageErreur>{erreur}</MessageErreur>}
              <ChampTexte
                id="mot-de-passe"
                libelle="Nouveau mot de passe"
                type="password"
                autoComplete="new-password"
                aide="Au moins 10 caractères, avec une minuscule, une majuscule et un chiffre."
                erreur={errors.motDePasse?.message}
                {...register('motDePasse')}
              />
              <ChampTexte
                id="confirmation"
                libelle="Confirmation"
                type="password"
                autoComplete="new-password"
                erreur={errors.confirmation?.message}
                {...register('confirmation')}
              />
              <BoutonEnvoi enCours={isSubmitting}>Enregistrer le mot de passe</BoutonEnvoi>
            </FieldGroup>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
