import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Vérifie que chaque couple texte/fond des tokens respecte WCAG AA (4,5:1 pour le texte courant).
const css = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf8')

function lireBloc(selecteur: string): Record<string, string> {
  const debut = css.indexOf(`${selecteur} {`)
  const bloc = css.slice(debut, css.indexOf('}', debut))
  const tokens: Record<string, string> = {}
  for (const [, nom, valeur] of bloc.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)) {
    if (nom && valeur) tokens[nom] = valeur
  }
  return tokens
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a: string, b: string): number {
  const [clair, fonce] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (clair + 0.05) / (fonce + 0.05)
}

const couples: [string, string][] = [
  ['foreground', 'background'],
  ['card-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['primary-foreground', 'primary'],
  ['secondary-foreground', 'secondary'],
  ['muted-foreground', 'muted'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['accent-foreground', 'accent'],
  ['destructive-foreground', 'destructive'],
  ['success-foreground', 'success'],
  ['warning-foreground', 'warning'],
  ['primary', 'background'],
  ['primary', 'card'],
  ['destructive', 'card'],
  ...['bleu', 'teal', 'violet', 'ambre', 'rose', 'vert', 'ardoise', 'indigo', 'cyan', 'orange'].map(
    (t): [string, string] => [`tone-${t}-fg`, `tone-${t}-bg`],
  ),
]

describe.each([
  ['thème clair', ':root'],
  ['thème sombre', '.dark'],
])('contrastes WCAG AA, %s', (_libelle, selecteur) => {
  const tokens = lireBloc(selecteur)
  it.each(couples)('%s sur %s', (texte, fond) => {
    const a = tokens[texte]
    const b = tokens[fond]
    expect(a, `token --${texte} absent`).toBeDefined()
    expect(b, `token --${fond} absent`).toBeDefined()
    expect(contraste(a!, b!)).toBeGreaterThanOrEqual(4.5)
  })
})
