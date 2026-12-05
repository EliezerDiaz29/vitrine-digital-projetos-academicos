/** Link de navegação com destaque animado que acompanha a página atual. */
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface AnimatedNavLinkProps {
  para: string
  children: ReactNode
  /** Identificador do grupo: o indicador desliza entre links do mesmo grupo. */
  grupo: string
  fim?: boolean
  aoClicar?: () => void
}

/** Link com "pílula" ativa que desliza entre os itens (layoutId). */
export function AnimatedNavLink({ para, children, grupo, fim, aoClicar }: AnimatedNavLinkProps) {
  return (
    <NavLink
      to={para}
      end={fim}
      onClick={aoClicar}
      className={({ isActive }) =>
        `relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'text-texto' : 'text-suave hover:text-texto'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId={`indicador-${grupo}`}
              className="absolute inset-0 rounded-full bg-superficie-2"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          <span className="relative">{children}</span>
        </>
      )}
    </NavLink>
  )
}
