import { Moon, Sun } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/useTheme'

export function ThemeToggle() {
  const { theme, basculer } = useTheme()
  const libelle = theme === 'sombre' ? 'Passer au thème clair' : 'Passer au thème sombre'

  return (
    <Button variant="ghost" size="icon" onClick={basculer} aria-label={libelle} title={libelle}>
      {theme === 'sombre' ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </Button>
  )
}
