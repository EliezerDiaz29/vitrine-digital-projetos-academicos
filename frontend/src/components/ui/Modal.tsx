/** Janela sobreposta. */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

// Conteúdo e comportamento da janela.
interface ModalProps {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  descricao?: string
  children: ReactNode
  rodape?: ReactNode
  largura?: 'sm' | 'md' | 'lg' | 'xl'
}

// Larguras disponíveis.
const LARGURAS = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

/** Modal acessível: fecha com ESC/clique fora, prende o foco e bloqueia a rolagem. */
export function Modal({ aberto, aoFechar, titulo, descricao, children, rodape, largura = 'md' }: ModalProps) {
  const painel = useRef<HTMLDivElement>(null)
  // Guarda o callback mais recente: o efeito abaixo depende apenas de "aberto".
  // (Se dependesse de aoFechar, que muda a cada render do pai, o foco voltaria
  // ao primeiro campo a cada tecla digitada.)
  const aoFecharRef = useRef(aoFechar)
  useLayoutEffect(() => {
    aoFecharRef.current = aoFechar
  })

  // Enquanto aberta: guarda o foco anterior e trava a rolagem.
  useEffect(() => {
    if (!aberto) return
    const focoAnterior = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Elementos que podem receber foco dentro da janela.
    const focaveis = () =>
      painel.current?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []

    // Foca o primeiro campo depois que a animação começa.
    const t = setTimeout(() => {
      const primeiro = painel.current?.querySelector<HTMLElement>('[data-autofocus], input, select, textarea') ?? focaveis()[0]
      primeiro?.focus()
    }, 50)

    // ESC fecha; Tab circula dentro da janela.
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFecharRef.current()
      if (e.key === 'Tab') {
        const lista = Array.from(focaveis())
        if (!lista.length) return
        const [inicio, fim] = [lista[0], lista[lista.length - 1]]
        if (e.shiftKey && document.activeElement === inicio) {
          e.preventDefault()
          fim.focus()
        } else if (!e.shiftKey && document.activeElement === fim) {
          e.preventDefault()
          inicio.focus()
        }
      }
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = overflow
      focoAnterior?.focus?.()
    }
  }, [aberto])

  // Desenhada direto no body para ficar acima de tudo.
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
          <motion.div
            className="absolute inset-0 bg-senac-950/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={aoFechar}
            aria-hidden
          />
          <motion.div
            ref={painel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
            className={`relative flex max-h-[92vh] w-full ${LARGURAS[largura]} flex-col rounded-t-xl border border-borda bg-superficie shadow-elevada sm:rounded-lg`}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-borda px-6 py-4">
              <div>
                <h2 id="modal-titulo" className="text-2xl">
                  {titulo}
                </h2>
                {descricao && <p className="mt-0.5 text-sm text-suave">{descricao}</p>}
              </div>
              <button
                type="button"
                onClick={aoFechar}
                className="rounded-full p-1.5 text-suave transition hover:bg-superficie-2 hover:text-texto"
                aria-label="Fechar"
              >
                <X className="size-5" />
              </button>
            </header>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
            {rodape && <footer className="flex justify-end gap-2 border-t border-borda px-6 py-4">{rodape}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
