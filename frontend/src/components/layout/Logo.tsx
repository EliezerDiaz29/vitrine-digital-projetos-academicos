import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { config } from '@/config'
import { LogoMarca } from './LogoMarca'

/** Logo completa (marca + nome). Reutilizada no cabeçalho, rodapé, login e painel. */
export function Logo({ compacto = false, claro = false, para = '/' }: { compacto?: boolean; claro?: boolean; para?: string }) {
  return (
    <Link to={para} aria-label={`${config.appName} — página inicial`} className="inline-flex">
      <motion.span initial="parado" animate="parado" whileHover="foco" className="inline-flex items-center gap-2.5">
        <LogoMarca tamanho={40} animada className="shrink-0" />
        {!compacto && (
          <span className="leading-none">
            <span className={`condensado block font-display text-[1.45rem] font-extrabold ${claro ? 'text-white' : 'text-texto'}`}>
              {config.appName}
            </span>
            <span className={`mt-0.5 block text-xs font-medium ${claro ? 'text-senac-200' : 'text-suave'}`}>
              Projetos Acadêmicos
            </span>
          </span>
        )}
      </motion.span>
    </Link>
  )
}
