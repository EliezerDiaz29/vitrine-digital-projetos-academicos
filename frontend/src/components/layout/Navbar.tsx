import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, LockKeyhole, Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { AnimatedNavLink } from './AnimatedNavLink'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useFavoritos } from '@/contexts/FavoritesContext'
import { LINKS_PUBLICOS } from './navegacao'

/** Menu de navegação principal (RF07): fica translúcido ao rolar e vira gaveta no celular. */
export function Navbar() {
  const [rolou, setRolou] = useState(false)
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()
  const { total } = useFavoritos()

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 12)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  // Fecha o menu mobile quando a rota muda.
  const [rotaAnterior, setRotaAnterior] = useState(pathname)
  if (rotaAnterior !== pathname) {
    setRotaAnterior(pathname)
    setMenuAberto(false)
  }

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors duration-200 ${rolou ? 'border-borda bg-superficie/95 backdrop-blur' : 'border-transparent bg-fundo'}`}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-laranja-500 focus:px-4 focus:py-2 focus:text-white">
        Pular para o conteúdo
      </a>
      <nav className="container-app flex h-18 items-center justify-between gap-4" aria-label="Menu principal">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS_PUBLICOS.map((link) => (
            <AnimatedNavLink key={link.para} para={link.para} fim={link.fim} grupo="principal">
              {link.rotulo}
            </AnimatedNavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/favoritos"
            className="relative grid size-10 place-items-center rounded-md border border-borda bg-superficie text-texto transition hover:border-laranja-500 hover:text-laranja-600"
            aria-label={`Favoritos (${total})`}
          >
            <Heart className="size-5" />
            <AnimatePresence>
              {total > 0 && (
                <motion.span
                  key={total}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-sm bg-laranja-500 px-1 text-[11px] font-bold text-senac-950"
                >
                  {total}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <ThemeToggle />
          <Link
            to="/admin"
            className="hidden h-10 items-center gap-2 rounded-md bg-senac-700 px-4 text-sm font-semibold text-white transition hover:bg-senac-800 sm:inline-flex dark:bg-senac-400 dark:text-senac-950 dark:hover:bg-senac-300"
          >
            <LockKeyhole className="size-4" />
            Área restrita
          </Link>
          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            className="grid size-10 place-items-center rounded-md border border-borda bg-superficie lg:hidden"
            aria-expanded={menuAberto}
            aria-controls="menu-mobile"
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          >
            {menuAberto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuAberto && (
          <motion.div
            id="menu-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-borda bg-superficie lg:hidden"
          >
            <motion.ul
              className="container-app flex flex-col gap-1 py-4"
              initial="oculto"
              animate="visivel"
              variants={{ visivel: { transition: { staggerChildren: 0.05 } } }}
            >
              {[...LINKS_PUBLICOS, { para: '/favoritos', rotulo: 'Favoritos' }, { para: '/admin', rotulo: 'Área restrita' }].map((link) => (
                <motion.li key={link.para} variants={{ oculto: { opacity: 0, x: -16 }, visivel: { opacity: 1, x: 0 } }}>
                  <AnimatedNavLink para={link.para} fim={'fim' in link ? link.fim : false} grupo="mobile">
                    {link.rotulo}
                  </AnimatedNavLink>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
