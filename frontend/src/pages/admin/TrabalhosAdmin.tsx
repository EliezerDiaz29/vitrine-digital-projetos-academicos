/** Listagem dos trabalhos no painel, com filtros e ações rápidas. */
import { Atalho } from '@/components/admin/Atalho'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Plus, Star } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable, type Coluna } from '@/components/admin/DataTable'
import { RowActions } from '@/components/admin/RowActions'
import { acaoEditar, acaoExcluir } from '@/components/admin/acoes'
import { Badge, Button, ConfirmDialog, EmptyState, Pagination, SearchInput } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFiltrosUrl } from '@/hooks/useFiltrosUrl'
import { adminService } from '@/services/adminService'
import { publicService } from '@/services/publicService'
import { mensagemDeErro } from '@/services/api'
import type { FiltrosTrabalhos, Situacao, TrabalhoCard } from '@/types'
import { formatarNumero, pluralizar } from '@/utils/formatters'

// Situações e suas cores.
const SITUACOES: { valor: Situacao; rotulo: string }[] = [
  { valor: 'publicado', rotulo: 'Publicado' },
  { valor: 'rascunho', rotulo: 'Rascunho' },
  { valor: 'arquivado', rotulo: 'Arquivado' },
]

const CORES_SITUACAO: Record<Situacao, string> = {
  publicado: 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  rascunho: 'border-borda bg-superficie-2 text-suave',
  arquivado: 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300',
}

/** Gerenciamento de trabalhos: lista, filtros, publicação/arquivamento e exclusão (RF32-RF35). */
// Filtros ficam na URL para poder voltar à mesma busca.
export default function TrabalhosAdmin() {
  useDocumentTitle('Trabalhos')
  const navigate = useNavigate()
  const { temPapel } = useAuth()
  const { filtros, atualizar } = useFiltrosUrl(['q', 'situacao', 'area', 'edicao', 'page'] as const)
  // Pesquisa com pequeno atraso e estado da exclusão.
  const [busca, setBusca] = useState(filtros.q)
  const buscaAtrasada = useDebounce(busca)
  const [excluindo, setExcluindo] = useState<TrabalhoCard | null>(null)
  const [processando, setProcessando] = useState(false)

  // Envia o texto pesquisado para a URL.
  useEffect(() => {
    if (buscaAtrasada !== filtros.q) atualizar({ q: buscaAtrasada })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaAtrasada])

  // Consulta à API e opções dos filtros.
  const consulta = { ...filtros, page: Number(filtros.page) || 1, limit: 10 } as FiltrosTrabalhos
  const { dados, carregando, setDados, recarregar } = useAsync(() => adminService.trabalhos.listar(consulta), [JSON.stringify(consulta)])
  const apoio = useAsync(() => Promise.all([publicService.areas(), adminService.edicoes.listar()]), [])
  const [areas, edicoes] = apoio.dados ?? [[], null]

  // Altera uma linha localmente, sem recarregar a lista.
  const atualizarLinha = (id: number, campos: Partial<TrabalhoCard>) =>
    setDados((atual) => (atual ? { ...atual, data: atual.data.map((t) => (t.id === id ? { ...t, ...campos } : t)) } : atual))

  // Atualização parcial via PATCH (situação e destaque) com atualização otimista.
  // Muda situação ou destaque na hora e desfaz se a API falhar.
  const alterar = async (t: TrabalhoCard, campos: { situacao?: Situacao; destaque?: boolean }) => {
    const anterior = { situacao: t.situacao, destaque: t.destaque }
    atualizarLinha(t.id, campos)
    try {
      await adminService.trabalhos.atualizarParcial(t.id, campos)
      if (campos.situacao) toast.success(`"${t.titulo}" agora está ${campos.situacao}.`)
      else toast.success(campos.destaque ? 'Marcado como destaque.' : 'Removido dos destaques.')
    } catch (erro) {
      atualizarLinha(t.id, anterior)
      toast.error(mensagemDeErro(erro))
    }
  }

  // Exclui o trabalho confirmado.
  const excluir = async () => {
    if (!excluindo) return
    setProcessando(true)
    try {
      await adminService.trabalhos.remover(excluindo.id)
      toast.success('Trabalho excluído.')
      setExcluindo(null)
      recarregar()
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setProcessando(false)
    }
  }

  // Definição das colunas da tabela.
  const colunas: Coluna<TrabalhoCard>[] = [
    {
      chave: 'titulo',
      titulo: 'Trabalho',
      render: (t) => (
        <div className="flex min-w-64 items-center gap-3">
          {t.capa ? (
            <img src={t.capa.miniatura_url} alt="" className="h-11 w-16 shrink-0 rounded-sm object-cover" />
          ) : (
            <span className="h-11 w-16 shrink-0 rounded-lg" style={{ backgroundColor: t.area.cor }} />
          )}
          <div className="min-w-0">
            <Link to={`/admin/trabalhos/${t.id}/editar`} className="line-clamp-1 font-semibold hover:text-primaria">
              {t.titulo}
            </Link>
            <p className="line-clamp-1 text-xs text-suave">
              {t.edicao.nome}, {t.autores.map((a) => a.nome).join(', ')}
            </p>
          </div>
        </div>
      ),
    },
    { chave: 'area', titulo: 'Área', ocultarNoCelular: true, render: (t) => <Badge cor={t.area.cor} className="whitespace-nowrap">{t.area.nome}</Badge> },
    {
      chave: 'situacao',
      titulo: 'Situação',
      render: (t) => (
        <select
          value={t.situacao}
          onChange={(e) => alterar(t, { situacao: e.target.value as Situacao })}
          aria-label={`Situação de ${t.titulo}`}
          className={`h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold focus:ring-4 focus:ring-senac-500/15 focus:outline-none ${CORES_SITUACAO[t.situacao]}`}
        >
          {SITUACOES.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.rotulo}
            </option>
          ))}
        </select>
      ),
    },
    {
      chave: 'destaque',
      titulo: 'Destaque',
      ocultarNoCelular: true,
      className: 'text-center',
      render: (t) => (
        <button
          type="button"
          onClick={() => alterar(t, { destaque: !t.destaque })}
          aria-pressed={t.destaque}
          aria-label={t.destaque ? 'Remover destaque' : 'Marcar como destaque'}
          className="rounded-lg p-1.5 transition hover:bg-superficie-2"
        >
          <Star className={`size-5 transition ${t.destaque ? 'fill-laranja-500 text-laranja-500' : 'text-suave'}`} />
        </button>
      ),
    },
    { chave: 'views', titulo: 'Views', ocultarNoCelular: true, render: (t) => <span className="tabular-nums text-suave">{formatarNumero(t.visualizacoes)}</span> },
    {
      chave: 'acoes',
      titulo: '',
      render: (t) => (
        <RowActions
          acoes={[
            ...(t.situacao === 'publicado' ? [{ rotulo: 'Ver na vitrine', icone: <Eye className="size-4" />, para: `/trabalhos/${t.slug}`, externo: true }] : []),
            acaoEditar(() => navigate(`/admin/trabalhos/${t.id}/editar`)),
            ...(temPapel('admin') ? [acaoExcluir(() => setExcluindo(t))] : []),
          ]}
        />
      ),
    },
  ]

  return (
    <>
      {/* Título e botão de novo trabalho. */}
      <AdminPageHeader
        titulo="Trabalhos"
        descricao={dados ? pluralizar(dados.meta.total, 'trabalho cadastrado', 'trabalhos cadastrados') : 'Gerencie os trabalhos da vitrine.'}
        acoes={
          <Link to="/admin/trabalhos/novo">
            <Button icone={<Plus className="size-4" />} aria-keyshortcuts="Control+I">
              Novo trabalho <Atalho tecla="I" />
            </Button>
          </Link>
        }
      />

      {/* Pesquisa e filtros. */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
        <SearchInput dica={<Atalho tecla="K" />} aria-keyshortcuts="Control+K" valor={busca} aoMudar={setBusca} className="flex-1" placeholder="Pesquisar por título, autor, palavra-chave…" aria-label="Pesquisar trabalhos" />
        <div className="grid grid-cols-3 gap-3 lg:flex">
          <select value={filtros.situacao} onChange={(e) => atualizar({ situacao: e.target.value })} className="campo h-11 lg:w-40" aria-label="Filtrar por situação">
            <option value="">Todas situações</option>
            {SITUACOES.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.rotulo}
              </option>
            ))}
          </select>
          <select value={filtros.area} onChange={(e) => atualizar({ area: e.target.value })} className="campo h-11 lg:w-48" aria-label="Filtrar por área">
            <option value="">Todas as áreas</option>
            {areas.map((a) => (
              <option key={a.id} value={a.slug}>
                {a.nome}
              </option>
            ))}
          </select>
          <select value={filtros.edicao} onChange={(e) => atualizar({ edicao: e.target.value })} className="campo h-11 lg:w-48" aria-label="Filtrar por edição">
            <option value="">Todas as edições</option>
            {edicoes?.data.map((e) => (
              <option key={e.id} value={e.slug}>
                {e.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resultados. */}
      <DataTable
        rotuloAcessivel="Lista de trabalhos"
        colunas={colunas}
        dados={dados?.data ?? []}
        chave={(t) => t.id}
        carregando={carregando}
        vazio={
          <EmptyState
            titulo="Nenhum trabalho encontrado"
            descricao="Ajuste os filtros ou cadastre um novo trabalho."
            acao={
              <Link to="/admin/trabalhos/novo">
                <Button icone={<Plus className="size-4" />} aria-keyshortcuts="Control+I">
              Novo trabalho <Atalho tecla="I" />
            </Button>
              </Link>
            }
          />
        }
      />

      {dados && (
        <div className="mt-6">
          <Pagination pagina={dados.meta.page} totalPaginas={dados.meta.totalPages} aoMudar={(page) => atualizar({ page }, { manterPagina: true })} />
        </div>
      )}

      {/* Confirmação de exclusão. */}
      <ConfirmDialog
        aberto={!!excluindo}
        titulo="Excluir trabalho?"
        mensagem={`"${excluindo?.titulo}" será excluído permanentemente, junto com autores vinculados, imagens, documentos e links. Esta ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        carregando={processando}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={excluir}
      />
    </>
  )
}
