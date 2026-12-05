import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function Home() {
  useDocumentTitle()
  return (
    <section className="container-app py-20">
      <h1 className="texto-gradiente text-5xl font-extrabold">Vitrine Digital de Projetos Acadêmicos</h1>
    </section>
  )
}
