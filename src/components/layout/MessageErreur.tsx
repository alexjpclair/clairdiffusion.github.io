import { WarningCircle } from '@phosphor-icons/react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function MessageErreur({ children }: { children: string }) {
  return (
    <Alert variant="destructive" role="alert">
      <WarningCircle aria-hidden />
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}
