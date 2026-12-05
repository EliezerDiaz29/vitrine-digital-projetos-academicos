import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { EdicaoSelector } from '@/components/vitrine/EdicaoSelector'
import { FiltrosAtivos, type FiltroAtivo } from '@/components/vitrine/FiltrosAtivos'
import { AreaIcon, Badge, Button, ChipTabs, EmptyState, Input, Pagination, SearchInput, Select } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFiltrosUrl } from '@/hooks/useFiltrosUrl'
import { publicService } from '@/services/publicService'
import type { FiltrosTrabalhos } from '@/types'
import { pluralizar } from '@/utils/formatters'

const CHAVES = ['q', 'area', 'edicao', 'autor', 'instituicao', 'curso', 'palavra', 'ano', 'ordenar', 'destaque', 'page'] as const

const ROTULOS: Record<string, string> = {
  autor: 'Autor',
  instituicao: 'Instituição',
  curso: 'Curso',
  palavra: 'Palavra-chave',
  ano: 'Ano',
  q: 'Busca',
  destaque: 'Somente destaques',
}

export default function Vitrine() {
  useDocumentTitle('Vitrine de Trabalhos')
  const { filtros, atualizar, limpar } = useFiltrosUrl(CHAVES)
  const [busca, setBusca] = useState(filtros.q)
  const buscaAtrasada = useDebounce(busca, 400)
  const [painelAberto, setPainelAberto] = useState(() => Boolean(filtros.autor || filtros.instituicao || filtros.curso || filtros.palavra || filtros.ano))
  const topoResultados = useRef<HTMLDivElement>(null)

  // Pesquisa enquanto digita (RF16) — com debounce para não sobrecarregar a API.
  useEffect(() => {
    if (buscaAtrasada !== filtros.q) atualizar({ q: buscaAtrasada })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaAtrasada])

  // Mantém o campo coerente quando a URL muda externamente (ex.: "limpar filtros").
  const [qAnterior, setQAnterior] = useState(filtros.q)
  if (qAnterior !== filtros.q) {
    setQAnterior(filtros.q)
    if (filtros.q !== buscaAtrasada) setBusca(filtros.q)
  }

  const apoio = useAsync(() => Promise.all([publicService.edicoes(), publicService.areas(), publicService.filtros()]), [])
  const [edicoesResp, areas, opcoes] = apoio.dados ?? [null, [], null]

  const consulta: FiltrosTrabalhos = useMemo(
    () => ({ ...filtros, page: Number(filtros.page) || 1, limit: 12 }) as FiltrosTrabalhos,
    [filtros],
  )
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.trabalhos(consulta), [consulta])

  const edicaoSelecionada = edicoesResp?.data.find((e) => e.slug === filtros.edicao)
  const contagem = dados?.meta.contagemPorArea ?? {}
  const totalSemArea = Object.values(contagem).reduce((a, b) => a + b, 0)

  const abas = [
    { valor: '', rotulo: 'Todas', contagem: totalSemArea, icone: <LayoutGrid className="size-4" /> },
    ...areas.map((a) => ({
      valor: a.slug,
      rotulo: a.nome,
      contagem: contagem[a.id] ?? 0,
      cor: a.cor,
      icone: <AreaIcon nome={a.icone} className="size-4" />,
    })),
  ]

  const ativos: FiltroAtivo[] = (['q', 'autor', 'instituicao', 'curso', 'palavra', 'ano', 'destaque'] as const)
    .filter((c) => filtros[c])
    .map((c) => {
      let valor = filtros[c]
      if (c === 'instituicao') valor = opcoes?.instituicoes.find((i) => String(i.id) === valor)?.nome ?? valor
      if (c === 'curso') valor = opcoes?.cursos.find((i) => String(i.id) === valor)?.nome ?? valor
      return { chave: c, rotulo: c === 'destaque' ? ROTULOS[c] : `${ROTULOS[c]}: ${valor}` }
    })

  const temFiltros = ativos.length > 0 || !!filtros.area || !!filtros.edicao
  const limparTudo = () => {
    setBusca('')
    limpar()
  }

  const mudarPagina = (page: number) => {
    atualizar({ page }, { manterPagina: true })
    topoResultados.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <PageHeader
        migalhas={[{ rotulo: 'Vitrine' }]}
        etiqueta={
          edicaoSelecionada ? (
            <Badge tom="laranja">
              {edicaoSelecionada.nome}
              {edicaoSelecionada.id === edicoesResp?.meta.atualId && ' · edição atual'}
            </Badge>
          ) : (
            <Badge>Todas as edições</Badge>
          )
        }
        titulo="Vitrine de Trabalhos"
        subtitulo="Pesquise por título, autor, instituição ou palavra-chave e filtre por área do conhecimento e edição."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchInput
            valor={busca}
            aoMudar={setBusca}
            tamanho="lg"
            className="flex-1"
            placeholder="Pesquisar por título, autor, instituição, palavra-chave, curso…"
            aria-label="Pesquisar trabalhos"
          />
          <div className="flex gap-3">
            <div className="min-w-0 flex-1 sm:w-80 sm:flex-none">
              <EdicaoSelector
                edicoes={edicoesResp?.data ?? []}
                atualId={edicoesResp?.meta.atualId ?? null}
                valor={filtros.edicao}
                aoMudar={(edicao) => atualizar({ edicao })}
              />
            </div>
            <Button
              variante={painelAberto ? 'primaria' : 'contorno'}
              className="h-11 shrink-0"
              onClick={() => setPainelAberto((v) => !v)}
              aria-expanded={painelAberto}
              aria-controls="filtros-avancados"
              icone={<SlidersHorizontal className="size-4" />}
            >
              <span className="hidden sm:inline">Filtros</span>
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {painelAberto && (
            <motion.div
              id="filtros-avancados"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="card mt-3 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
                <Input
                  label="Autor"
                  placeholder="Nome do autor"
                  defaultValue={filtros.autor}
                  key={`autor-${filtros.autor}`}
                  onBlur={(e) => atualizar({ autor: e.target.value.trim() })}
                  onKeyDown={(e) => e.key === 'Enter' && atualizar({ autor: e.currentTarget.value.trim() })}
                />
                <Select label="Instituição" value={filtros.instituicao} onChange={(e) => atualizar({ instituicao: e.target.value })}>
                  <option value="">Todas</option>
                  {opcoes?.instituicoes.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nome}
                    </option>
                  ))}
                </Select>
                <Select label="Curso" value={filtros.curso} onChange={(e) => atualizar({ curso: e.target.value })}>
                  <option value="">Todos</option>
                  {opcoes?.cursos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Palavra-chave"
                  placeholder="Ex.: iot"
                  defaultValue={filtros.palavra}
                  key={`palavra-${filtros.palavra}`}
                  onBlur={(e) => atualizar({ palavra: e.target.value.trim() })}
                  onKeyDown={(e) => e.key === 'Enter' && atualizar({ palavra: e.currentTarget.value.trim() })}
                />
                <Select label="Ano" value={filtros.ano} onChange={(e) => atualizar({ ano: e.target.value })}>
                  <option value="">Todos</option>
                  {opcoes?.anos.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </Select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </PageHeader>

      <section className="container-app py-10" aria-labelledby="titulo-resultados">
        {/* Abas de áreas com a quantidade de trabalhos (RF09–RF11) */}
        <ChipTabs
          grupo="areas"
          rotuloAcessivel="Áreas do conhecimento"
          itens={abas}
          ativo={filtros.area}
          aoMudar={(area) => atualizar({ area })}
        />

        <div ref={topoResultados} className="mt-6 flex scroll-mt-24 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 id="titulo-resultados" className="text-lg font-bold" aria-live="polite">
              {dados ? pluralizar(dados.meta.total, 'trabalho encontrado', 'trabalhos encontrados') : 'Carregando…'}
            </h2>
            <FiltrosAtivos filtros={ativos} aoRemover={(chave) => {
              if (chave === 'q') setBusca('')
              atualizar({ [chave]: '' })
            }} aoLimpar={limparTudo} />
          </div>
          <label className="flex items-center gap-2 text-sm text-suave">
            Ordenar por
            <select
              value={filtros.ordenar || 'recentes'}
              onChange={(e) => atualizar({ ordenar: e.target.value === 'recentes' ? '' : e.target.value })}
              className="h-10 cursor-pointer rounded-xl border border-borda bg-superficie px-3 font-medium text-texto focus:ring-4 focus:ring-senac-500/15 focus:outline-none"
            >
              <option value="recentes">Mais recentes</option>
              <option value="populares">Mais vistos</option>
              <option value="titulo">Título (A–Z)</option>
              <option value="antigos">Mais antigos</option>
            </select>
          </label>
        </div>

        <div className="mt-8">
          {erro && !dados ? (
            <EmptyState titulo="Não foi possível carregar os trabalhos" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />
          ) : (
            <TrabalhoGrid
              trabalhos={dados?.data ?? []}
              carregando={carregando}
              vazio={
                <EmptyState
                  titulo="Nenhum trabalho encontrado"
                  descricao="Não encontramos trabalhos com os filtros selecionados. Tente outros termos ou remova alguns filtros."
                  acao={temFiltros && <Button onClick={limparTudo}>Limpar filtros e ver todos</Button>}
                />
              }
            />
          )}
        </div>

        {dados && (
          <div className="mt-12">
            <Pagination pagina={dados.meta.page} totalPaginas={dados.meta.totalPages} aoMudar={mudarPagina} />
          </div>
        )}
      </section>
    </>
  )
}
