import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpenCheck, Building2, FolderKanban, GraduationCap, Lightbulb, Megaphone, Search, Users } from 'lucide-react'
import { Scene3D } from '@/components/three/Scene3D'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { AreaCard } from '@/components/area/AreaCard'
import { Button, EmptyState, SearchInput, Skeleton, StatCard } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { publicService } from '@/services/publicService'
import { config } from '@/config'
import { formatarData, pluralizar } from '@/utils/formatters'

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

const linkClaro = 'font-semibold underline decoration-2 underline-offset-4 transition hover:decoration-laranja-500'

export default function Home() {
  useDocumentTitle()
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.resumo(), [])

  const pesquisar = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(busca.trim() ? `/vitrine?q=${encodeURIComponent(busca.trim())}` : '/vitrine')
  }

  const edicao = dados?.edicao
  const stats = dados?.estatisticas

  return (
    <>
      {/* Topo: identificação do evento (RF01), descrição (RF02) e acesso à vitrine (RF05) */}
      <section className="relative overflow-hidden bg-senac-700 text-white dark:bg-[#0b2140]">
        <div className="container-app grid items-center gap-10 pt-12 pb-10 lg:grid-cols-[1fr_1.05fr] lg:pt-16 lg:pb-14">
          <div>
            {edicao ? (
              <Link to="/edicoes" className="inline-flex items-center gap-2.5 text-sm text-senac-100 transition hover:text-white">
                <span aria-hidden className="size-2.5 bg-laranja-500" />
                {edicao.nome}
                {edicao.data_inicio && `, ${formatarData(edicao.data_inicio, { day: 'numeric' })} a ${formatarData(edicao.data_fim, { day: 'numeric', month: 'long', year: 'numeric' })}`}
              </Link>
            ) : (
              <Skeleton className="h-5 w-72 bg-white/15" />
            )}

            <h1 className="mt-5 text-6xl leading-[0.92] sm:text-7xl xl:text-8xl">Projetos acadêmicos do Senac Joinville</h1>

            <p className="mt-6 max-w-xl text-lg text-senac-100">
              {stats ? (
                <>
                  {pluralizar(stats.totalPublicados, 'trabalho publicado', 'trabalhos publicados')} por estudantes e professores, em{' '}
                  {pluralizar(stats.totalAreas, 'área', 'áreas')} do conhecimento.{' '}
                </>
              ) : (
                `Trabalhos de estudantes e professores da ${config.instituicao}. `
              )}
              Pesquise por título, autor, instituição ou palavra-chave.
            </p>

            <form onSubmit={pesquisar} role="search" className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
              <SearchInput
                valor={busca}
                aoMudar={setBusca}
                tamanho="lg"
                className="flex-1 [&_input]:border-white [&_input]:bg-white [&_input]:text-senac-950"
                placeholder="Ex.: inteligência artificial, Ana Clara…"
                aria-label="Pesquisar trabalhos"
              />
              <Button type="submit" tamanho="lg" variante="laranja" className="h-14" icone={<Search className="size-5" />}>
                Pesquisar
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <Link to="/vitrine" className={linkClaro}>
                Ver todos os trabalhos
              </Link>
              <Link to="/sobre" className={linkClaro}>
                Sobre a mostra
              </Link>
            </div>
          </div>

          <div className="relative h-[400px] sm:h-[480px] lg:h-[540px]">
            <Scene3D className="absolute inset-0" />
          </div>
        </div>
      </section>

      {erro && !dados && (
        <div className="container-app pt-10">
          <EmptyState titulo="Não foi possível carregar a vitrine" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />
        </div>
      )}

      {/* Números da mostra (RF03) */}
      <section className="border-b border-borda bg-superficie" aria-label="Números da mostra">
        <div className="container-app grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {carregando && !stats ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16" />)
          ) : stats ? (
            <>
              <StatCard plano rotulo="Trabalhos publicados" valor={stats.totalPublicados} icone={<FolderKanban className="size-5" />} />
              <StatCard plano rotulo="Nesta edição" valor={stats.totalEdicao} icone={<GraduationCap className="size-5" />} tom="laranja" />
              <StatCard plano rotulo="Autores participantes" valor={stats.totalAutores} icone={<Users className="size-5" />} tom="verde" />
              <StatCard plano rotulo="Instituições" valor={stats.totalInstituicoes} icone={<Building2 className="size-5" />} tom="roxo" />
            </>
          ) : null}
        </div>
      </section>

      {/* Áreas do conhecimento (RF04) */}
      <section className="container-app py-16 md:py-20">
        <SectionHeading
          titulo="Explore por área do conhecimento"
          descricao={edicao ? `Quantidade de trabalhos publicados em cada área na ${edicao.nome}.` : undefined}
          acao={
            <Link to="/vitrine" className="font-semibold text-primaria underline decoration-2 underline-offset-4">
              Ver todas as áreas
            </Link>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {carregando && !dados
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-52" />)
            : dados?.areas.map((area) => (
                <AreaCard key={area.id} area={area} para={`/vitrine?area=${area.slug}${edicao ? `&edicao=${edicao.slug}` : ''}`} />
              ))}
        </div>
      </section>

      {/* Destaques (RF06) */}
      <section className="border-y border-borda bg-superficie py-16 md:py-20">
        <div className="container-app">
          <SectionHeading
            titulo="Em destaque"
            descricao="Trabalhos selecionados pela organização da mostra."
            acao={
              <Link to="/vitrine?destaque=true" className="font-semibold text-primaria underline decoration-2 underline-offset-4">
                Ver todos os destaques
              </Link>
            }
          />
          <TrabalhoGrid trabalhos={dados?.destaques ?? []} carregando={carregando} />
        </div>
      </section>

      {/* Objetivos da mostra (RF02) */}
      <section className="container-app grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-5xl md:text-6xl">Para que serve a mostra</h2>
          <p className="mt-5 max-w-lg text-lg text-suave">
            A Mostra de Projetos Acadêmicos apresenta à sociedade a produção de estudantes e professores, ligando a sala de aula ao
            mercado e à comunidade. A vitrine digital mantém esse acervo aberto o ano todo.
          </p>
        </div>
        <dl className="divide-y divide-borda border-y border-borda">
          {OBJETIVOS.map(({ icone: Icone, titulo, texto }) => (
            <div key={titulo} className="grid gap-2 py-6 sm:grid-cols-[180px_1fr] sm:gap-6">
              <dt className="flex items-center gap-2.5">
                <Icone className="size-5 text-laranja-600 dark:text-laranja-400" aria-hidden />
                <span className="condensado font-display text-3xl font-extrabold">{titulo}</span>
              </dt>
              <dd className="text-suave">{texto}</dd>
            </div>
          ))}
        </dl>
      </section>

      {!!dados?.recentes.length && (
        <section className="container-app pb-8">
          <SectionHeading titulo="Publicados recentemente" />
          <TrabalhoGrid trabalhos={dados.recentes} colunas={4} />
        </section>
      )}

      <section className="container-app pt-16">
        <div className="livro flex flex-col gap-6 border border-borda border-l-[10px] border-l-laranja-500 bg-superficie px-8 py-10 md:flex-row md:items-center md:justify-between md:px-12">
          <div>
            <h2 className="text-4xl md:text-5xl">As edições anteriores continuam aqui</h2>
            <p className="mt-2 max-w-xl text-suave">Consulte os trabalhos apresentados em cada edição da mostra, desde a primeira.</p>
          </div>
          <Link
            to="/edicoes"
            className="inline-flex h-12 shrink-0 items-center rounded-md bg-senac-700 px-6 font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-400 dark:text-senac-950"
          >
            Ver edições
          </Link>
        </div>
      </section>
    </>
  )
}
