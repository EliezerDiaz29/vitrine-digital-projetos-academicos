import { motion } from 'framer-motion'

/**
 * Marca da Vitrine Digital: um livro aberto cujas páginas formam o "V" de Vitrine
 * (branco e laranja Senac), atrás do reflexo diagonal de um vidro de vitrine.
 * Com "animada", o reflexo desliza pelo vidro quando o elemento pai recebe hover.
 */
export function LogoMarca({ tamanho = 40, animada = false, className = '' }: { tamanho?: number; animada?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={tamanho} height={tamanho} className={className} aria-hidden role="img">
      <rect width="48" height="48" rx="12" fill="#004A8D" />
      {/* Páginas do livro aberto */}
      <path d="M23 17.5C17.5 13 12 12 6 13v20c6-1 11.5 0 17 4.5Z" fill="#fff" />
      <path d="M25 17.5C30.5 13 36 12 42 13v20c-6-1-11.5 0-17 4.5Z" fill="#F7941D" />
      {/* Reflexo do vidro da vitrine */}
      <motion.path
        d="M34.5 4.5 43.5 13.5M39 3.5 44.5 9"
        stroke="#fff"
        strokeOpacity=".45"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        {...(animada
          ? { variants: { parado: { x: 0, y: 0, opacity: 1 }, foco: { x: -26, y: 26, opacity: [1, 1, 0], transition: { duration: 0.6, ease: 'easeInOut' } } } }
          : {})}
      />
    </svg>
  )
}
