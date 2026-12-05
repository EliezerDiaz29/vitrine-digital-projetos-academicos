/** Marcação de favoritos. */
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { toast } from 'sonner'
import { useFavoritos, type Favorito } from '@/contexts/FavoritesContext'

/** Botão de favoritar com animação de "explosão" ao marcar. */
export function FavoriteButton({ trabalho, variante = 'flutuante' }: { trabalho: Favorito; variante?: 'flutuante' | 'completo' }) {
  // Estado atual deste trabalho.
  const { ehFavorito, alternarFavorito } = useFavoritos()
  const ativo = ehFavorito(trabalho.id)

  // Impede que o clique abra o card e avisa o resultado.
  const alternar = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const adicionou = alternarFavorito(trabalho)
    toast.success(adicionou ? 'Adicionado aos favoritos' : 'Removido dos favoritos', { description: trabalho.titulo })
  }

  // Coração animado com um anel que se expande.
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

  // Versão com texto, usada na página de detalhes.
  if (variante === 'completo') {
    return (
      <button
        type="button"
        onClick={alternar}
        aria-pressed={ativo}
        className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold transition ${ativo ? 'border-laranja-500 bg-laranja-500 text-senac-950' : 'border-borda bg-superficie hover:border-laranja-500'}`}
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
      className="grid size-9 place-items-center rounded-md bg-white/95 text-senac-900 transition hover:bg-white"
    >
      {icone}
    </motion.button>
  )
}
