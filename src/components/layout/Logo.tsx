import { Link } from 'react-router'
import { NOM_APPLICATION } from '@/constants/navigation'

export function Logo() {
  return (
    <Link to="/contacts" className="flex min-h-11 items-center gap-2 rounded-md font-heading font-semibold">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="text-sm leading-tight">{NOM_APPLICATION}</span>
    </Link>
  )
}
