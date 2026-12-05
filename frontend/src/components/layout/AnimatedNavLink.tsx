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

/** Link de navegação com "pílula" ativa que desliza entre os itens (layoutId). */
export function AnimatedNavLink({ para, children, grupo, fim, aoClicar }: AnimatedNavLinkProps) {
  return (
    <NavLink
      to={para}
      end={fim}
      onClick={aoClicar}
      className={({ isActive }) =>
        `relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'text-primaria' : 'text-suave hover:text-texto'}`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId={`indicador-${grupo}`}
              className="absolute inset-0 -z-10 rounded-full bg-senac-50 dark:bg-senac-500/15"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          {children}
        </>
      )}
    </NavLink>
  )
}
