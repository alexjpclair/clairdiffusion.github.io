import type { ComponentProps } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface Props extends ComponentProps<typeof Input> {
  id: string
  libelle: string
  aide?: string
  erreur?: string
}

// Champ de saisie avec libellé, aide et message d'erreur en ligne reliés pour les lecteurs d'écran.
export function ChampTexte({ id, libelle, aide, erreur, ...props }: Props) {
  const idAide = aide ? `${id}-aide` : undefined
  const idErreur = erreur ? `${id}-erreur` : undefined
  return (
    <Field data-invalid={erreur ? true : undefined}>
      <FieldLabel htmlFor={id}>{libelle}</FieldLabel>
      <Input
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={[idAide, idErreur].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {aide && <FieldDescription id={idAide}>{aide}</FieldDescription>}
      {erreur && <FieldError id={idErreur}>{erreur}</FieldError>}
    </Field>
  )
}
