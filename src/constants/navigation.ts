import { AddressBook, Buildings, Ticket, UploadSimple, UserCircle, type Icon } from '@phosphor-icons/react'

export interface EntreeNavigation {
  chemin: string
  libelle: string
  icone: Icon
}

// Entrées principales, communes à la navigation latérale et à la barre basse.
export const NAVIGATION: EntreeNavigation[] = [
  { chemin: '/contacts', libelle: 'Contacts', icone: AddressBook },
  { chemin: '/societes', libelle: 'Sociétés', icone: Buildings },
  { chemin: '/tickets', libelle: 'Tickets', icone: Ticket },
  { chemin: '/import', libelle: 'Import', icone: UploadSimple },
  { chemin: '/compte', libelle: 'Compte', icone: UserCircle },
]

export const PAGES_LEGALES = [
  { chemin: '/legal/mentions-legales', libelle: 'Mentions légales' },
  { chemin: '/legal/confidentialite', libelle: 'Confidentialité' },
  { chemin: '/legal/cgu', libelle: 'CGU' },
] as const

export const NOM_APPLICATION = 'CRM CLAIR DIFFUSION'
