/** Indicador de leitura. */
import { motion, useScroll, useSpring } from 'framer-motion'

/** Barra fina no topo indicando o progresso de rolagem da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  // A mola suaviza o movimento da barra.
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-laranja-500"
    />
  )
}
