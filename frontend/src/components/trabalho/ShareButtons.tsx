/** Opções de compartilhamento. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Link2, Share2 } from 'lucide-react'
import { toast } from 'sonner'

// Cada rede com sua cor e o formato do link.
const REDES = [
  { nome: 'WhatsApp', cor: '#25D366', url: (u: string, t: string) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}` },
  { nome: 'LinkedIn', cor: '#0A66C2', url: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
  { nome: 'Facebook', cor: '#1877F2', url: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
  { nome: 'X', cor: '#0f1419', url: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
]

/** Compartilhamento do trabalho: Web Share API (celular), redes sociais e copiar link. */
export function ShareButtons({ titulo, url = window.location.href }: { titulo: string; url?: string }) {
  const [copiado, setCopiado] = useState(false)
  const [aberto, setAberto] = useState(false)

  // Prefere o compartilhamento nativo do aparelho.
  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url })
        return
      } catch {
        /* usuário cancelou: mostra as opções */
      }
    }
    setAberto((v) => !v)
  }

  // Copia o endereço e confirma por alguns segundos.
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      toast.success('Link copiado!')
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      toast.error('Não foi possível copiar o link.')
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={compartilhar}
        aria-expanded={aberto}
        className="inline-flex h-11 items-center gap-2 rounded-md border border-borda bg-superficie px-4 text-sm font-semibold transition hover:border-senac-400"
      >
        <Share2 className="size-4" /> Compartilhar
      </button>
      <AnimatePresence>
        {aberto && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="card absolute top-full left-0 z-30 mt-2 w-56 p-2"
          >
            {REDES.map((rede) => (
              <a
                key={rede.nome}
                href={rede.url(url, titulo)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-superficie-2"
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: rede.cor }} aria-hidden />
                {rede.nome}
              </a>
            ))}
            <button type="button" onClick={copiar} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-superficie-2">
              {copiado ? <Check className="size-4 text-emerald-500" /> : <Link2 className="size-4" />}
              {copiado ? 'Copiado!' : 'Copiar link'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
