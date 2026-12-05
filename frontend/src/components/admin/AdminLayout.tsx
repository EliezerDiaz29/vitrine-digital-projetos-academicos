import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AdminSidebar } from './AdminSidebar'
import { AdminTopbar } from './AdminTopbar'
import { AnimatedOutlet } from '@/components/layout/PageTransition'
import { ScrollRestorer } from '@/components/layout/ScrollToTop'
import { useLocalStorage } from '@/hooks/useLocalStorage'

/** Estrutura do painel administrativo: sidebar (recolhível no desktop, gaveta no celular) + topbar. */
export function AdminLayout() {
  const [recolhida, setRecolhida] = useLocalStorage('vitrine:sidebar-recolhida', false)
  const [gaveta, setGaveta] = useState(false)
  const { pathname } = useLocation()

  const [rota, setRota] = useState(pathname)
  if (rota !== pathname) {
    setRota(pathname)
    setGaveta(false)
  }

  return (
    <div className="min-h-screen bg-fundo">
      <ScrollRestorer />
      <motion.aside
        animate={{ width: recolhida ? 80 : 272 }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        className="fixed inset-y-0 left-0 z-40 hidden border-r border-borda bg-superficie lg:block"
      >
        <AdminSidebar recolhida={recolhida} aoAlternar={() => setRecolhida(!recolhida)} />
      </motion.aside>

      <AnimatePresence>
        {gaveta && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-senac-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGaveta(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-borda bg-superficie lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            >
              <AdminSidebar recolhida={false} aoNavegar={() => setGaveta(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-out ${recolhida ? 'lg:pl-20' : 'lg:pl-68'}`}>
        <AdminTopbar aoAbrirMenu={() => setGaveta(true)} />
        <main id="conteudo" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatedOutlet />
        </main>
      </div>
    </div>
  )
}
