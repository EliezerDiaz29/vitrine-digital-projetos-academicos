import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { AreaIcon } from '@/components/ui/AreaIcon'
import type { Area } from '@/types'
import { pluralizar } from '@/utils/formatters'

/** Card de área do conhecimento com a quantidade de trabalhos (RF04, RF10). */
export function AreaCard({ area, para }: { area: Area; para: string }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="h-full">
      <Link
        to={para}
        className="group card relative flex h-full flex-col overflow-hidden p-6 transition-shadow hover:shadow-elevada"
        style={{ ['--cor-area' as string]: area.cor }}
      >
        <span
          aria-hidden
          className="absolute -top-10 -right-10 size-32 rounded-full opacity-10 transition-all duration-500 group-hover:scale-150 group-hover:opacity-20"
          style={{ backgroundColor: area.cor }}
        />
        <span
          className="mb-5 grid size-14 place-items-center rounded-2xl text-white shadow-lg transition-transform duration-500 group-hover:rotate-6"
          style={{ backgroundColor: area.cor, boxShadow: `0 12px 24px -10px ${area.cor}` }}
        >
          <AreaIcon nome={area.icone} className="size-7" />
        </span>
        <h3 className="text-lg font-bold">{area.nome}</h3>
        {area.descricao && <p className="mt-1.5 line-clamp-2 text-sm text-suave">{area.descricao}</p>}
        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="text-sm font-semibold" style={{ color: area.cor }}>
            {pluralizar(area.total ?? 0, 'trabalho')}
          </span>
          <ArrowRight className="size-5 text-suave transition-transform group-hover:translate-x-1 group-hover:text-texto" />
        </div>
      </Link>
    </motion.div>
  )
}
