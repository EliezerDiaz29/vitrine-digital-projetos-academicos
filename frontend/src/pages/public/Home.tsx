import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CalendarDays,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  Megaphone,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { Scene3D } from '@/components/three/Scene3D'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { AreaCard } from '@/components/area/AreaCard'
import { Button, EmptyState, Reveal, SearchInput, Skeleton, StatCard } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { publicService } from '@/services/publicService'
import { config } from '@/config'
import { formatarData } from '@/utils/formatters'

const OBJETIVOS = [
  {
    icone: Megaphone,
    titulo: 'Divulgar',
    texto: 'Dar visibilidade aos projetos desenvolvidos em sala de aula para a comunidade, empresas e futuros estudantes.',
  },
  {
    icone: Lightbulb,
    titulo: 'Inspirar',
    texto: 'Estimular a inovação, a pesquisa aplicada e o empreendedorismo a partir de soluções criadas por estudantes.',
  },
  {
    icone: BookOpenCheck,
    titulo: 'Preservar',
    texto: 'Manter a memória das edições anteriores, com acesso permanente a resumos, imagens, vídeos e documentos.',
  },
]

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
      {/* HERO — identificação do evento (RF01) e acesso à vitrine (RF05) */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 -left-40 size-[32rem] rounded-full bg-senac-300/30 blur-3xl dark:bg-senac-700/25" />
          <div className="absolute top-20 right-0 size-[28rem] rounded-full bg-laranja-300/25 blur-3xl dark:bg-laranja-600/10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(0_74_141/0.08)_1px,transparent_0)] [background-size:28px_28px] dark:bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.05)_1px,transparent_0)]" />
        </div>

        <div className="container-app grid items-center gap-10 pt-10 pb-16 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {edicao ? (
                <Link
                  to="/edicoes"
                  className="group inline-flex items-center gap-2 rounded-full border border-senac-200 bg-superficie/80 py-1 pr-3 pl-1 text-sm shadow-sm backdrop-blur transition hover:border-senac-400 dark:border-senac-800"
                >
                  <span className="rounded-full bg-laranja-500 px-2.5 py-0.5 text-xs font-bold text-white">{edicao.ano}</span>
                  <span className="font-medium">{edicao.nome}</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <Skeleton className="h-8 w-72 rounded-full" />
              )}
            </motion.div>

            <motion.h1
              className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              Projetos que transformam <span className="texto-gradiente animate-gradiente">conhecimento</span> em futuro
            </motion.h1>

            <motion.p
              className="mt-5 max-w-xl text-lg text-suave"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              A vitrine digital da {config.instituicao} reúne os trabalhos desenvolvidos por estudantes e professores.
              Pesquise por área, edição, autor ou instituição e conheça cada projeto em detalhes.
            </motion.p>

            <motion.form
              onSubmit={pesquisar}
              role="search"
              className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <SearchInput
                valor={busca}
                aoMudar={setBusca}
                tamanho="lg"
                className="flex-1"
                placeholder="Título, autor, palavra-chave…"
                aria-label="Pesquisar trabalhos"
              />
              <Button type="submit" tamanho="lg" className="h-14" icone={<Search className="size-5" />}>
                Pesquisar
              </Button>
            </motion.form>

            <motion.div
              className="mt-6 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Link
                to="/vitrine"
                className="group inline-flex h-12 items-center gap-2 rounded-xl bg-laranja-500 px-6 font-semibold text-white shadow-lg shadow-laranja-500/30 transition hover:bg-laranja-600"
              >
                <Sparkles className="size-5" /> Explorar a vitrine
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/sobre" className="inline-flex h-12 items-center rounded-xl px-5 font-semibold text-primaria transition hover:bg-superficie-2">
                Sobre a mostra
              </Link>
            </motion.div>

            {edicao?.data_inicio && (
              <p className="mt-6 flex items-center gap-2 text-sm text-suave">
                <CalendarDays className="size-4 text-laranja-500" />
                {formatarData(edicao.data_inicio)} a {formatarData(edicao.data_fim)} · {edicao.local}
              </p>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-[340px] sm:h-[440px] lg:h-[540px]"
          >
            <Scene3D className="absolute inset-0" />
            <motion.div
              className="vidro absolute bottom-28 -left-2 hidden rounded-2xl px-4 py-3 shadow-elevada sm:block"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-xs text-suave">Trabalhos publicados</p>
              <p className="font-display text-2xl font-extrabold text-primaria">{stats?.totalPublicados ?? '—'}</p>
            </motion.div>
            <motion.div
              className="vidro absolute top-4 -right-2 hidden rounded-2xl px-4 py-3 shadow-elevada sm:block"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p className="text-xs text-suave">Áreas do conhecimento</p>
              <p className="font-display text-2xl font-extrabold text-laranja-600 dark:text-laranja-400">{stats?.totalAreas ?? '—'}</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {erro && !dados && (
        <div className="container-app">
          <EmptyState
            titulo="Não foi possível carregar a vitrine"
            descricao={erro}
            acao={<Button onClick={recarregar}>Tentar novamente</Button>}
          />
        </div>
      )}

      {/* Estatísticas (RF03) */}
      <section className="container-app" aria-label="Números da mostra">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {carregando && !stats ? (
            Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
          ) : stats ? (
            <>
              <StatCard rotulo="Trabalhos publicados" valor={stats.totalPublicados} icone={<FolderKanban className="size-6" />} />
              <StatCard rotulo="Nesta edição" valor={stats.totalEdicao} icone={<GraduationCap className="size-6" />} tom="laranja" />
              <StatCard rotulo="Autores participantes" valor={stats.totalAutores} icone={<Users className="size-6" />} tom="verde" />
              <StatCard rotulo="Instituições" valor={stats.totalInstituicoes} icone={<Building2 className="size-6" />} tom="roxo" />
            </>
          ) : null}
        </div>
      </section>

      {/* Áreas do conhecimento (RF04) */}
      <section className="container-app py-20 md:py-24">
        <SectionHeading
          etiqueta="Áreas do conhecimento"
          titulo="Explore por área"
          descricao={edicao ? `Quantidade de trabalhos publicados em cada área na ${edicao.nome}.` : undefined}
          acao={
            <Link to="/vitrine" className="inline-flex items-center gap-1 font-semibold text-primaria hover:underline">
              Ver todos <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {carregando && !dados
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)
            : dados?.areas.map((area, i) => (
                <Reveal key={area.id} atraso={i * 0.06}>
                  <AreaCard area={area} para={`/vitrine?area=${area.slug}${edicao ? `&edicao=${edicao.slug}` : ''}`} />
                </Reveal>
              ))}
        </div>
      </section>

      {/* Destaques (RF06) */}
      <section className="relative py-20 md:py-24">
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-senac-50/70 to-transparent dark:via-senac-950/40" />
        <div className="container-app">
          <SectionHeading
            etiqueta="Destaques"
            titulo="Projetos em evidência"
            descricao="Trabalhos selecionados pela organização da mostra."
            acao={
              <Link to="/vitrine?destaque=true" className="inline-flex items-center gap-1 font-semibold text-primaria hover:underline">
                Todos os destaques <ArrowRight className="size-4" />
              </Link>
            }
          />
          <TrabalhoGrid trabalhos={dados?.destaques ?? []} carregando={carregando} />
        </div>
      </section>

      {/* Objetivos (RF02) */}
      <section className="container-app py-20 md:py-24">
        <SectionHeading
          centralizado
          etiqueta="Sobre a mostra"
          titulo="Por que uma vitrine digital?"
          descricao="A Mostra de Projetos Acadêmicos apresenta à sociedade a produção de estudantes e professores, conectando sala de aula, mercado e comunidade."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {OBJETIVOS.map(({ icone: Icone, titulo, texto }, i) => (
            <Reveal key={titulo} atraso={i * 0.1}>
              <motion.div whileHover={{ y: -6 }} className="card group h-full p-7">
                <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-senac-50 text-senac-700 transition-colors group-hover:bg-senac-700 group-hover:text-white dark:bg-senac-500/10 dark:text-senac-300">
                  <Icone className="size-6" />
                </span>
                <h3 className="text-xl font-bold">{titulo}</h3>
                <p className="mt-2 text-suave">{texto}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Recentes + chamada final */}
      {!!dados?.recentes.length && (
        <section className="container-app pb-8">
          <SectionHeading etiqueta="Novidades" titulo="Publicados recentemente" />
          <TrabalhoGrid trabalhos={dados.recentes} colunas={4} />
        </section>
      )}

      <section className="container-app pt-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-senac-700 via-senac-800 to-senac-950 px-8 py-14 text-white md:px-14">
            <motion.div
              aria-hidden
              className="absolute -top-20 -right-20 size-72 rounded-full bg-laranja-500/30 blur-3xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 7, repeat: Infinity }}
            />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-extrabold md:text-4xl">Conheça as edições anteriores</h2>
                <p className="mt-2 max-w-xl text-senac-100">
                  Todas as edições da mostra continuam disponíveis para consulta, com seus trabalhos e materiais.
                </p>
              </div>
              <Link
                to="/edicoes"
                className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-senac-800 shadow-lg transition hover:bg-laranja-50"
              >
                Ver edições <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
