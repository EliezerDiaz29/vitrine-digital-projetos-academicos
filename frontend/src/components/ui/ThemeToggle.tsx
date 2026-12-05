/** Botão que alterna entre tema claro e escuro. */
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'

// A animação do tema parte do centro do botão.
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { escuro, alternarTema } = useTheme()

  return (
    <motion.button
      type="button"
      data-botao-tema
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        alternarTema({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
      }}
      whileTap={{ scale: 0.88 }}
      className={`relative grid size-10 place-items-center overflow-hidden rounded-md border border-borda bg-superficie text-texto transition-colors hover:border-senac-400 ${className}`}
      aria-label={escuro ? 'Ativar modo claro' : 'Ativar modo escuro'}
      title={escuro ? 'Modo claro' : 'Modo escuro'}
      aria-pressed={escuro}
    >
      {/* Sol e lua trocam de lugar girando. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={escuro ? 'lua' : 'sol'}
          initial={{ y: 18, opacity: 0, rotate: -90 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -18, opacity: 0, rotate: 90 }}
          transition={{ duration: 0.25 }}
          className="grid place-items-center"
        >
          {escuro ? <Moon className="size-5 text-senac-300" /> : <Sun className="size-5 text-laranja-500" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}
