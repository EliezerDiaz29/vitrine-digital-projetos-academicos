/** Vitrine pública: pesquisa, filtros e listagem dos trabalhos (RF08 a RF18). */
import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { EdicaoSelector } from '@/components/vitrine/EdicaoSelector'
import { FiltrosAtivos, type FiltroAtivo } from '@/components/vitrine/FiltrosAtivos'
import { SeletorAutores } from '@/components/vitrine/SeletorAutores'
import { AreaIcon, Badge, Button, ChipTabs, EmptyState, Input, Pagination, SearchInput, Select } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useCampoAtrasado } from '@/hooks/useCampoAtrasado'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFiltrosUrl } from '@/hooks/useFiltrosUrl'
import { publicService } from '@/services/publicService'
import type { FiltrosTrabalhos } from '@/types'
import { pluralizar } from '@/utils/formatters'
import { lerIds } from '@/utils/texto'

// Filtros guardados na URL.
const CHAVES = ['q', 'area', 'edicao', 'autor', 'autores', 'instituicao', 'curso', 'palavra', 'ano', 'ordenar', 'destaque', 'page'] as const

// Nomes exibidos nas etiquetas dos filtros.
const ROTULOS: Record<string, string> = {
  autor: 'Autor',
  instituicao: 'Instituição',
  curso: 'Curso',
  palavra: 'Palavra-chave',
  ano: 'Ano',
  q: 'Busca',
  destaque: 'Somente destaques',
}

// A URL é a fonte da verdade, então a pesquisa pode ser compartilhada.
export default function Vitrine() {
  useDocumentTitle('Vitrine de Trabalhos')
  const { filtros, atualizar, limpar } = useFiltrosUrl(CHAVES)
  // Campos de texto: pesquisam sozinhos enquanto a pessoa digita (RF16).
  const [busca, setBusca] = useCampoAtrasado(filtros.q, (q) => atualizar({ q }))
  const [autor, setAutor] = useCampoAtrasado(filtros.autor, (valor) => atualizar({ autor: valor }))
  const [palavra, setPalavra] = useCampoAtrasado(filtros.palavra, (valor) => atualizar({ palavra: valor }))
  const [painelAberto, setPainelAberto] = useState(() =>
    Boolean(filtros.autor || filtros.autores || filtros.instituicao || filtros.curso || filtros.palavra || filtros.ano),
  )
  const topoResultados = useRef<HTMLDivElement>(null)
  const autorIds = lerIds(filtros.autores)

  // Dados de apoio: edições, áreas e opções.
  const apoio = useAsync(() => Promise.all([publicService.edicoes(), publicService.areas(), publicService.filtros()]), [])
  const [edicoesResp, areas, opcoes] = apoio.dados ?? [null, [], null]

  // Monta a consulta e busca os trabalhos a cada mudança.
  const consulta: FiltrosTrabalhos = useMemo(
    () => ({ ...filtros, page: Number(filtros.page) || 1, limit: 12 }) as FiltrosTrabalhos,
    [filtros],
  )
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.trabalhos(consulta), [consulta])

  const autoresResp = useAsync(() => publicService.autores(), [])
  const autores = autoresResp.dados ?? []

  // Edição em foco e contagem de trabalhos por área.
  const edicaoSelecionada = edicoesResp?.data.find((e) => e.slug === filtros.edicao)
  const contagem = dados?.meta.contagemPorArea ?? {}
  const totalSemArea = Object.values(contagem).reduce((a, b) => a + b, 0)

  // Aba "Todas" seguida de uma aba por área.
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

  /** Grava a seleção de autores e descarta o texto que serviu para encontrá-los. */
  const selecionarAutores = (ids: number[]) => {
    setAutor('')
    atualizar({ autores: ids.join(','), autor: '' })
  }

  // Etiquetas dos filtros de texto e seleção, mostrando nomes no lugar de ids.
  const filtrosSimples: FiltroAtivo[] = (['q', 'autor', 'instituicao', 'curso', 'palavra', 'ano', 'destaque'] as const)
    .filter((c) => filtros[c])
    .map((c) => {
      let valor = filtros[c]
      if (c === 'instituicao') valor = opcoes?.instituicoes.find((i) => String(i.id) === valor)?.nome ?? valor
      if (c === 'curso') valor = opcoes?.cursos.find((i) => String(i.id) === valor)?.nome ?? valor
      return { chave: c, rotulo: c === 'destaque' ? ROTULOS[c] : `${ROTULOS[c]}: ${valor}` }
    })

  // Uma etiqueta por autor escolhido, seguida dos demais filtros.
  const ativos: FiltroAtivo[] = [
    ...autorIds.map((id) => ({ chave: `autor-id:${id}`, rotulo: `Autor: ${autores.find((a) => a.id === id)?.nome ?? id}` })),
    ...filtrosSimples,
  ]

  const temFiltros = ativos.length > 0 || !!filtros.area || !!filtros.edicao || !!filtros.ordenar
  // Considera também o texto que ainda não chegou à URL.
  const podeLimpar = temFiltros || !!(busca || autor || palavra)

  /** Zera os campos de texto e todos os filtros da URL. */
  const limparTudo = () => {
    setBusca('')
    setAutor('')
    setPalavra('')
    limpar()
  }

  /** Remove um filtro a partir da respectiva etiqueta. */
  const removerFiltro = (chave: string) => {
    if (chave.startsWith('autor-id:')) return selecionarAutores(autorIds.filter((id) => `autor-id:${id}` !== chave))
    if (chave === 'q') setBusca('')
    if (chave === 'autor') setAutor('')
    if (chave === 'palavra') setPalavra('')
    atualizar({ [chave]: '' })
  }

  // Troca de página e volta ao início dos resultados.
  const mudarPagina = (page: number) => {
    atualizar({ page }, { manterPagina: true })
    topoResultados.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* Cabeçalho com a barra de pesquisa e os filtros. */}
      <PageHeader
        migalhas={[{ rotulo: 'Vitrine' }]}
        etiqueta={
          edicaoSelecionada ? (
            <Badge tom="laranja">
              {edicaoSelecionada.nome}
              {edicaoSelecionada.id === edicoesResp?.meta.atualId && ' (edição atual)'}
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
              <span className="sr-only sm:not-sr-only">Filtros</span>
            </Button>
            <Button
              variante="secundaria"
              className="h-11 shrink-0"
              onClick={limparTudo}
              disabled={!podeLimpar}
              icone={<RotateCcw className="size-4" aria-hidden />}
            >
              <span className="sr-only sm:not-sr-only">Limpar filtros</span>
            </Button>
          </div>
        </div>

        {/* Painel de filtros avançados. */}
        <AnimatePresence initial={false}>
          {painelAberto && (
            <motion.div
              id="filtros-avancados"
              initial={{ height: 0, opacity: 0 }}
              // O corte vale só durante a animação: aberto, as sugestões de autor ultrapassam o painel.
              animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
              exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div className="card mt-3 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
                <SeletorAutores autores={autores} selecionados={autorIds} texto={autor} aoDigitar={setAutor} aoMudarSelecao={selecionarAutores} />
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
                <Input label="Palavra-chave" placeholder="Ex.: iot" value={palavra} onChange={(e) => setPalavra(e.target.value)} />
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
        {/* Abas de áreas com a quantidade de trabalhos (RF09-RF11) */}
        {/* Áreas do conhecimento. */}
        <ChipTabs
          grupo="areas"
          rotuloAcessivel="Áreas do conhecimento"
          itens={abas}
          ativo={filtros.area}
          aoMudar={(area) => atualizar({ area })}
        />

        {/* Quantidade encontrada, etiquetas e ordenação. */}
        <div ref={topoResultados} className="mt-6 flex scroll-mt-24 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 id="titulo-resultados" className="text-lg font-bold" aria-live="polite">
              {dados ? pluralizar(dados.meta.total, 'trabalho encontrado', 'trabalhos encontrados') : 'Carregando…'}
            </h2>
            <FiltrosAtivos filtros={ativos} aoRemover={removerFiltro} />
          </div>
          <label className="flex items-center gap-2 text-sm text-suave">
            Ordenar por
            <select
              value={filtros.ordenar || 'recentes'}
              onChange={(e) => atualizar({ ordenar: e.target.value === 'recentes' ? '' : e.target.value })}
              className="h-10 cursor-pointer rounded-full border border-borda bg-superficie px-4 font-medium text-texto focus:ring-4 focus:ring-senac-500/15 focus:outline-none"
            >
              <option value="recentes">Mais recentes</option>
              <option value="populares">Mais vistos</option>
              <option value="titulo">Título (A-Z)</option>
              <option value="antigos">Mais antigos</option>
            </select>
          </label>
        </div>

        {/* Resultados ou mensagens de erro e de lista vazia. */}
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

        {/* Paginação. */}
        {dados && (
          <div className="mt-12">
            <Pagination pagina={dados.meta.page} totalPaginas={dados.meta.totalPages} aoMudar={mudarPagina} />
          </div>
        )}
      </section>
    </>
  )
}
