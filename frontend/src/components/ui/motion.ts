/** Animações reutilizadas. */
import type { Variants } from 'framer-motion'

/** Variantes para listas com entrada escalonada (stagger). */
export const listaStagger: Variants = {
  oculto: {},
  visivel: { transition: { staggerChildren: 0.07 } },
}

export const itemStagger: Variants = {
  oculto: { opacity: 0, y: 24, scale: 0.98 },
  visivel: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
}

/** Transição padrão entre páginas. */
export const transicaoPagina: Variants = {
  inicial: { opacity: 0, y: 14 },
  entrar: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  sair: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}
