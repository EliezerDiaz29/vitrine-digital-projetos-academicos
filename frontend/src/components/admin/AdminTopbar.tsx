/** Cabeçalho fixo da área administrativa. */
import { Atalho } from './Atalho'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Keyboard, Menu, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, Badge, ThemeToggle } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'

/** Barra superior do painel: menu mobile, tema, link para o site e menu do usuário. */
export function AdminTopbar({ aoAbrirMenu, aoAbrirAtalhos, menuAberto }: { aoAbrirMenu: () => void; aoAbrirAtalhos: () => void; menuAberto: boolean }) {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()
  // Controle do menu suspenso do usuário.
  const [aberto, setAberto] = useState(false)
  const menu = useRef<HTMLDivElement>(null)

  // Fecha o menu ao clicar fora ou apertar ESC.
  useEffect(() => {
    if (!aberto) return
    const fechar = (e: MouseEvent) => !menu.current?.contains(e.target as Node) && setAberto(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('mousedown', fechar)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', fechar)
      document.removeEventListener('keydown', esc)
    }
  }, [aberto])

  // Encerra a sessão e volta ao login.
  const sair = () => {
    logout()
    toast.success('Sessão encerrada.')
    navigate('/admin/login')
  }

  return (
    <header className="vidro sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-borda px-4 sm:px-6">
      <button
        type="button"
        onClick={aoAbrirMenu}
        aria-keyshortcuts="Control+B"
        aria-expanded={menuAberto}
        title="Abrir menu (Ctrl+B)"
        className="grid size-10 place-items-center rounded-md border border-borda bg-superficie lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="size-5" />
      </button>
      <div className="hidden lg:block" />

      <div className="flex items-center gap-2">
        <Link
          to="/"
          target="_blank"
          className="hidden h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-suave transition hover:bg-superficie-2 hover:text-texto sm:inline-flex"
        >
          Ver site
        </Link>
        <button
          type="button"
          onClick={aoAbrirAtalhos}
          className="hidden h-10 items-center gap-2 rounded-full px-3 text-suave transition hover:bg-superficie-2 hover:text-texto sm:flex"
          aria-label="Atalhos de teclado"
          aria-keyshortcuts="Control+/"
          title="Atalhos de teclado (Ctrl+/)"
        >
          <Keyboard className="size-5" />
          <Atalho tecla="/" />
        </button>
        <span className="flex items-center gap-1.5">
          <ThemeToggle className="!rounded-full" />
          <Atalho tecla="L" className="hidden text-suave md:inline-flex" />
        </span>
        <div ref={menu} className="relative">
          <button
            type="button"
            onClick={() => setAberto((v) => !v)}
            aria-expanded={aberto}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-md border border-borda bg-superficie py-1 pr-3 pl-1 transition hover:border-senac-400"
          >
            {usuario && <Avatar nome={usuario.nome} tamanho="sm" />}
            <span className="hidden text-sm font-semibold sm:block">{usuario?.nome.split(' ')[0]}</span>
            <ChevronDown className="size-4 text-suave" />
          </button>
          <AnimatePresence>
            {aberto && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className="card absolute right-0 mt-2 w-64 origin-top-right p-2"
              >
                <div className="border-b border-borda px-3 pt-2 pb-3">
                  <p className="truncate font-semibold">{usuario?.nome}</p>
                  <p className="truncate text-xs text-suave">{usuario?.email}</p>
                  <Badge tom={usuario?.papel === 'admin' ? 'azul' : 'laranja'} className="mt-2">
                    {usuario?.papel === 'admin' ? 'Administrador' : 'Editor'}
                  </Badge>
                </div>
                <Link role="menuitem" to="/admin/perfil" onClick={() => setAberto(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition hover:bg-superficie-2">
                  <UserRound className="size-4" /> <span className="flex-1">Meu perfil</span>
                  <Atalho tecla="6" />
                </Link>
                <button role="menuitem" type="button" onClick={sair} aria-keyshortcuts="Control+Q" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10">
                  <span className="flex-1 text-left">Sair</span>
                  <Atalho tecla="Q" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
