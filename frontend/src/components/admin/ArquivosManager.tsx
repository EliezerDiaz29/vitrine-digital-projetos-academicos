/** Gerenciador dos anexos de um trabalho. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { FileDropzone } from '@/components/ui/FileDropzone'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { adminService } from '@/services/adminService'
import { mensagemDeErro } from '@/services/api'
import type { Arquivo } from '@/types'
import { formatarTamanho } from '@/utils/formatters'

// Lista atual e aviso de mudança para o formulário.
interface ArquivosManagerProps {
  trabalhoId: number
  arquivos: Arquivo[]
  aoMudar: (arquivos: Arquivo[]) => void
}

/** Upload, edição do texto alternativo/legenda e remoção de imagens e PDFs (RF39). */
export function ArquivosManager({ trabalhoId, arquivos, aoMudar }: ArquivosManagerProps) {
  // Percentual do envio e arquivo aguardando confirmação de exclusão.
  const [progresso, setProgresso] = useState<number | null>(null)
  const [removendo, setRemovendo] = useState<Arquivo | null>(null)

  // Envia os arquivos selecionados e acrescenta à lista.
  const enviar = async (selecionados: File[]) => {
    setProgresso(0)
    try {
      const novos = await adminService.trabalhos.arquivos.enviar(trabalhoId, selecionados, {}, setProgresso)
      aoMudar([...arquivos, ...novos])
      toast.success(`${novos.length} arquivo(s) enviado(s). Imagens otimizadas em WebP.`)
    } catch (erro) {
      toast.error(mensagemDeErro(erro, 'Falha no envio dos arquivos.'))
    } finally {
      setProgresso(null)
    }
  }

  // Salva legenda ou texto alternativo ao sair do campo, se mudou.
  const salvarCampo = async (arquivo: Arquivo, campo: 'legenda' | 'texto_alternativo', valor: string) => {
    if ((arquivo[campo] ?? '') === valor) return
    try {
      const atualizado = await adminService.trabalhos.arquivos.atualizar(trabalhoId, arquivo.id, { [campo]: valor })
      aoMudar(arquivos.map((a) => (a.id === arquivo.id ? { ...a, ...atualizado } : a)))
      toast.success('Arquivo atualizado.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    }
  }

  // Exclui o arquivo confirmado.
  const remover = async () => {
    if (!removendo) return
    try {
      await adminService.trabalhos.arquivos.remover(trabalhoId, removendo.id)
      aoMudar(arquivos.filter((a) => a.id !== removendo.id))
      toast.success('Arquivo removido.')
    } catch (erro) {
      toast.error(mensagemDeErro(erro))
    } finally {
      setRemovendo(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Área de envio. */}
      <FileDropzone aoSelecionar={enviar} desabilitado={progresso !== null} progresso={progresso} />

      {arquivos.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {arquivos.map((a) => (
              <motion.li key={a.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="overflow-hidden rounded-md border border-borda bg-superficie">
                <div className="relative aspect-[3/2] bg-superficie-2">
                  {a.tipo === 'imagem' ? (
                    <img src={a.miniatura_url} alt={a.texto_alternativo ?? ''} className="size-full object-cover" />
                  ) : (
                    <a href={a.url} target="_blank" rel="noopener noreferrer" className="grid size-full place-items-center text-red-500">
                      <FileText className="size-12" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setRemovendo(a)}
                    className="absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-white/90 text-red-600 shadow transition hover:bg-red-600 hover:text-white"
                    aria-label={`Remover ${a.nome_original}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-xs text-suave" title={a.nome_original}>
                    {a.nome_original}, {formatarTamanho(a.tamanho)}
                  </p>
                  <input
                    defaultValue={a.legenda ?? ''}
                    placeholder="Legenda"
                    onBlur={(e) => salvarCampo(a, 'legenda', e.target.value.trim())}
                    className="campo py-1.5 text-xs"
                    aria-label={`Legenda de ${a.nome_original}`}
                  />
                  {a.tipo === 'imagem' && (
                    <input
                      defaultValue={a.texto_alternativo ?? ''}
                      placeholder="Texto alternativo (acessibilidade)"
                      onBlur={(e) => salvarCampo(a, 'texto_alternativo', e.target.value.trim())}
                      className="campo py-1.5 text-xs"
                      aria-label={`Texto alternativo de ${a.nome_original}`}
                    />
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {/* Confirmação antes de excluir. */}
      <ConfirmDialog
        aberto={!!removendo}
        titulo="Remover arquivo?"
        mensagem={`"${removendo?.nome_original}" será removido permanentemente.`}
        textoConfirmar="Remover"
        aoCancelar={() => setRemovendo(null)}
        aoConfirmar={remover}
      />
    </div>
  )
}
