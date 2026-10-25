import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-sm text-muted-foreground">L'adresse demandée n'existe pas.</p>
      <Button asChild>
        <Link to="/contacts">Retour aux contacts</Link>
      </Button>
    </div>
  )
}
