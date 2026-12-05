/** Layout compartilhado pelas páginas públicas. */
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { ScrollProgress } from './ScrollProgress'
import { BackToTopButton, ScrollRestorer } from './ScrollToTop'
import { AnimatedOutlet } from './PageTransition'

/** Estrutura das páginas públicas: barra de progresso, menu, conteúdo animado e rodapé. */
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollRestorer />
      <ScrollProgress />
      <Navbar />
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        <AnimatedOutlet />
      </main>
      <Footer />
      <BackToTopButton />
    </div>
  )
}
