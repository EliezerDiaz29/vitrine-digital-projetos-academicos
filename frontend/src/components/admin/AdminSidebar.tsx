/** Navegação lateral da área administrativa. */
import { Atalho } from './Atalho'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { useAuth } from '@/contexts/AuthContext'
import { MENU_ADMIN } from './navegacaoAdmin'

// Estado recolhido e ações de recolher ou navegar.
interface AdminSidebarProps {
  recolhida: boolean
  aoAlternar?: () => void
  aoNavegar?: () => void
}

/** Setas para cima e para baixo, Home e End percorrem os links do menu. */
function navegarComSetas(e: React.KeyboardEvent<HTMLElement>) {
  const links = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>('a'))
  const atual = links.indexOf(document.activeElement as HTMLAnchorElement)
  const destinos: Record<string, number> = { ArrowDown: atual + 1, ArrowUp: atual - 1, Home: 0, End: links.length - 1 }
  if (!(e.key in destinos) || !links.length) return
  e.preventDefault()
  links[(destinos[e.key] + links.length) % links.length].focus()
}

/** Menu lateral do painel, filtrado pelo perfil do usuário. */
export function AdminSidebar({ recolhida, aoAlternar, aoNavegar }: AdminSidebarProps) {
  const { temPapel } = useAuth()
  // No formulário de cadastro, o destaque fica só em "Novo trabalho", não em "Trabalhos".
  const cadastrando = useLocation().pathname === '/admin/trabalhos/novo'

  return (
    <div className="flex h-full flex-col">
      {/* Marca no topo. */}
      <div className={`flex h-18 items-center border-b border-borda ${recolhida ? 'justify-center px-2' : 'justify-between px-5'}`}>
        <Logo compacto={recolhida} para="/admin" />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Menu administrativo" onKeyDown={navegarComSetas}>
        {MENU_ADMIN.map((grupo) => {
          // Esconde itens e grupos sem permissão.
          const itens = grupo.itens.filter((i) => !i.papeis || temPapel(...i.papeis))
          if (!itens.length) return null
          return (
            <div key={grupo.titulo}>
              {!recolhida && <p className="mb-2 px-3 text-xs font-semibold text-suave">{grupo.titulo}</p>}
              <ul className="space-y-1">
                {itens.map(({ para, rotulo, icone: Icone, fim, atalho }) => (
                  <li key={para}>
                    <NavLink
                      to={para}
                      aria-keyshortcuts={`Control+${atalho.toUpperCase()}`}
                      end={fim || (cadastrando && para === '/admin/trabalhos')}
                      onClick={aoNavegar}
                      title={recolhida ? `${rotulo} (Ctrl+${atalho.toUpperCase()})` : undefined}
                      className={({ isActive }) =>
                        `relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${recolhida ? 'justify-center' : ''} ${
                          isActive ? 'text-white' : 'text-suave hover:bg-superficie-2 hover:text-texto'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="menu-admin-ativo"
                              className="absolute inset-0 rounded-md border-l-4 border-laranja-500 bg-senac-700 dark:bg-senac-600"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            />
                          )}
                          <Icone className="relative size-5 shrink-0" />
                          {!recolhida && <span className="relative flex-1">{rotulo}</span>}
                          {!recolhida && <Atalho tecla={atalho} className="relative" />}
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

      {/* Botão de recolher, existente apenas no computador. */}
      {aoAlternar && (
        <button
          type="button"
          onClick={aoAlternar}
          aria-keyshortcuts="Control+B"
          title={`${recolhida ? 'Expandir' : 'Recolher'} menu (Ctrl+B)`}
          className="m-3 flex items-center justify-center gap-2 rounded-md border border-borda py-2 text-sm text-suave transition hover:text-texto"
          aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'}
        >
          {recolhida ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!recolhida && 'Recolher'}
          {!recolhida && <Atalho tecla="B" />}
        </button>
      )}
    </div>
  )
}
