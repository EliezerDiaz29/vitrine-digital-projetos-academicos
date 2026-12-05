import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, MailOpen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { Avatar, Badge, Button, ChipTabs, ConfirmDialog, EmptyState, Modal, Pagination, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { mensagemDeErro } from '@/services/api'
import type { Contato } from '@/types'
import { formatarData, pluralizar } from '@/utils/formatters'

/** Caixa de entrada das mensagens enviadas pela página de Contato. */
export default function Mensagens() {
  useDocumentTitle('Mensagens')
  // Filtro de leitura, página e mensagens em foco.
  const [filtro, setFiltro] = useState('')
  const [pagina, setPagina] = useState(1)
  const [aberta, setAberta] = useState<Contato | null>(null)
  const [excluindo, setExcluindo] = useState<Contato | null>(null)
  const { dados, carregando, setDados, recarregar } = useAsync(() => adminService.contatos.listar({ lida: filtro || undefined, page: pagina, limit: 15 }), [filtro, pagina])

  // Atualiza um item na lista sem recarregar.
  const atualizarLocal = (c: Contato) => setDados((d) => (d ? { ...d, data: d.data.map((x) => (x.id === c.id ? c : x)) } : d))

  // Abrir uma mensagem a marca como lida.
  const abrir = async (c: Contato) => {
    setAberta(c)
    if (!c.lida) {
      try {
        atualizarLocal(await adminService.contatos.marcarLida(c.id, true))
      } catch {
        /* a leitura continua disponível mesmo se a marcação falhar */
      }
    }
  }

  // Alterna entre lida e não lida.
  const alternarLida = async (c: Contato) => {
    try {
      const atualizado = await adminService.contatos.marcarLida(c.id, !c.lida)
      atualizarLocal(atualizado)
      toast.success(atualizado.lida ? 'Marcada como lida.' : 'Marcada como não lida.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    }
  }

  // Exclui a mensagem confirmada.
  const excluir = async () => {
    if (!excluindo) return
    try {
      await adminService.contatos.remover(excluindo.id)
      toast.success('Mensagem excluída.')
      setAberta(null)
      recarregar()
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setExcluindo(null)
    }
  }

  return (
    <>
      <AdminPageHeader titulo="Mensagens" descricao={dados ? pluralizar(dados.meta.total, 'mensagem', 'mensagens') : 'Mensagens recebidas pelo formulário de contato.'} />

      <div className="mb-5">
        <ChipTabs
          grupo="mensagens"
          rotuloAcessivel="Filtrar mensagens"
          ativo={filtro}
          aoMudar={(v) => {
            setFiltro(v)
            setPagina(1)
          }}
          itens={[
            { valor: '', rotulo: 'Todas', icone: <Mail className="size-4" /> },
            { valor: 'false', rotulo: 'Não lidas', icone: <Mail className="size-4" /> },
            { valor: 'true', rotulo: 'Lidas', icone: <MailOpen className="size-4" /> },
          ]}
        />
      </div>

      {carregando && !dados ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : !dados?.data.length ? (
        <EmptyState icone={<Mail className="size-8" />} titulo="Nenhuma mensagem" descricao="As mensagens enviadas pela página de contato aparecerão aqui." />
      ) : (
        <ul className="card divide-y divide-borda overflow-hidden">
          {dados.data.map((c, i) => (
            <motion.li key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <button type="button" onClick={() => abrir(c)} className={`flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-superficie-2/60 ${c.lida ? '' : 'bg-senac-50/50 dark:bg-senac-500/5'}`}>
                <Avatar nome={c.nome} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className={`truncate ${c.lida ? 'font-medium' : 'font-bold'}`}>{c.nome}</p>
                    <span className="shrink-0 text-xs text-suave">{formatarData(c.created_at, { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </div>
                  <p className={`truncate text-sm ${c.lida ? 'text-suave' : 'font-semibold'}`}>{c.assunto}</p>
                  <p className="truncate text-sm text-suave">{c.mensagem}</p>
                </div>
                {!c.lida && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-laranja-500" aria-label="Não lida" />}
              </button>
            </motion.li>
          ))}
        </ul>
      )}

      {dados && (
        <div className="mt-6">
          <Pagination pagina={dados.meta.page} totalPaginas={dados.meta.totalPages} aoMudar={setPagina} />
        </div>
      )}

      {/* Leitura completa da mensagem. */}
      <Modal
        aberto={!!aberta}
        aoFechar={() => setAberta(null)}
        titulo={aberta?.assunto ?? ''}
        largura="lg"
        rodape={
          aberta && (
            <>
              <Button variante="fantasma" icone={<Trash2 className="size-4" />} onClick={() => setExcluindo(aberta)}>
                Excluir
              </Button>
              <Button variante="contorno" icone={<MailOpen className="size-4" />} onClick={() => alternarLida(aberta).then(() => setAberta(null))}>
                Marcar como não lida
              </Button>
              <a href={`mailto:${aberta.email}?subject=${encodeURIComponent(`Re: ${aberta.assunto}`)}`}>
                <Button icone={<Mail className="size-4" />}>Responder por e-mail</Button>
              </a>
            </>
          )
        }
      >
        {aberta && (
          <div>
            <div className="mb-5 flex items-center gap-3">
              <Avatar nome={aberta.nome} tamanho="lg" />
              <div>
                <p className="font-semibold">{aberta.nome}</p>
                <p className="text-sm text-suave">{aberta.email}</p>
                <p className="text-xs text-suave">{formatarData(aberta.created_at, { dateStyle: 'full', timeStyle: 'short' })}</p>
              </div>
            </div>
            <p className="leading-relaxed whitespace-pre-line">{aberta.mensagem}</p>
            {aberta.consentimento_lgpd && (
              <Badge tom="verde" className="mt-5">
                Consentimento LGPD registrado
              </Badge>
            )}
          </div>
        )}
      </Modal>

      {/* Confirmação de exclusão. */}
      <ConfirmDialog
        aberto={!!excluindo}
        titulo="Excluir mensagem?"
        mensagem={`A mensagem de ${excluindo?.nome} será excluída permanentemente.`}
        textoConfirmar="Excluir"
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={excluir}
      />
    </>
  )
}
