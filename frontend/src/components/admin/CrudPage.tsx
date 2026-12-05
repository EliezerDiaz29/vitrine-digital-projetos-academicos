/** Base de todos os cadastros simples do painel. */
import { Atalho } from './Atalho'
import { useMemo, useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from './AdminPageHeader'
import { DataTable, type Coluna } from './DataTable'
import { RowActions, type Acao } from './RowActions'
import { acaoEditar, acaoExcluir } from './acoes'
import { Button, ConfirmDialog, EmptyState, Input, Modal, Pagination, SearchInput, Select, Switch, Textarea } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, type Regras } from '@/hooks/useForm'
import { errosDeCampo, mensagemDeErro } from '@/services/api'
import type { Colecao } from '@/types'
import { pluralizar } from '@/utils/formatters'

// Valores do formulário indexados pelo nome do campo.
type Valores = Record<string, unknown>

/** Contrato mínimo de um cliente REST usado pela página (ver recursoRest em adminService). */
export interface ClienteCrud<T> {
  listar(params: Record<string, string | number | boolean | undefined>): Promise<Colecao<T>>
  criar(payload: never): Promise<T>
  atualizar(id: number, payload: never): Promise<T>
  remover(id: number): Promise<void>
}

// Descrição de um campo do formulário.
export interface CampoForm {
  nome: string
  rotulo: string
  tipo?: 'text' | 'email' | 'number' | 'url' | 'date' | 'password' | 'textarea' | 'select' | 'color' | 'switch'
  opcoes?: { valor: string | number; rotulo: string }[]
  obrigatorio?: boolean
  placeholder?: string
  ajuda?: string
  descricao?: string
  /** Ocupa as duas colunas do formulário. */
  largo?: boolean
}

// Configuração completa de uma página de cadastro.
export interface CrudPageProps<T extends { id: number }> {
  titulo: string
  descricao?: string
  singular: string
  plural: string
  feminino?: boolean
  recurso: ClienteCrud<T>
  colunas: Coluna<T>[]
  campos: CampoForm[]
  regras?: Regras<Valores>
  valoresIniciais: Valores
  /** Converte um registro para os valores do formulário (edição). */
  paraFormulario?: (item: T) => Valores
  /** Converte os valores do formulário para o corpo enviado à API. */
  paraPayload?: (valores: Valores, item: T | null) => Valores
  podeEscrever?: boolean
  acoesExtras?: (item: T) => Acao[]
  filtrosExtras?: ReactNode
  parametros?: Record<string, string | number | undefined>
  mensagemExclusao?: (item: T) => string
  rotuloItem: (item: T) => string
  /** Conteúdo adicional exibido abaixo da tabela (ex.: modais específicos). */
  children?: ReactNode
  aoMudar?: () => void
}

// A API espera nulo no lugar de texto vazio.
const vazioParaNull = (valores: Valores) =>
  Object.fromEntries(Object.entries(valores).map(([k, v]) => [k, v === '' ? null : v]))

/**
 * Página CRUD genérica e configurável: busca, paginação, tabela, formulário em modal
 * (gerado a partir de "campos"), validação, exclusão com confirmação e permissões.
 */
export function CrudPage<T extends { id: number }>(props: CrudPageProps<T>) {
  const {
    titulo,
    descricao,
    singular,
    plural,
    feminino = false,
    recurso,
    colunas,
    campos,
    regras = {},
    valoresIniciais,
    paraFormulario,
    paraPayload = vazioParaNull,
    podeEscrever = true,
    acoesExtras,
    filtrosExtras,
    parametros = {},
    mensagemExclusao,
    rotuloItem,
    children,
    aoMudar,
  } = props

  useDocumentTitle(titulo)
  // Estado da pesquisa, paginação, modal e exclusão.
  const [busca, setBusca] = useState('')
  const q = useDebounce(busca)
  const [pagina, setPagina] = useState(1)
  const [editando, setEditando] = useState<T | null>(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [excluindo, setExcluindo] = useState<T | null>(null)
  const [salvando, setSalvando] = useState(false)
  const form = useForm<Valores>(valoresIniciais, regras)

  const chaveParametros = JSON.stringify(parametros)
  // Volta para a primeira página quando a busca ou os filtros mudam.
  const chaveFiltros = q + chaveParametros
  const [filtrosAnteriores, setFiltrosAnteriores] = useState(chaveFiltros)
  if (filtrosAnteriores !== chaveFiltros) {
    setFiltrosAnteriores(chaveFiltros)
    setPagina(1)
  }

  // Recarrega a lista quando a pesquisa, a página ou os filtros mudam.
  const { dados, carregando, recarregar } = useAsync(() => recurso.listar({ q, page: pagina, limit: 20, ...parametros }), [q, pagina, chaveParametros])

  // Concordância dos textos conforme o gênero do item.
  const novo = feminino ? 'Nova' : 'Novo'
  const artigo = feminino ? 'a' : 'o'

  // Abre o modal vazio (cadastro) ou preenchido (edição).
  const abrir = (item: T | null) => {
    setEditando(item)
    form.redefinir(item ? (paraFormulario?.(item) ?? { ...valoresIniciais, ...(item as Valores) }) : valoresIniciais)
    setModalAberto(true)
  }

  // Valida, envia à API e mostra os erros por campo.
  const salvar = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!form.validarTudo()) return
    setSalvando(true)
    try {
      const payload = paraPayload(form.valores, editando) as never
      if (editando) await recurso.atualizar(editando.id, payload)
      else await recurso.criar(payload)
      toast.success(`${singular} ${editando ? `atualizad${artigo}` : `cadastrad${artigo}`} com sucesso.`)
      setModalAberto(false)
      recarregar()
      aoMudar?.()
    } catch (erro) {
      form.setErros(errosDeCampo(erro))
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  // Exclui o item confirmado.
  const excluir = async () => {
    if (!excluindo) return
    setSalvando(true)
    try {
      await recurso.remover(excluindo.id)
      toast.success(`${singular} excluíd${artigo}.`)
      setExcluindo(null)
      recarregar()
      aoMudar?.()
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
      setExcluindo(null)
    } finally {
      setSalvando(false)
    }
  }

  // Acrescenta a coluna de ações às colunas configuradas.
  const todasColunas = useMemo<Coluna<T>[]>(() => {
    const acoes = (item: T): Acao[] => [...(acoesExtras?.(item) ?? []), ...(podeEscrever ? [acaoEditar(() => abrir(item)), acaoExcluir(() => setExcluindo(item))] : [])]
    return [...colunas, { chave: '__acoes', titulo: '', className: 'w-px', render: (item) => <RowActions acoes={acoes(item)} /> }]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colunas, podeEscrever, acoesExtras])

  // Escolhe o controle de formulário conforme o tipo do campo.
  const renderCampo = (c: CampoForm) => {
    const props = { label: c.rotulo, obrigatorio: c.obrigatorio, placeholder: c.placeholder, ajuda: c.ajuda }
    const comum = form.campo(c.nome)
    switch (c.tipo) {
      // Texto longo.
      case 'textarea':
        return <Textarea {...props} {...comum} rows={4} />
      // Lista de opções.
      case 'select':
        return (
          <Select {...props} {...comum} value={String(form.valores[c.nome] ?? '')}>
            <option value="">{c.obrigatorio ? 'Selecione…' : 'Não informado'}</option>
            {c.opcoes?.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.rotulo}
              </option>
            ))}
          </Select>
        )
      // Liga e desliga.
      case 'switch':
        return <Switch rotulo={c.rotulo} descricao={c.descricao} ativo={!!form.valores[c.nome]} aoMudar={(v) => form.definir(c.nome, v)} />
      // Seletor de cor com o código ao lado.
      case 'color':
        return (
          <div>
            <span className="rotulo">{c.rotulo}</span>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={String(form.valores[c.nome] || '#004a8d')}
                onChange={(e) => form.definir(c.nome, e.target.value)}
                className="h-11 w-16 cursor-pointer rounded-md border border-borda bg-superficie p-1"
                aria-label={c.rotulo}
              />
              <Input {...comum} aria-label={`${c.rotulo} (hexadecimal)`} />
            </div>
          </div>
        )
      // Campos de linha única.
      default:
        return <Input {...props} {...comum} type={c.tipo ?? 'text'} value={String(form.valores[c.nome] ?? '')} />
    }
  }

  return (
    <>
      <AdminPageHeader
        titulo={titulo}
        descricao={dados ? `${pluralizar(dados.meta.total, singular.toLowerCase(), plural.toLowerCase())}${descricao ? `, ${descricao}` : ''}` : descricao}
        acoes={
          podeEscrever && (
            <Button icone={<Plus className="size-4" />} onClick={() => abrir(null)}>
              {novo} {singular.toLowerCase()}
            </Button>
          )
        }
      />

      {/* Pesquisa e filtros. */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row">
        <SearchInput dica={<Atalho tecla="K" />} aria-keyshortcuts="Control+K" valor={busca} aoMudar={setBusca} className="flex-1" placeholder={`Pesquisar ${plural.toLowerCase()}…`} aria-label={`Pesquisar ${plural.toLowerCase()}`} />
        {filtrosExtras}
      </div>

      {/* Tabela de resultados. */}
      <DataTable
        rotuloAcessivel={`Lista de ${plural.toLowerCase()}`}
        colunas={todasColunas}
        dados={dados?.data ?? []}
        chave={(i) => i.id}
        carregando={carregando}
        vazio={
          <EmptyState
            titulo={`Nenhum${feminino ? 'a' : ''} ${singular.toLowerCase()} encontrad${artigo}`}
            descricao={busca ? 'Tente outro termo de pesquisa.' : undefined}
            acao={podeEscrever && !busca && <Button onClick={() => abrir(null)}>{novo} {singular.toLowerCase()}</Button>}
          />
        }
      />

      {dados && (
        <div className="mt-6">
          <Pagination pagina={dados.meta.page} totalPaginas={dados.meta.totalPages} aoMudar={setPagina} />
        </div>
      )}

      {/* Formulário de cadastro e edição. */}
      <Modal
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editando ? `Editar ${singular.toLowerCase()}` : `${novo} ${singular.toLowerCase()}`}
        largura="lg"
        rodape={
          <>
            <Button variante="contorno" onClick={() => setModalAberto(false)}>
              Cancelar
            </Button>
            <Button onClick={() => salvar()} carregando={salvando}>
              {editando ? 'Salvar alterações' : 'Cadastrar'}
            </Button>
          </>
        }
      >
        <form onSubmit={salvar} noValidate className="grid gap-4 sm:grid-cols-2">
          {campos.map((c) => (
            <div key={c.nome} className={c.largo || c.tipo === 'textarea' || c.tipo === 'switch' ? 'sm:col-span-2' : ''}>
              {renderCampo(c)}
            </div>
          ))}
          {/* Botão invisível que permite enviar com Enter. */}
          <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
        </form>
      </Modal>

      {/* Confirmação de exclusão. */}
      <ConfirmDialog
        aberto={!!excluindo}
        titulo={`Excluir ${singular.toLowerCase()}?`}
        mensagem={excluindo ? (mensagemExclusao?.(excluindo) ?? `"${rotuloItem(excluindo)}" será excluíd${artigo} permanentemente.`) : ''}
        textoConfirmar="Excluir"
        carregando={salvando}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={excluir}
      />

      {children}
    </>
  )
}
