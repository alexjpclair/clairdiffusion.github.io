import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { BoutonEnvoi } from '@/components/formulaire/BoutonEnvoi'
import { ChampTexte } from '@/components/formulaire/ChampTexte'
import { MessageErreur } from '@/components/layout/MessageErreur'
import { MessageSucces } from '@/components/layout/MessageSucces'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { messageErreur } from '@/lib/erreurs'
import { schemaEmail, type DonneesEmail } from '@/lib/schemas/auth'
import { supabase } from '@/lib/supabase'

export function MotDePasseOubliePage() {
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoye, setEnvoye] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DonneesEmail>({ resolver: zodResolver(schemaEmail) })

  async function envoyer({ email }: DonneesEmail) {
    setErreur(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/definir-mot-de-passe`,
    })
    if (error) {
      setErreur(messageErreur(error))
      return
    }
    setEnvoye(true)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl">Mot de passe oublié</h1>
        </CardTitle>
        <CardDescription>Vous recevrez un lien pour définir un nouveau mot de passe.</CardDescription>
      </CardHeader>
      <CardContent>
        {envoye ? (
          <MessageSucces>
            Si un compte existe pour cette adresse, un email vient de lui être envoyé. Pensez à vérifier vos
            courriers indésirables.
          </MessageSucces>
        ) : (
          <form onSubmit={handleSubmit(envoyer)} noValidate>
            <FieldGroup>
              {erreur && <MessageErreur>{erreur}</MessageErreur>}
              <ChampTexte
                id="email"
                libelle="Email"
                type="email"
                autoComplete="email"
                erreur={errors.email?.message}
                {...register('email')}
              />
              <BoutonEnvoi enCours={isSubmitting}>Envoyer le lien</BoutonEnvoi>
            </FieldGroup>
          </form>
        )}
        <Link
          to="/connexion"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center text-sm text-primary hover:underline"
        >
          Retour à la connexion
        </Link>
      </CardContent>
    </Card>
  )
}
