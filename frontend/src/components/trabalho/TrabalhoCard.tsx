import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, Building2, Eye, Star, Users } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { AreaIcon } from '@/components/ui/AreaIcon'
import { FavoriteButton } from './FavoriteButton'
import type { Favorito } from '@/contexts/FavoritesContext'
import { formatarNumero, resumir } from '@/utils/formatters'

export type TrabalhoCardDados = Favorito & { destaque?: boolean; visualizacoes?: number }

/** Card de trabalho com leve efeito 3D (tilt) ao passar o mouse — RF19. */
export function TrabalhoCard({ trabalho }: { trabalho: TrabalhoCardDados }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 20 })

  const aoMover = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }
  const aoSair = () => {
    x.set(0)
    y.set(0)
  }

  const autores = trabalho.autores.map((a) => a.nome)

  return (
    <motion.article
      onMouseMove={aoMover}
      onMouseLeave={aoSair}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group card relative flex h-full flex-col overflow-hidden hover:shadow-elevada"
    >
      <Link to={`/trabalhos/${trabalho.slug}`} className="flex h-full flex-col" aria-label={`Ver detalhes de ${trabalho.titulo}`}>
        <div className="relative aspect-[3/2] overflow-hidden bg-superficie-2">
          {trabalho.capa ? (
            <img
              src={trabalho.capa.miniatura_url}
              alt={trabalho.capa.texto_alternativo}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="grid size-full place-items-center" style={{ background: `linear-gradient(135deg, ${trabalho.area.cor}, #002a52)` }}>
              <AreaIcon nome={trabalho.area.icone} className="size-14 text-white/80" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge cor={trabalho.area.cor} className="bg-white/95! shadow-sm backdrop-blur">
              <AreaIcon nome={trabalho.area.icone} className="size-3.5" />
              {trabalho.area.nome}
            </Badge>
          </div>
          {trabalho.destaque && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-laranja-500 px-2.5 py-1 text-xs font-bold text-white shadow">
              <Star className="size-3 fill-current" /> Destaque
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-suave">
            <span>{trabalho.edicao?.nome ?? trabalho.ano}</span>
            {typeof trabalho.visualizacoes === 'number' && (
              <span className="inline-flex items-center gap-1" title="Visualizações">
                <Eye className="size-3.5" /> {formatarNumero(trabalho.visualizacoes)}
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 text-lg leading-snug font-bold transition-colors group-hover:text-primaria">{trabalho.titulo}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-suave">{resumir(trabalho.resumo, 140)}</p>

          <div className="mt-auto space-y-1.5 pt-4 text-xs text-suave">
            <p className="flex items-start gap-1.5">
              <Users className="mt-0.5 size-3.5 shrink-0" />
              <span className="line-clamp-1">{autores.join(', ')}</span>
            </p>
            <p className="flex items-start gap-1.5">
              <Building2 className="mt-0.5 size-3.5 shrink-0" />
              <span className="line-clamp-1">{trabalho.instituicao?.nome}</span>
            </p>
          </div>

          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primaria">
            Ver detalhes
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>

      <div className="absolute top-3 right-3 z-10">
        <FavoriteButton trabalho={trabalho} />
      </div>
    </motion.article>
  )
}
