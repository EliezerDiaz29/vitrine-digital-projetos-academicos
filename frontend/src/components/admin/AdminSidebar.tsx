import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronsLeft } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { useAuth } from '@/contexts/AuthContext'
import { MENU_ADMIN } from './navegacaoAdmin'

interface AdminSidebarProps {
  recolhida: boolean
  aoAlternar?: () => void
  aoNavegar?: () => void
}

/** Menu lateral do painel, filtrado pelo perfil do usuário. */
export function AdminSidebar({ recolhida, aoAlternar, aoNavegar }: AdminSidebarProps) {
  const { temPapel } = useAuth()

  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-18 items-center border-b border-borda ${recolhida ? 'justify-center px-2' : 'justify-between px-5'}`}>
        <Logo compacto={recolhida} para="/admin" />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Menu administrativo">
        {MENU_ADMIN.map((grupo) => {
          const itens = grupo.itens.filter((i) => !i.papeis || temPapel(...i.papeis))
          if (!itens.length) return null
          return (
            <div key={grupo.titulo}>
              {!recolhida && <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-suave uppercase">{grupo.titulo}</p>}
              <ul className="space-y-1">
                {itens.map(({ para, rotulo, icone: Icone, fim }) => (
                  <li key={para}>
                    <NavLink
                      to={para}
                      end={fim}
                      onClick={aoNavegar}
                      title={recolhida ? rotulo : undefined}
                      className={({ isActive }) =>
                        `relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${recolhida ? 'justify-center' : ''} ${
                          isActive ? 'text-white' : 'text-suave hover:bg-superficie-2 hover:text-texto'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="menu-admin-ativo"
                              className="absolute inset-0 rounded-xl bg-gradient-to-r from-senac-700 to-senac-600 shadow-lg shadow-senac-700/30 dark:from-senac-600 dark:to-senac-500"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            />
                          )}
                          <Icone className="relative size-5 shrink-0" />
                          {!recolhida && <span className="relative">{rotulo}</span>}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>

      {aoAlternar && (
        <button
          type="button"
          onClick={aoAlternar}
          className="m-3 flex items-center justify-center gap-2 rounded-xl border border-borda py-2 text-sm text-suave transition hover:text-texto"
          aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'}
        >
          <motion.span animate={{ rotate: recolhida ? 180 : 0 }}>
            <ChevronsLeft className="size-4" />
          </motion.span>
          {!recolhida && 'Recolher'}
        </button>
      )}
    </div>
  )
}
