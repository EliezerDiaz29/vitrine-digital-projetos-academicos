/** Ícone de uma área do conhecimento. */
import { BookOpen, type LucideProps } from 'lucide-react'
import { ICONES_AREA } from './icones'

// Usa um livro quando o nome não é reconhecido.
export function AreaIcon({ nome, ...props }: { nome?: string | null } & LucideProps) {
  const Icone = (nome && ICONES_AREA[nome]) || BookOpen
  return <Icone aria-hidden {...props} />
}
