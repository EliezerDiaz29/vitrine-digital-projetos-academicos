/**
 * Navegação pública no estilo Apple: barra flutuante de vidro fosco no topo e,
 * em telas pequenas, uma barra de abas fixa na parte de baixo, ao alcance do polegar.
 */
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Heart, House, LockKeyhole, Menu, Search, X } from 'lucide-react'
import { Logo } from './Logo'
import { AnimatedNavLink } from './AnimatedNavLink'
import { BuscaRapida } from './BuscaRapida'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useFavoritos } from '@/contexts/FavoritesContext'
import { LINKS_PUBLICOS } from './navegacao'

/** Abas fixas da barra inferior (celular e tablet). */
const ABAS = [
  { para: '/', rotulo: 'Início', icone: House, fim: true },
  { para: '/vitrine', rotulo: 'Vitrine', icone: BookOpen, fim: false },
  { para: '/favoritos', rotulo: 'Favoritos', icone: Heart, fim: false },
]

/** Itens que não cabem nas abas e ficam na folha "Menu". */
const LINKS_DO_MENU = [
  { para: '/edicoes', rotulo: 'Edições' },
  { para: '/sobre', rotulo: 'Sobre' },
  { para: '/contato', rotulo: 'Contato' },
  { para: '/admin', rotulo: 'Área restrita' },
]

/** Classe comum dos botões redondos do topo. */
const BOTAO_REDONDO = 'size-10 place-items-center rounded-full text-texto transition hover:bg-superficie-2'

/** Menu de navegação principal (RF07). */
export function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false)
  const [buscaAberta, setBuscaAberta] = useState(false)
  const { pathname } = useLocation()
  const { total } = useFavoritos()

  // Atalho de teclado Ctrl+K (ou Cmd+K) abre a busca rápida.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setBuscaAberta(true)
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])

  // Fecha o menu e a busca quando a rota muda.
  const [rotaAnterior, setRotaAnterior] = useState(pathname)
  if (rotaAnterior !== pathname) {
    setRotaAnterior(pathname)
    setMenuAberto(false)
    setBuscaAberta(false)
  }

  return (
    <>
      {/* Barra superior flutuante */}
      <header className="sticky top-0 z-40 px-3 pt-3">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-laranja-500 focus:px-4 focus:py-2 focus:text-senac-950">
          Pular para o conteúdo
        </a>
        <nav className="vidro-flutuante mx-auto flex h-15 max-w-7xl items-center justify-between gap-3 rounded-full pr-2 pl-4" aria-label="Menu principal">
          <Logo />

          {/* Links centrais, visíveis somente em telas largas */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {LINKS_PUBLICOS.map((link) => (
              <AnimatedNavLink key={link.para} para={link.para} fim={link.fim} grupo="principal">
                {link.rotulo}
              </AnimatedNavLink>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {/* Campo de busca resumido: ao clicar, abre o painel de busca rápida */}
            <button
              type="button"
              onClick={() => setBuscaAberta(true)}
              className="hidden h-10 items-center gap-2 rounded-full bg-superficie-2/80 pr-2 pl-3.5 text-sm text-suave transition hover:text-texto lg:flex"
              aria-label="Abrir busca rápida"
            >
              <Search className="size-4" aria-hidden />
              <span className="hidden xl:inline">Buscar</span>
              <kbd className="hidden rounded-full bg-superficie px-2 py-0.5 font-sans text-xs xl:inline">Ctrl+K</kbd>
            </button>
            <Link to="/favoritos" className={`relative hidden lg:grid ${BOTAO_REDONDO}`} aria-label={`Favoritos (${total})`}>
              <Heart className="size-5" />
              <Contador total={total} />
            </Link>
            <ThemeToggle className="!rounded-full !border-transparent !bg-transparent" />
            <Link to="/admin" className={`hidden lg:grid ${BOTAO_REDONDO}`} aria-label="Área restrita" title="Área restrita">
              <LockKeyhole className="size-5" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Fundo escurecido atrás da folha de menu */}
      <AnimatePresence>
        {menuAberto && (
          <motion.div
            className="fixed inset-0 z-40 bg-senac-950/40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuAberto(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      {/* Barra inferior (celular e tablet): abas em uma pílula e a busca em um círculo separado */}
      <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <AnimatePresence>
          {menuAberto && (
            <motion.ul
              id="menu-mobile"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="vidro-flutuante mx-auto mb-2 max-w-md divide-y divide-borda/60 overflow-hidden rounded-xl !bg-superficie/95"
            >
              {LINKS_DO_MENU.map((link) => (
                <li key={link.para}>
                  <NavLink
                    to={link.para}
                    onClick={() => setMenuAberto(false)}
                    className={({ isActive }) => `block px-5 py-4 text-base font-medium ${isActive ? 'text-primaria' : 'text-texto'}`}
                  >
                    {link.rotulo}
                  </NavLink>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <div className="mx-auto flex max-w-md items-center gap-2">
          <nav className="vidro-flutuante flex h-16 flex-1 items-stretch gap-1 rounded-full p-1.5" aria-label="Barra de navegação">
            {ABAS.map(({ para, rotulo, icone: Icone, fim }) => (
              <NavLink
                key={para}
                to={para}
                end={fim}
                onClick={() => setMenuAberto(false)}
                className={({ isActive }) =>
                  `relative flex flex-1 flex-col items-center justify-center rounded-full text-[11px] font-semibold transition-colors ${isActive ? 'text-primaria' : 'text-suave'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span layoutId="aba-ativa" className="absolute inset-0 rounded-full bg-superficie-2" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                    )}
                    <span className="relative">
                      <Icone className="size-5" aria-hidden />
                      {para === '/favoritos' && <Contador total={total} />}
                    </span>
                    <span className="relative">{rotulo}</span>
                  </>
                )}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => setMenuAberto((v) => !v)}
              className={`flex flex-1 flex-col items-center justify-center rounded-full text-[11px] font-semibold ${menuAberto ? 'bg-superficie-2 text-primaria' : 'text-suave'}`}
              aria-expanded={menuAberto}
              aria-controls="menu-mobile"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            >
              {menuAberto ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
              Menu
            </button>
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenuAberto(false)
              setBuscaAberta(true)
            }}
            className="vidro-flutuante grid size-16 shrink-0 place-items-center rounded-full text-texto active:scale-95"
            aria-label="Buscar trabalhos"
          >
            <Search className="size-6" aria-hidden />
          </button>
        </div>
      </div>

      <BuscaRapida aberta={buscaAberta} aoFechar={() => setBuscaAberta(false)} />
    </>
  )
}

/** Bolinha com a quantidade de favoritos, escondida quando não há nenhum. */
function Contador({ total }: { total: number }) {
  return (
    <AnimatePresence>
      {total > 0 && (
        <motion.span
          key={total}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-laranja-500 px-1 text-[10px] font-bold text-senac-950"
          aria-hidden
        >
          {total}
        </motion.span>
      )}
    </AnimatePresence>
  )
}
