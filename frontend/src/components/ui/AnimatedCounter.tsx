/** Contador animado. */
import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import { formatarNumero } from '@/utils/formatters'

/** Número que "conta" até o valor final quando entra na tela. */
export function AnimatedCounter({ valor, duracao = 1.6 }: { valor: number; duracao?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const visivel = useInView(ref, { once: true, margin: '-40px' })
  const reduzir = useReducedMotion()
  const [atual, setAtual] = useState(0)

  // Anima uma única vez; com movimento reduzido mostra o valor final.
  useEffect(() => {
    if (!visivel || reduzir) return
    const controle = animate(0, valor, { duration: duracao, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setAtual(Math.round(v)) })
    return () => controle.stop()
  }, [visivel, valor, duracao, reduzir])

  return (
    <span ref={ref} aria-label={formatarNumero(valor)}>
      {formatarNumero(reduzir ? valor : atual)}
    </span>
  )
}
