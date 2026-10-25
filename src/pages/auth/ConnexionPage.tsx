import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { BoutonEnvoi } from '@/components/formulaire/BoutonEnvoi'
import { ChampTexte } from '@/components/formulaire/ChampTexte'
import { MessageErreur } from '@/components/layout/MessageErreur'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { messageErreur } from '@/lib/erreurs'
import { schemaConnexion, type DonneesConnexion } from '@/lib/schemas/auth'
import { supabase } from '@/lib/supabase'

interface EtatNavigation {
  retour?: string
  erreurLien?: string
}

export function ConnexionPage() {
  const emplacement = useLocation()
  const naviguer = useNavigate()
  const etat = (emplacement.state ?? {}) as EtatNavigation
  const [erreur, setErreur] = useState<string | null>(etat.erreurLien ? messageErreur(etat.erreurLien) : null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DonneesConnexion>({ resolver: zodResolver(schemaConnexion) })

  async function envoyer(donnees: DonneesConnexion) {
    setErreur(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: donnees.email,
      password: donnees.motDePasse,
    })
    if (error) {
      setErreur(messageErreur(error))
      return
    }
    naviguer(etat.retour ?? '/contacts', { replace: true })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl">Connexion</h1>
        </CardTitle>
        <CardDescription>L’accès se fait sur invitation.</CardDescription>
      </CardHeader>
      <CardContent>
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
            <ChampTexte
              id="mot-de-passe"
              libelle="Mot de passe"
              type="password"
              autoComplete="current-password"
              erreur={errors.motDePasse?.message}
              {...register('motDePasse')}
            />
            <BoutonEnvoi enCours={isSubmitting}>Se connecter</BoutonEnvoi>
            <Link
              to="/mot-de-passe-oublie"
              className="inline-flex min-h-11 items-center justify-center text-sm text-primary hover:underline"
            >
              Mot de passe oublié
            </Link>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
