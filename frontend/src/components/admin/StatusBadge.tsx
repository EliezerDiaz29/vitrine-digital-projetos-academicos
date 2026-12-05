/** Indicador visual de situação. */
import { Archive, CircleCheck, PencilLine } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { Situacao } from '@/types'

// Cor, texto e ícone de cada situação.
const CONFIG = {
  publicado: { tom: 'verde', rotulo: 'Publicado', icone: CircleCheck },
  rascunho: { tom: 'cinza', rotulo: 'Rascunho', icone: PencilLine },
  arquivado: { tom: 'vermelho', rotulo: 'Arquivado', icone: Archive },
} as const

/** Selo da situação do trabalho (RF35). */
export function StatusBadge({ situacao }: { situacao: Situacao }) {
  const { tom, rotulo, icone: Icone } = CONFIG[situacao]
  return (
    <Badge tom={tom}>
      <Icone className="size-3.5" /> {rotulo}
    </Badge>
  )
}
