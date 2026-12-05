import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { config } from '@/config'

/** Marca da aplicação: ícone + nome. Reutilizada no cabeçalho, rodapé e login. */
export function Logo({ compacto = false, claro = false, para = '/' }: { compacto?: boolean; claro?: boolean; para?: string }) {
  return (
    <Link to={para} className="group inline-flex items-center gap-2.5" aria-label={`${config.appName} — página inicial`}>
      <motion.span
        whileHover={{ rotate: -8, scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 400, damping: 14 }}
        className="relative grid size-10 place-items-center rounded-xl bg-gradient-to-br from-senac-500 to-senac-800 shadow-lg shadow-senac-700/30"
      >
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
          <path d="M5 11l11-5 11 5-11 5z" fill="#fff" />
          <path d="M10 14v6c0 2 3 4 6 4s6-2 6-4v-6l-6 3z" fill="#fff" fillOpacity=".85" />
        </svg>
        <span className="absolute -right-1 -bottom-1 size-3.5 rounded-full border-2 border-superficie bg-laranja-500" />
      </motion.span>
      {!compacto && (
        <span className="leading-tight">
          <span className={`block font-display text-base font-extrabold ${claro ? 'text-white' : 'text-texto'}`}>{config.appName}</span>
          <span className={`block text-[11px] font-medium tracking-wide uppercase ${claro ? 'text-senac-200' : 'text-suave'}`}>
            {config.instituicao}
          </span>
        </span>
      )}
    </Link>
  )
}
