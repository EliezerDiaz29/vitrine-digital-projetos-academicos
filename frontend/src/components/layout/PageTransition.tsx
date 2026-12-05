/** Transição animada entre páginas. */
import { cloneElement, useState, type ReactElement } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { transicaoPagina } from '@/components/ui/motion'

/**
 * Anima a troca de rotas filhas. "Congela" o outlet atual para que a página
 * que está saindo continue visível durante a animação de saída.
 */
export function AnimatedOutlet() {
  const location = useLocation()
  const outlet = useOutlet()
  const [congelado] = useState(() => outlet)
  const atual = outlet ?? congelado

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={location.pathname} variants={transicaoPagina} initial="inicial" animate="entrar" exit="sair">
        {atual && cloneElement(atual as ReactElement)}
      </motion.div>
    </AnimatePresence>
  )
}
