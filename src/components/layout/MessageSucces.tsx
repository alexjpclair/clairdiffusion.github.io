import { CheckCircle } from '@phosphor-icons/react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function MessageSucces({ children }: { children: string }) {
  return (
    <Alert role="status">
      <CheckCircle aria-hidden className="text-success" />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}
