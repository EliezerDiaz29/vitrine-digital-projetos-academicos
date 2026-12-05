import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Search } from 'lucide-react'
import { Scene3D } from '@/components/three/Scene3D'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Página não encontrada')
  return (
    <section className="container-app grid min-h-[70vh] items-center gap-8 py-16 md:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="texto-gradiente font-display text-8xl font-extrabold">404</p>
        <h1 className="mt-2 text-3xl font-extrabold">Página não encontrada</h1>
        <p className="mt-3 max-w-md text-suave">O endereço acessado não existe ou foi removido. Que tal explorar os projetos da vitrine?</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="inline-flex h-11 items-center gap-2 rounded-xl border border-borda bg-superficie px-5 text-sm font-semibold transition hover:border-senac-400">
            <ArrowLeft className="size-4" /> Página inicial
          </Link>
          <Link to="/vitrine" className="inline-flex h-11 items-center gap-2 rounded-xl bg-senac-700 px-5 text-sm font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-500">
            <Search className="size-4" /> Explorar a vitrine
          </Link>
        </div>
      </motion.div>
      <Scene3D compacta className="h-80 md:h-[420px]" />
    </section>
  )
}
