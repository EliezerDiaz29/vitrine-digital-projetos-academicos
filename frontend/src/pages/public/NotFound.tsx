/** Página exibida para endereços inexistentes. */
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { Scene3D } from '@/components/three/Scene3D'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Página não encontrada')
  return (
    <section className="container-app grid min-h-[70vh] items-center gap-8 py-16 md:grid-cols-2">
      {/* Explicação e caminhos de volta. */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="condensado font-display text-[9rem] leading-none font-extrabold text-primaria">404</p>
        <h1 className="mt-2 text-4xl">Página não encontrada</h1>
        <p className="mt-3 max-w-md text-suave">O endereço acessado não existe ou foi removido. Que tal explorar os projetos da vitrine?</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="inline-flex h-11 items-center gap-2 rounded-full border border-borda bg-superficie px-5 text-sm font-semibold transition hover:border-senac-400">
            Página inicial
          </Link>
          <Link to="/vitrine" className="inline-flex h-11 items-center gap-2 rounded-full bg-senac-700 px-5 text-sm font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-400 dark:text-senac-950">
            <Search className="size-4" /> Explorar a vitrine
          </Link>
        </div>
      </motion.div>
      {/* Pilha de livros decorativa. */}
      <Scene3D compacta className="h-80 md:h-[420px]" />
    </section>
  )
}
