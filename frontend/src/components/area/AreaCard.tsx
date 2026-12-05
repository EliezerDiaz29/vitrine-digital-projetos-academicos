/** Cartão clicável de uma área do conhecimento. */
import { Link } from 'react-router-dom'
import { AreaIcon } from '@/components/ui/AreaIcon'
import type { Area } from '@/types'
import { pluralizar } from '@/utils/formatters'

/** Área do conhecimento como capa de livro na cor da área, com a quantidade de trabalhos (RF04, RF10). */
export function AreaCard({ area, para }: { area: Area; para: string }) {
  return (
    <Link
      to={para}
      className="group livro relative flex h-full min-h-52 flex-col overflow-hidden p-6 pl-9 text-white transition duration-200 hover:-translate-y-1 hover:shadow-elevada active:scale-[0.98]"
      style={{ background: `linear-gradient(145deg, ${area.cor}, color-mix(in srgb, ${area.cor} 68%, #001a35))` }}
    >
      {/* Lombada: faixa mais escura com duas linhas douradas */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-5 bg-black/20">
        <span className="absolute inset-x-1 top-5 h-0.5 bg-[#f0c45c]/80" />
        <span className="absolute inset-x-1 bottom-5 h-0.5 bg-[#f0c45c]/80" />
      </span>
      {/* Ícone, nome, descrição e total. */}
      <AreaIcon nome={area.icone} className="size-7 text-white/90" />
      <h3 className="mt-4 text-2xl leading-tight">{area.nome}</h3>
      {area.descricao && <p className="mt-2 line-clamp-2 text-sm text-white/85">{area.descricao}</p>}
      <p className="mt-auto pt-6 text-sm font-semibold text-white/95">
        <span className="condensado font-display text-3xl font-extrabold tabular-nums">{area.total ?? 0}</span>{' '}
        {pluralizar(area.total ?? 0, 'trabalho').replace(/^\d+\s/, '')}
      </p>
    </Link>
  )
}
