import { BookOpen, type LucideProps } from 'lucide-react'
import { ICONES_AREA } from './icones'

export function AreaIcon({ nome, ...props }: { nome?: string | null } & LucideProps) {
  const Icone = (nome && ICONES_AREA[nome]) || BookOpen
  return <Icone aria-hidden {...props} />
}
