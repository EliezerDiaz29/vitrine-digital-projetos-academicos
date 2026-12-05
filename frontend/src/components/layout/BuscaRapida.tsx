/**
 * Painel de busca rápida (inspirado no Spotlight): pesquisa enquanto a pessoa digita.
 * No computador abre no alto da tela; no celular sobe a partir de baixo, com o campo
 * logo acima do teclado.
 */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { ResultadosAoVivo } from '@/components/vitrine/ResultadosAoVivo'

interface BuscaRapidaProps {
  aberta: boolean
  aoFechar: () => void
}

/** Camada em portal que só monta o conteúdo enquanto a busca está aberta. */
export function BuscaRapida({ aberta, aoFechar }: BuscaRapidaProps) {
  return createPortal(<AnimatePresence>{aberta && <Painel aoFechar={aoFechar} />}</AnimatePresence>, document.body)
}

/** Conteúdo do painel. Como é desmontado ao fechar, o texto digitado recomeça vazio. */
function Painel({ aoFechar }: { aoFechar: () => void }) {
  const [termo, setTermo] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  // Foca o campo, trava a rolagem do fundo e devolve o foco ao fechar.
  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    campo.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      focoAnterior?.focus?.()
    }
  }, [])

  /** Enter leva para a vitrine com o termo pesquisado. */
  const pesquisar = (e: React.FormEvent) => {
    e.preventDefault()
    aoFechar()
    navigate(termo.trim() ? `/vitrine?q=${encodeURIComponent(termo.trim())}` : '/vitrine')
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end p-3 lg:justify-start lg:pt-24" onKeyDown={(e) => e.key === 'Escape' && aoFechar()}>
      <motion.div className="absolute inset-0 bg-senac-950/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={aoFechar} aria-hidden />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Busca rápida"
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        className="vidro-flutuante relative mx-auto flex max-h-[80dvh] w-full max-w-2xl flex-col-reverse overflow-hidden rounded-xl !bg-superficie/95 lg:flex-col"
      >
        <form onSubmit={pesquisar} role="search" className="flex items-center gap-3 border-t border-borda/60 px-5 lg:border-t-0 lg:border-b">
          <Search className="size-5 shrink-0 text-suave" aria-hidden />
          <input
            ref={campo}
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Título, autor, curso ou palavra-chave"
            aria-label="Busca rápida"
            className="h-16 min-w-0 flex-1 bg-transparent text-lg text-texto outline-none placeholder:text-suave/70 [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={aoFechar} className="grid size-9 place-items-center rounded-full bg-superficie-2 text-suave" aria-label="Fechar busca">
            <X className="size-4" />
          </button>
        </form>

        <div className="min-h-0 overflow-y-auto p-2">
          {termo.trim().length < 2 ? (
            <div className="px-3 py-5 text-sm text-suave">
              Digite ao menos duas letras para ver os resultados, ou{' '}
              <Link to="/vitrine" onClick={aoFechar} className="font-semibold text-primaria underline underline-offset-4">
                abra a vitrine completa
              </Link>
              .
            </div>
          ) : (
            <ResultadosAoVivo termo={termo} aoEscolher={aoFechar} />
          )}
        </div>
      </motion.div>
    </div>
  )
}
