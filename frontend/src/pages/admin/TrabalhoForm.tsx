/** Cadastro e edição de um trabalho acadêmico (RF33, RF34, RF39, RF40). */
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Archive, CircleCheck, FileText, Link2, PencilLine, Plus, Save, Tags, Trash2, UploadCloud, UserRound, Users } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { FormSection } from '@/components/admin/FormSection'
import { ArquivosManager } from '@/components/admin/ArquivosManager'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button, EmptyState, Input, Modal, MultiSelect, RadioCards, Select, Spinner, Switch, TagInput, Textarea } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useForm, validar } from '@/hooks/useForm'
import { adminService, type TrabalhoPayload } from '@/services/adminService'
import { errosDeCampo, mensagemDeErro } from '@/services/api'
import type { Arquivo, Situacao, TipoLink, TrabalhoDetalhe } from '@/types'

// Limites definidos pelas regras de negócio.
const ANO_ATUAL = new Date().getFullYear()
const MAX_AUTORES = 5 // RN04
const MAX_COLABORADORES = 3 // RN14

type Valores = {
  titulo: string
  resumo: string
  unidade_curricular: string
  ano: string
  situacao: Situacao
  destaque: boolean
  video_url: string
  edicao_id: string
  area_id: string
  subarea_id: string
  curso_id: string
  autores: number[]
  responsavel: string
  colaboradores: number[]
  palavras_chave: string[]
  links: { tipo: TipoLink; titulo: string; url: string }[]
}

// Valores de um trabalho novo.
const VAZIO: Valores = {
  titulo: '',
  resumo: '',
  unidade_curricular: '',
  ano: String(ANO_ATUAL),
  situacao: 'rascunho',
  destaque: false,
  video_url: '',
  edicao_id: '',
  area_id: '',
  subarea_id: '',
  curso_id: '',
  autores: [],
  responsavel: '',
  colaboradores: [],
  palavras_chave: [],
  links: [],
}

// Converte o trabalho vindo da API em valores do formulário.
function paraValores(t: TrabalhoDetalhe): Valores {
  return {
    titulo: t.titulo,
    resumo: t.resumo,
    unidade_curricular: t.unidade_curricular ?? '',
    ano: String(t.ano),
    situacao: t.situacao,
    destaque: t.destaque,
    video_url: t.video_url ?? '',
    edicao_id: String(t.edicao_id),
    area_id: String(t.area_id),
    subarea_id: t.subarea_id ? String(t.subarea_id) : '',
    curso_id: String(t.curso_id),
    autores: t.autores.map((a) => a.id),
    responsavel: String(t.orientadores.find((o) => o.tipo === 'responsavel')?.id ?? ''),
    colaboradores: t.orientadores.filter((o) => o.tipo !== 'responsavel').map((o) => o.id),
    palavras_chave: t.palavrasChave.map((p) => p.termo),
    links: t.links.map(({ tipo, titulo, url }) => ({ tipo, titulo, url })),
  }
}

// Validações feitas antes do envio.
const REGRAS = {
  titulo: [validar.obrigatorio('Informe o título.'), validar.minimo(5), validar.maximo(255)],
  resumo: [validar.obrigatorio('Informe o resumo.'), validar.minimo(20, 'O resumo deve ter ao menos 20 caracteres.')],
  ano: [validar.obrigatorio('Informe o ano.')],
  edicao_id: [validar.obrigatorio('Selecione a edição.')],
  area_id: [validar.obrigatorio('Selecione a área do conhecimento.')],
  curso_id: [validar.obrigatorio('Selecione o curso.')],
  autores: [validar.obrigatorio('Selecione pelo menos um autor.'), validar.maxItens(MAX_AUTORES, `No máximo ${MAX_AUTORES} autores.`)],
  responsavel: [validar.obrigatorio('Selecione o professor responsável.')],
  colaboradores: [validar.maxItens(MAX_COLABORADORES, `No máximo ${MAX_COLABORADORES} colaboradores.`)],
  video_url: [validar.url()],
}

/** Cadastro e edição de trabalhos (RF32, RF33, RF35, RF39, RF40). */
// Com "id" na URL o formulário edita; sem ele, cadastra.
export default function TrabalhoForm() {
  const { id } = useParams()
  const editando = !!id
  const navigate = useNavigate()
  useDocumentTitle(editando ? 'Editar trabalho' : 'Novo trabalho')

  // Estado do formulário, anexos e janelas auxiliares.
  const form = useForm<Valores>(VAZIO, REGRAS)
  const [carregado, setCarregado] = useState(!editando)
  const [salvando, setSalvando] = useState(false)
  const [arquivos, setArquivos] = useState<Arquivo[]>([])
  const [slug, setSlug] = useState('')
  const [modalAutor, setModalAutor] = useState(false)

  // Listas usadas nos campos de seleção.
  const apoio = useAsync(
    () =>
      Promise.all([
        adminService.edicoes.listar({ limit: 500 }),
        adminService.areas.listar({ limit: 500 }),
        adminService.cursos.listar({ limit: 500 }),
        adminService.autores.listar({ limit: 500 }),
        adminService.orientadores.listar({ limit: 500 }),
        adminService.palavrasChave.listar({ limit: 500 }),
      ]),
    [],
  )
  const [rEdicoes, rAreas, rCursos, rAutores, rOrientadores, rPalavras] = apoio.dados ?? []
  const edicoes = rEdicoes?.data
  const areas = rAreas?.data
  const cursos = rCursos?.data
  const autores = rAutores?.data
  const orientadores = rOrientadores?.data
  const palavras = rPalavras?.data

  // Trabalho em edição.
  const existente = useAsync(async () => (id ? adminService.trabalhos.obter(Number(id)) : null), [id])
  const t = existente.dados
  // Preenche o formulário uma única vez, quando os dados chegam.
  if (t && !carregado) {
    setCarregado(true)
    form.redefinir(paraValores(t))
    setArquivos([...t.imagens, ...t.documentos])
    setSlug(t.slug)
  }

  const v = form.valores
  // Opções que dependem da área escolhida e das pessoas cadastradas.
  const subareas = areas?.find((a) => String(a.id) === v.area_id)?.subareas ?? []

  const opcoesAutores = (autores ?? []).map((a) => ({ valor: a.id, rotulo: a.nome, detalhe: a.curso?.nome }))
  const opcoesOrientadores = (orientadores ?? []).map((o) => ({ valor: o.id, rotulo: o.nome, detalhe: o.instituicao?.sigla ?? undefined }))

  // Valida, monta o corpo e cria ou atualiza o trabalho.
  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.validarTudo()) {
      toast.error('Verifique os campos destacados.')
      return
    }
    // O professor responsável vem primeiro, seguido dos colaboradores.
    const payload: TrabalhoPayload = {
      titulo: v.titulo.trim(),
      resumo: v.resumo.trim(),
      unidade_curricular: v.unidade_curricular.trim() || undefined,
      ano: Number(v.ano),
      situacao: v.situacao,
      destaque: v.destaque,
      video_url: v.video_url.trim() || undefined,
      edicao_id: Number(v.edicao_id),
      area_id: Number(v.area_id),
      subarea_id: v.subarea_id ? Number(v.subarea_id) : null,
      curso_id: Number(v.curso_id),
      autores: v.autores,
      orientadores: [
        { id: Number(v.responsavel), tipo: 'responsavel' },
        ...v.colaboradores.filter((c) => c !== Number(v.responsavel)).map((c) => ({ id: c, tipo: 'colaborador' as const })),
      ],
      palavras_chave: v.palavras_chave,
      links: v.links.filter((l) => l.titulo.trim() && l.url.trim()),
    }

    setSalvando(true)
    try {
      if (editando) {
        const salvo = await adminService.trabalhos.atualizar(Number(id), payload)
        setSlug(salvo.slug)
        existente.setDados(salvo)
        toast.success('Trabalho atualizado com sucesso!')
      } else {
        const criado = await adminService.trabalhos.criar(payload)
        toast.success('Trabalho cadastrado! Agora você pode enviar imagens e documentos.')
        navigate(`/admin/trabalhos/${criado.id}/editar`, { replace: true })
      }
    } catch (erro) {
      // Leva os erros da API para os campos correspondentes.
      const campos = errosDeCampo(erro)
      if (campos.orientadores) campos.responsavel = campos.orientadores
      form.setErros(campos)
      toast.error(mensagemDeErro(erro, 'Não foi possível salvar o trabalho.'))
    } finally {
      setSalvando(false)
    }
  }

  // Altera um campo de um dos links.
  const definirLink = (i: number, campo: 'tipo' | 'titulo' | 'url', valor: string) =>
    form.definir('links', v.links.map((l, idx) => (idx === i ? { ...l, [campo]: valor } : l)))

  // Estados de erro e carregamento.
  if (editando && existente.status === 404) {
    return <EmptyState titulo="Trabalho não encontrado" acao={<Link to="/admin/trabalhos" className="font-semibold text-primaria">Voltar para a lista</Link>} />
  }
  if (!carregado || (apoio.carregando && !apoio.dados)) return <Spinner texto="Carregando formulário…" />

  return (
    <form onSubmit={salvar} noValidate>
      {/* Título e botões de salvar. */}
      <AdminPageHeader
        titulo={editando ? 'Editar trabalho' : 'Novo trabalho'}
        descricao={editando ? <span className="inline-flex items-center gap-2">Situação atual: <StatusBadge situacao={t?.situacao ?? v.situacao} /></span> : 'Preencha as informações do projeto. Campos com * são obrigatórios.'}
        acoes={
          <>
            <Link to="/admin/trabalhos">
              <Button variante="contorno">
                Voltar
              </Button>
            </Link>
            {editando && slug && v.situacao === 'publicado' && (
              <Link to={`/trabalhos/${slug}`} target="_blank">
                <Button variante="contorno">
                  Ver na vitrine
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* Conteúdo à esquerda e publicação à direita. */}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <div className="space-y-6">
          {/* Dados principais. */}
          <FormSection titulo="Informações básicas" icone={<FileText className="size-5" />}>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Input label="Título" obrigatorio {...form.campo('titulo')} />
              </div>
              <div className="md:col-span-2">
                <Textarea label="Resumo" obrigatorio rows={6} {...form.campo('resumo')} ajuda={`${v.resumo.length} caracteres`} />
              </div>
              <Select label="Edição" obrigatorio {...form.campo('edicao_id')}>
                <option value="">Selecione…</option>
                {edicoes?.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome} ({e.ano}){e.ativa ? ' - atual' : ''}
                  </option>
                ))}
              </Select>
              <Input label="Ano" type="number" min={2000} max={ANO_ATUAL + 1} obrigatorio {...form.campo('ano')} />
              <Select
                label="Área do conhecimento"
                obrigatorio
                {...form.campo('area_id')}
                onChange={(e) => {
                  form.definir('area_id', e.target.value)
                  form.definir('subarea_id', '')
                }}
              >
                <option value="">Selecione…</option>
                {areas?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
              </Select>
              <Select label="Subárea" {...form.campo('subarea_id')} disabled={!subareas.length}>
                <option value="">{v.area_id ? 'Nenhuma' : 'Selecione a área primeiro'}</option>
                {subareas.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
                  </option>
                ))}
              </Select>
              <Select label="Curso" obrigatorio {...form.campo('curso_id')} ajuda="A instituição é definida pelo curso.">
                <option value="">Selecione…</option>
                {cursos?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} - {c.instituicao?.sigla ?? c.instituicao?.nome}
                  </option>
                ))}
              </Select>
              <Input label="Unidade curricular" placeholder="Ex.: Projeto Integrador IV" {...form.campo('unidade_curricular')} />
            </div>
          </FormSection>

          {/* Pessoas envolvidas. */}
          <FormSection titulo="Autores e orientação" descricao="Até 5 autores, 1 professor responsável e até 3 colaboradores." icone={<Users className="size-5" />}>
            <div className="space-y-5">
              <MultiSelect
                rotulo="Autores"
                obrigatorio
                ordenado
                opcoes={opcoesAutores}
                selecionados={v.autores}
                aoMudar={(sel) => form.definir('autores', sel)}
                maximo={MAX_AUTORES}
                erro={form.erros.autores}
                ajuda="A ordem define como os nomes aparecem na vitrine."
                acaoExtra={
                  <button type="button" onClick={() => setModalAutor(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-primaria hover:underline">
                    <Plus className="size-3.5" /> Novo autor
                  </button>
                }
              />
              <div className="grid gap-5 md:grid-cols-2">
                <Select label="Professor responsável" obrigatorio {...form.campo('responsavel')}>
                  <option value="">Selecione…</option>
                  {orientadores?.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.nome}
                    </option>
                  ))}
                </Select>
                <MultiSelect
                  rotulo="Colaboradores"
                  opcoes={opcoesOrientadores.filter((o) => String(o.valor) !== v.responsavel)}
                  selecionados={v.colaboradores}
                  aoMudar={(sel) => form.definir('colaboradores', sel)}
                  maximo={MAX_COLABORADORES}
                  erro={form.erros.colaboradores}
                />
              </div>
            </div>
          </FormSection>

          {/* Materiais complementares. */}
          <FormSection titulo="Palavras-chave, vídeo e links" icone={<Tags className="size-5" />}>
            <div className="space-y-5">
              <TagInput rotulo="Palavras-chave" valores={v.palavras_chave} aoMudar={(p) => form.definir('palavras_chave', p)} sugestoes={palavras?.map((p) => p.termo)} />
              <Input label="Vídeo de apresentação (URL)" placeholder="https://www.youtube.com/watch?v=…" {...form.campo('video_url')} />
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Links externos</span>
                  <Button
                    variante="fantasma"
                    tamanho="sm"
                    icone={<Plus className="size-4" />}
                    onClick={() => form.definir('links', [...v.links, { tipo: 'site', titulo: '', url: '' }])}
                    disabled={v.links.length >= 10}
                  >
                    Adicionar link
                  </Button>
                </div>
                {v.links.length === 0 && <p className="rounded-md border border-dashed border-borda p-4 text-center text-sm text-suave">Nenhum link cadastrado.</p>}
                <ul className="space-y-3">
                  {v.links.map((l, i) => (
                    <motion.li key={i} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="grid gap-2 sm:grid-cols-[140px_1fr_1.4fr_auto]">
                      <select value={l.tipo} onChange={(e) => definirLink(i, 'tipo', e.target.value)} className="campo" aria-label="Tipo do link">
                        <option value="repositorio">Repositório</option>
                        <option value="site">Site</option>
                        <option value="artigo">Artigo</option>
                        <option value="video">Vídeo</option>
                        <option value="outro">Outro</option>
                      </select>
                      <input value={l.titulo} onChange={(e) => definirLink(i, 'titulo', e.target.value)} placeholder="Título" className="campo" aria-label="Título do link" />
                      <input
                        value={l.url}
                        onChange={(e) => definirLink(i, 'url', e.target.value)}
                        placeholder="https://"
                        className={`campo ${form.erros[`links[${i}].url`] ? 'campo-erro' : ''}`}
                        aria-label="URL do link"
                      />
                      <button
                        type="button"
                        onClick={() => form.definir('links', v.links.filter((_, idx) => idx !== i))}
                        className="grid size-11 place-items-center rounded-md text-suave transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Remover link"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </FormSection>

          {/* Anexos, disponíveis depois do primeiro salvamento. */}
          <FormSection titulo="Imagens e documentos" descricao="Imagens são convertidas para WebP automaticamente." icone={<UploadCloud className="size-5" />}>
            {editando ? (
              <ArquivosManager trabalhoId={Number(id)} arquivos={arquivos} aoMudar={setArquivos} />
            ) : (
              <p className="flex items-center gap-2 rounded-md border border-dashed border-borda p-5 text-sm text-suave">
                <Link2 className="size-4" /> Salve o trabalho para habilitar o envio de imagens e documentos.
              </p>
            )}
          </FormSection>
        </div>

        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          {/* Situação e destaque. */}
          <FormSection titulo="Publicação" icone={<UserRound className="size-5" />}>
            <div className="space-y-5">
              <RadioCards<Situacao>
                nome="situacao"
                colunas={1}
                rotulo="Situação"
                valor={v.situacao}
                aoMudar={(s) => form.definir('situacao', s)}
                opcoes={[
                  { valor: 'rascunho', rotulo: 'Rascunho', icone: <PencilLine className="size-4" /> },
                  { valor: 'publicado', rotulo: 'Publicado', icone: <CircleCheck className="size-4 text-emerald-500" /> },
                  { valor: 'arquivado', rotulo: 'Arquivado', icone: <Archive className="size-4 text-red-500" /> },
                ]}
              />
              <p className="text-xs text-suave">Somente trabalhos publicados aparecem na vitrine pública.</p>
              <Switch ativo={v.destaque} aoMudar={(d) => form.definir('destaque', d)} rotulo="Trabalho em destaque" descricao="Exibido na página inicial." />
            </div>
          </FormSection>

          <Button type="submit" tamanho="lg" className="w-full" carregando={salvando} icone={<Save className="size-5" />}>
            {editando ? 'Salvar alterações' : 'Cadastrar trabalho'}
          </Button>
          {editando && t?.criador && (
            <p className="text-center text-xs text-suave">
              Cadastrado por {t.criador.nome}
              {t.editor && `, última edição por ${t.editor.nome}`}
            </p>
          )}
        </div>
      </div>

      <NovoAutorModal
        aberto={modalAutor}
        aoFechar={() => setModalAutor(false)}
        cursos={cursos ?? []}
        aoCriar={(autor) => {
          apoio.setDados((atual) => {
            if (!atual) return atual
            const copia = [...atual] as typeof atual
            copia[3] = { ...copia[3], data: [...copia[3].data, autor] }
            return copia
          })
          if (v.autores.length < MAX_AUTORES) form.definir('autores', [...v.autores, autor.id])
        }}
      />
    </form>
  )
}

/** Cadastro rápido de autor sem sair do formulário do trabalho. */
// Cadastro rápido de autor sem sair do formulário.
function NovoAutorModal({
  aberto,
  aoFechar,
  cursos,
  aoCriar,
}: {
  aberto: boolean
  aoFechar: () => void
  cursos: { id: number; nome: string }[]
  aoCriar: (autor: Awaited<ReturnType<typeof adminService.autores.criar>>) => void
}) {
  const form = useForm({ nome: '', email: '', curso_id: '' }, { nome: [validar.obrigatorio('Informe o nome.'), validar.minimo(2)], email: [validar.email()] })
  const [salvando, setSalvando] = useState(false)

  // Cria o autor e o devolve para ser selecionado.
  const salvar = async () => {
    if (!form.validarTudo()) return
    setSalvando(true)
    try {
      const autor = await adminService.autores.criar({
        nome: form.valores.nome.trim(),
        email: form.valores.email.trim() || null,
        curso_id: form.valores.curso_id ? Number(form.valores.curso_id) : null,
      })
      aoCriar(autor)
      toast.success('Autor cadastrado e adicionado ao trabalho.')
      form.redefinir()
      aoFechar()
    } catch (erro) {
      form.setErros(errosDeCampo(erro))
      toast.error(mensagemDeErro(erro))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Novo autor"
      rodape={
        <>
          <Button variante="contorno" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button onClick={salvar} carregando={salvando}>
            Cadastrar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input label="Nome completo" obrigatorio {...form.campo('nome')} />
        <Input label="E-mail" type="email" {...form.campo('email')} />
        <Select label="Curso" {...form.campo('curso_id')}>
          <option value="">Não informado</option>
          {cursos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </Select>
      </div>
    </Modal>
  )
}
