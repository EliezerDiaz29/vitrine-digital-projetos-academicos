/** Ampliação de imagens. */
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Arquivo } from '@/types'

// O índice nulo indica que a galeria está fechada.
interface LightboxProps {
  imagens: Arquivo[]
  indice: number | null
  aoFechar: () => void
  aoMudar: (indice: number) => void
}

/** Visualizador de imagens em tela cheia: setas do teclado, ESC e gesto de arrastar. */
export function Lightbox({ imagens, indice, aoFechar, aoMudar }: LightboxProps) {
  // Sentido da última troca, usado na animação.
  const [direcao, setDirecao] = useState(0)
  const aberto = indice !== null
  const total = imagens.length

  // Anda pela galeria de forma circular.
  const navegar = useCallback(
    (passo: number) => {
      if (indice === null) return
      setDirecao(passo)
      aoMudar((indice + passo + total) % total)
    },
    [indice, total, aoMudar],
  )

  // Atalhos de teclado e bloqueio da rolagem enquanto aberta.
  useEffect(() => {
    if (!aberto) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar()
      if (e.key === 'ArrowRight') navegar(1)
      if (e.key === 'ArrowLeft') navegar(-1)
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = overflow
    }
  }, [aberto, aoFechar, navegar])

  const imagem = indice !== null ? imagens[indice] : null

  return createPortal(
    <AnimatePresence>
      {imagem && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Galeria de imagens"
          className="fixed inset-0 z-[70] flex flex-col bg-black/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm text-white/70">
              {indice! + 1} / {total}
            </span>
            <button type="button" onClick={aoFechar} className="rounded-md p-2 transition hover:bg-white/10" aria-label="Fechar galeria" autoFocus>
              <X className="size-6" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4" onClick={aoFechar}>
            <AnimatePresence mode="popLayout" custom={direcao} initial={false}>
              <motion.img
                key={imagem.id}
                src={imagem.url}
                alt={imagem.texto_alternativo ?? ''}
                custom={direcao}
                initial={{ opacity: 0, x: direcao * 80, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direcao * -80, scale: 0.96 }}
                transition={{ duration: 0.3 }}
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) navegar(1)
                  if (info.offset.x > 80) navegar(-1)
                }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[78vh] max-w-full rounded-md object-contain shadow-2xl"
              />
            </AnimatePresence>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    navegar(-1)
                  }}
                  className="absolute left-3 rounded-md bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  aria-label="Imagem anterior"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    navegar(1)
                  }}
                  className="absolute right-3 rounded-md bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  aria-label="Próxima imagem"
                >
                  Próxima
                </button>
              </>
            )}
          </div>

          {/* Legenda e miniaturas. */}
          {imagem.legenda && <p className="px-4 py-3 text-center text-sm text-white/80">{imagem.legenda}</p>}

          {total > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto p-4">
              {imagens.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setDirecao(i > indice! ? 1 : -1)
                    aoMudar(i)
                  }}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${i === indice ? 'border-laranja-500' : 'border-transparent opacity-50 hover:opacity-100'}`}
                  aria-label={`Ver imagem ${i + 1}`}
                >
                  <img src={img.miniatura_url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
