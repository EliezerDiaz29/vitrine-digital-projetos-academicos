import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

const direcoes = {
  cima: { y: 28 },
  baixo: { y: -28 },
  esquerda: { x: 28 },
  direita: { x: -28 },
  nenhuma: {},
}

/** Revela o conteúdo com fade + deslocamento quando ele entra na tela. */
export function Reveal({
  children,
  atraso = 0,
  direcao = 'cima',
  className = '',
}: {
  children: ReactNode
  atraso?: number
  direcao?: keyof typeof direcoes
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...direcoes[direcao] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: atraso, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
