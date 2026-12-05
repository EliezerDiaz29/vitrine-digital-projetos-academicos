/** Controle da posição de rolagem. */
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'

/** Volta ao topo ao trocar de página (exceto quando há âncora na URL). */
export function ScrollRestorer() {
  const { pathname, hash } = useLocation()
  // Mostra o botão só depois de uma boa rolagem.
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

/** Botão flutuante "voltar ao topo" que aparece após rolar a página. */
export function BackToTopButton() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > 600)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  return (
    <AnimatePresence>
      {visivel && (
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          className="fixed right-4 bottom-24 z-30 rounded-full lg:right-6 lg:bottom-6 bg-senac-700 px-4 py-2.5 text-sm font-semibold text-white shadow-elevada dark:bg-senac-400 dark:text-senac-950"
          aria-label="Voltar ao topo"
        >
          Topo
        </motion.button>
      )}
    </AnimatePresence>
  )
}
