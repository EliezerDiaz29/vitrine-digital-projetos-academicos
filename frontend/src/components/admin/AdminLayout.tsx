/** Moldura das páginas do painel. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AdminSidebar } from './AdminSidebar'
import { AtalhosTeclado } from './AtalhosTeclado'
import { AdminTopbar } from './AdminTopbar'
import { AnimatedOutlet } from '@/components/layout/PageTransition'
import { ScrollRestorer } from '@/components/layout/ScrollToTop'
import { useLocalStorage } from '@/hooks/useLocalStorage'

/** Estrutura do painel administrativo: sidebar (recolhível no desktop, gaveta no celular) + topbar. */
export function AdminLayout() {
  // Preferência de menu recolhido (persistida) e gaveta do celular.
  const [recolhida, setRecolhida] = useLocalStorage('vitrine:sidebar-recolhida', false)
  const [gaveta, setGaveta] = useState(false)
  const [ajuda, setAjuda] = useState(false)
  const { pathname } = useLocation()

  const [rota, setRota] = useState(pathname)
  // Fecha a gaveta ao navegar.
  if (rota !== pathname) {
    setRota(pathname)
    setGaveta(false)
  }

  const painelGaveta = useRef<HTMLElement>(null)

  /** No computador recolhe ou expande o menu lateral; em telas menores abre ou fecha a gaveta. */
  const alternarMenu = useCallback(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) setRecolhida((v) => !v)
    else setGaveta((v) => !v)
  }, [setRecolhida])

  // Com a gaveta aberta, o foco vai para o primeiro link (as setas já funcionam) e Esc fecha.
  useEffect(() => {
    if (!gaveta) return
    painelGaveta.current?.querySelector<HTMLElement>('nav a')?.focus()
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && setGaveta(false)
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [gaveta])

  return (
    <div className="min-h-screen bg-fundo">
      <ScrollRestorer />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-laranja-500 focus:px-4 focus:py-2 focus:text-senac-950">
        Pular para o conteúdo
      </a>
      <AtalhosTeclado ajudaAberta={ajuda} aoMudarAjuda={setAjuda} aoAlternarMenu={alternarMenu} />
      {/* Menu lateral fixo no computador, com largura animada. */}
      <motion.aside
        animate={{ width: recolhida ? 80 : 272 }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        className="fixed inset-y-0 left-0 z-40 hidden border-r border-borda bg-superficie lg:block"
      >
        <AdminSidebar recolhida={recolhida} aoAlternar={() => setRecolhida(!recolhida)} />
      </motion.aside>

      {/* Gaveta com fundo escurecido no celular. */}
      {/* Fundo e gaveta são filhos diretos, cada um com sua chave, para a animação de saída terminar. */}
      <AnimatePresence>
        {gaveta && (
          <motion.div
            key="fundo"
            className="fixed inset-0 z-40 bg-senac-950/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGaveta(false)}
          />
        )}
        {gaveta && (
          <motion.aside
            key="gaveta"
            ref={painelGaveta}
            aria-label="Gaveta do menu"
            className="fixed inset-y-0 left-0 z-50 w-72 border-r border-borda bg-superficie lg:hidden"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <AdminSidebar recolhida={false} aoNavegar={() => setGaveta(false)} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Área principal, deslocada conforme a largura do menu. */}
      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-out ${recolhida ? 'lg:pl-20' : 'lg:pl-68'}`}>
        <AdminTopbar menuAberto={gaveta} aoAbrirMenu={() => setGaveta(true)} aoAbrirAtalhos={() => setAjuda(true)} />
        <main id="conteudo" tabIndex={-1} className="flex-1 focus-visible:outline-none px-4 py-6 sm:px-6 lg:px-8">
          <AnimatedOutlet />
        </main>
      </div>
    </div>
  )
}
