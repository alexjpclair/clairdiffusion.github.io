import { useCallback, useState } from 'react'

export type Theme = 'clair' | 'sombre'

const CLE = 'theme'

function lireTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'sombre' : 'clair'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(lireTheme)

  const basculer = useCallback(() => {
    const suivant: Theme = lireTheme() === 'sombre' ? 'clair' : 'sombre'
    document.documentElement.classList.toggle('dark', suivant === 'sombre')
    try {
      localStorage.setItem(CLE, suivant === 'sombre' ? 'dark' : 'light')
    } catch {
      // Stockage indisponible (navigation privée) : le thème reste valable pour la session.
    }
    setTheme(suivant)
  }, [])

  return { theme, basculer }
}
