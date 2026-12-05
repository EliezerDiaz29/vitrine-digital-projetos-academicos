/** Página inicial: apresentação da mostra, números interativos, áreas e destaques. */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpenCheck, Building2, FolderKanban, GraduationCap, Lightbulb, Megaphone, Search, Users } from 'lucide-react'
import { Scene3D } from '@/components/three/Scene3D'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { AreaCard } from '@/components/area/AreaCard'
import { PainelAutores, PainelInstituicoes } from '@/components/vitrine/PaineisNumeros'
import { ResultadosAoVivo } from '@/components/vitrine/ResultadosAoVivo'
import { Button, EmptyState, SearchInput, Skeleton, StatCard } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { publicService } from '@/services/publicService'
import { config } from '@/config'
import { formatarData, pluralizar } from '@/utils/formatters'

/** Os três objetivos da mostra (RF02). */
const OBJETIVOS = [
  {
    icone: Megaphone,
    titulo: 'Divulgar',
    texto: 'Mostrar à comunidade, às empresas e a futuros estudantes o que é desenvolvido em sala de aula.',
  },
  {
    icone: Lightbulb,
    titulo: 'Inspirar',
    texto: 'Incentivar a inovação, a pesquisa aplicada e o empreendedorismo a partir de soluções reais.',
  },
  {
    icone: BookOpenCheck,
    titulo: 'Preservar',
    texto: 'Guardar a memória de cada edição, com resumos, imagens, vídeos e pôsteres sempre disponíveis.',
  },
]

/** Painéis que podem ser abertos pelos cartões de números. */
type Painel = 'autores' | 'instituicoes' | null

export default function Home() {
  useDocumentTitle()
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const [painel, setPainel] = useState<Painel>(null)
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.resumo(), [])

  /** Envia a pesquisa do topo para a vitrine (RF05). */
  const pesquisar = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(busca.trim() ? `/vitrine?q=${encodeURIComponent(busca.trim())}` : '/vitrine')
  }

  /** Abre o painel pedido ou fecha o que já estava aberto. */
  const alternarPainel = (nome: Painel) => setPainel((atual) => (atual === nome ? null : nome))

  const edicao = dados?.edicao
  const stats = dados?.estatisticas

  return (
    <>
      {/* Topo: identificação do evento (RF01), descrição (RF02) e acesso à vitrine (RF05) */}
      <section className="px-3 pt-3">
        <div className="aurora relative mx-auto max-w-[96rem] rounded-xl text-white">
          <div className="container-app grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.05fr] lg:py-14">
            <div>
              {edicao ? (
                <Link to="/edicoes" className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur transition hover:bg-white/20">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-laranja-500" />
                  {edicao.nome}
                  {edicao.data_inicio && `, ${formatarData(edicao.data_inicio, { day: 'numeric' })} a ${formatarData(edicao.data_fim, { day: 'numeric', month: 'long', year: 'numeric' })}`}
                </Link>
              ) : (
                <Skeleton className="h-9 w-72 !rounded-full !bg-white/15" />
              )}

              <h1 className="mt-6 text-4xl sm:text-5xl xl:text-6xl">Projetos acadêmicos do Senac Joinville</h1>

              <p className="mt-5 max-w-xl text-lg text-senac-100">
                {stats ? (
                  <>
                    {pluralizar(stats.totalPublicados, 'trabalho publicado', 'trabalhos publicados')} por estudantes e professores, em{' '}
                    {pluralizar(stats.totalAreas, 'área', 'áreas')} do conhecimento.
                  </>
                ) : (
                  `Trabalhos de estudantes e professores da ${config.instituicao}.`
                )}
              </p>

              {/* Busca com resultados instantâneos logo abaixo do campo */}
              <div className="relative mt-8 max-w-xl">
                <form onSubmit={pesquisar} role="search" className="flex gap-2 rounded-full border border-white/25 bg-white/15 p-1.5 backdrop-blur-xl">
                  <SearchInput
                    valor={busca}
                    aoMudar={setBusca}
                    className="min-w-0 flex-1 [&_input]:border-transparent [&_input]:bg-white [&_input]:text-senac-950 [&_input]:placeholder:text-slate-500"
                    placeholder="Título, autor ou tema"
                    aria-label="Pesquisar trabalhos"
                  />
                  <Button type="submit" variante="laranja" aria-label="Pesquisar" icone={<Search className="size-5" aria-hidden />}>
                    <span className="hidden sm:inline">Pesquisar</span>
                  </Button>
                </form>
                {busca.trim().length >= 2 && (
                  <div className="card absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto p-2 text-texto !shadow-elevada">
                    <ResultadosAoVivo termo={busca} />
                  </div>
                )}
              </div>
            </div>

            <div className="relative h-[420px] sm:h-[480px] lg:h-[540px]">
              <Scene3D className="absolute inset-0" />
            </div>
          </div>
        </div>
      </section>

      {erro && !dados && (
        <div className="container-app pt-10">
          <EmptyState titulo="Não foi possível carregar a vitrine" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />
        </div>
      )}

      {/* Números da mostra (RF03): cada cartão é também o atalho para o respectivo conteúdo */}
      <section className="container-app pt-8" aria-label="Números da mostra">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {carregando && !stats ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-36 !rounded-lg" />)
          ) : stats ? (
            <>
              <StatCard para="/vitrine" rotulo="Trabalhos publicados" valor={stats.totalPublicados} icone={<FolderKanban className="size-5" />} />
              <StatCard
                para={edicao ? `/vitrine?edicao=${edicao.slug}` : '/vitrine'}
                rotulo="Nesta edição"
                valor={stats.totalEdicao}
                icone={<GraduationCap className="size-5" />}
                tom="laranja"
              />
              <StatCard
                aoClicar={() => alternarPainel('autores')}
                expandido={painel === 'autores'}
                rotulo="Autores participantes"
                valor={stats.totalAutores}
                icone={<Users className="size-5" />}
                tom="verde"
              />
              <StatCard
                aoClicar={() => alternarPainel('instituicoes')}
                expandido={painel === 'instituicoes'}
                rotulo="Instituições"
                valor={stats.totalInstituicoes}
                icone={<Building2 className="size-5" />}
                tom="roxo"
              />
            </>
          ) : null}
        </div>

        {/* Área expansível com os detalhes do cartão escolhido */}
        <div id="detalhes-numeros">
          <AnimatePresence mode="wait" initial={false}>
            {painel && (
              <motion.div key={painel} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="card mt-3 p-5">
                {painel === 'autores' ? <PainelAutores /> : <PainelInstituicoes />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Áreas do conhecimento (RF04): cada cartão leva à vitrine filtrada */}
      <section className="container-app py-16 md:py-20">
        <SectionHeading
          titulo="Explore por área do conhecimento"
          descricao={edicao ? `Quantidade de trabalhos publicados em cada área na ${edicao.nome}.` : undefined}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {carregando && !dados
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-52 !rounded-lg" />)
            : dados?.areas.map((area) => (
                <AreaCard key={area.id} area={area} para={`/vitrine?area=${area.slug}${edicao ? `&edicao=${edicao.slug}` : ''}`} />
              ))}
        </div>
      </section>

      {/* Destaques (RF06) */}
      <section className="container-app">
        <SectionHeading
          titulo="Em destaque"
          descricao="Trabalhos selecionados pela organização da mostra."
          acao={
            <Link to="/vitrine?destaque=true" className="font-semibold text-primaria underline-offset-4 hover:underline">
              Ver todos os destaques
            </Link>
          }
        />
        <TrabalhoGrid trabalhos={dados?.destaques ?? []} carregando={carregando} />
      </section>

      {/* Objetivos da mostra (RF02) */}
      <section className="container-app py-16 md:py-20">
        <h2 className="text-3xl md:text-4xl">Para que serve a mostra</h2>
        <p className="mt-4 max-w-2xl text-lg text-suave">
          A Mostra de Projetos Acadêmicos apresenta à sociedade a produção de estudantes e professores, ligando a sala de aula ao
          mercado e à comunidade. A vitrine digital mantém esse acervo aberto o ano todo.
        </p>
        <dl className="mt-8 grid gap-4 md:grid-cols-3">
          {OBJETIVOS.map(({ icone: Icone, titulo, texto }) => (
            <div key={titulo} className="card p-6">
              <dt className="flex items-center gap-2.5">
                <Icone className="size-5 text-laranja-600 dark:text-laranja-400" aria-hidden />
                <span className="font-display text-xl font-bold">{titulo}</span>
              </dt>
              <dd className="mt-3 text-suave">{texto}</dd>
            </div>
          ))}
        </dl>
      </section>

      {!!dados?.recentes.length && (
        <section className="container-app">
          <SectionHeading titulo="Publicados recentemente" />
          <TrabalhoGrid trabalhos={dados.recentes} colunas={4} />
        </section>
      )}
    </>
  )
}
