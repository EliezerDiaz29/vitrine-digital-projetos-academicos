import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { toast } from 'sonner'
import { useFavoritos, type Favorito } from '@/contexts/FavoritesContext'

/** Botão de favoritar com animação de "explosão" ao marcar. */
export function FavoriteButton({ trabalho, variante = 'flutuante' }: { trabalho: Favorito; variante?: 'flutuante' | 'completo' }) {
  const { ehFavorito, alternarFavorito } = useFavoritos()
  const ativo = ehFavorito(trabalho.id)

  const alternar = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const adicionou = alternarFavorito(trabalho)
    toast.success(adicionou ? 'Adicionado aos favoritos' : 'Removido dos favoritos', { description: trabalho.titulo })
  }

  const icone = (
    <span className="relative grid place-items-center">
      <motion.span key={String(ativo)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>
        <Heart className={`size-5 transition-colors ${ativo ? 'fill-laranja-500 text-laranja-500' : ''}`} />
      </motion.span>
      <AnimatePresence>
        {ativo && (
          <motion.span
            key="anel"
            className="absolute inset-0 rounded-full border-2 border-laranja-400"
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 2.2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>
    </span>
  )

  if (variante === 'completo') {
    return (
      <button
        type="button"
        onClick={alternar}
        aria-pressed={ativo}
        className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${ativo ? 'border-laranja-300 bg-laranja-50 text-laranja-700 dark:border-laranja-500/40 dark:bg-laranja-500/10 dark:text-laranja-300' : 'border-borda bg-superficie hover:border-laranja-400'}`}
      >
        {icone}
        {ativo ? 'Favoritado' : 'Favoritar'}
      </button>
    )
  }

  return (
    <motion.button
      type="button"
      onClick={alternar}
      whileTap={{ scale: 0.85 }}
      aria-pressed={ativo}
      aria-label={ativo ? `Remover "${trabalho.titulo}" dos favoritos` : `Adicionar "${trabalho.titulo}" aos favoritos`}
      className="grid size-10 place-items-center rounded-full bg-white/85 text-slate-700 shadow-md backdrop-blur transition hover:bg-white dark:bg-slate-900/70 dark:text-white"
    >
      {icone}
    </motion.button>
  )
}
