/** Cartão de trabalho usado nas listagens. */
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { AreaIcon } from '@/components/ui/AreaIcon'
import { FavoriteButton } from './FavoriteButton'
import type { Favorito } from '@/contexts/FavoritesContext'
import { formatarNumero, resumir } from '@/utils/formatters'

// Dados mínimos para montar o cartão.
export type TrabalhoCardDados = Favorito & { destaque?: boolean; visualizacoes?: number }

/**
 * Card de trabalho em formato de livro: lombada na cor da área à esquerda
 * e a borda das páginas à direita (RF19).
 */
export function TrabalhoCard({ trabalho }: { trabalho: TrabalhoCardDados }) {
  const autores = trabalho.autores.map((a) => a.nome)
  const cor = trabalho.area.cor

  return (
    <article className="group livro relative flex h-full flex-col overflow-hidden border border-borda/70 bg-superficie transition duration-200 hover:-translate-y-1 hover:shadow-elevada">
      {/* Lombada */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-2.5" style={{ backgroundColor: cor }} />

      <Link to={`/trabalhos/${trabalho.slug}`} className="flex h-full flex-col pl-2.5" aria-label={`Ver detalhes de ${trabalho.titulo}`}>
        {/* Capa ou, na falta dela, o ícone sobre a cor da área. */}
        <div className="relative aspect-[16/10] overflow-hidden bg-superficie-2">
          {trabalho.capa ? (
            <img
              src={trabalho.capa.miniatura_url}
              alt={trabalho.capa.texto_alternativo}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid size-full place-items-center" style={{ backgroundColor: cor }}>
              <AreaIcon nome={trabalho.area.icone} className="size-12 text-white/85" />
            </div>
          )}
          {trabalho.destaque && (
            // Fita de marcador indicando trabalho em destaque.
            <span
              className="absolute top-0 left-4 bg-laranja-500 px-2 pt-2 pb-3 text-[11px] font-bold text-senac-950 [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]"
              title="Trabalho em destaque"
            >
              Destaque
            </span>
          )}
        </div>

        {/* Informações do trabalho. */}
        <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
          <p className="flex items-center gap-1.5 text-sm font-medium text-suave">
            <AreaIcon nome={trabalho.area.icone} className="size-4" style={{ color: cor }} />
            {trabalho.area.nome}
          </p>
          <h3 className="mt-2 line-clamp-2 text-xl leading-snug transition-colors group-hover:text-primaria">{trabalho.titulo}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-suave">{resumir(trabalho.resumo, 140)}</p>

          <dl className="mt-auto grid gap-1 border-t border-dashed border-borda pt-3 text-xs text-suave">
            <div className="flex gap-1.5">
              <dt className="sr-only">Autores</dt>
              <dd className="line-clamp-1 font-medium text-texto">{autores.join(', ')}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="sr-only">Instituição e edição</dt>
              <dd className="line-clamp-1">
                {trabalho.instituicao?.sigla ?? trabalho.instituicao?.nome}, {trabalho.edicao?.ano ?? trabalho.ano}
              </dd>
              {typeof trabalho.visualizacoes === 'number' && (
                <dd className="inline-flex shrink-0 items-center gap-1 tabular-nums" title="Visualizações">
                  <Eye className="size-3.5" aria-hidden /> {formatarNumero(trabalho.visualizacoes)}
                </dd>
              )}
            </div>
          </dl>
        </div>
      </Link>

      {/* Fica fora do link para não aninhar elementos clicáveis. */}
      <div className="absolute top-3 right-3 z-10">
        <FavoriteButton trabalho={trabalho} />
      </div>
    </article>
  )
}
