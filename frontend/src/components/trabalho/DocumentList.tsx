/** Documentos anexados a um trabalho. */
import { useState } from 'react'
import { Eye, FileText } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import type { Arquivo } from '@/types'
import { formatarTamanho } from '@/utils/formatters'

/** Lista de documentos PDF com visualização embutida e download (RF29). */
export function DocumentList({ documentos }: { documentos: Arquivo[] }) {
  // Documento aberto no visualizador.
  const [aberto, setAberto] = useState<Arquivo | null>(null)
  if (!documentos.length) return null

  return (
    <>
      <ul className="space-y-3">
        {documentos.map((doc) => (
          <li key={doc.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-md bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300">
              <FileText className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{doc.legenda || doc.nome_original}</p>
              <p className="text-xs text-suave">
                PDF, {formatarTamanho(doc.tamanho)}, {doc.nome_original}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAberto(doc)}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-borda px-4 text-sm font-semibold transition hover:border-senac-400 hover:text-primaria"
              >
                <Eye className="size-4" /> Visualizar
              </button>
              <a
                href={doc.url}
                download={doc.nome_original}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-senac-700 px-4 text-sm font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-400 dark:text-senac-950"
              >
                Baixar PDF
              </a>
            </div>
          </li>
        ))}
      </ul>

      {/* Leitor embutido, com link de reserva para navegadores sem suporte. */}
      <Modal aberto={!!aberto} aoFechar={() => setAberto(null)} titulo={aberto?.legenda || 'Documento'} largura="xl">
        {aberto && (
          <object data={aberto.url} type="application/pdf" className="h-[70vh] w-full rounded-md" aria-label={aberto.nome_original}>
            <p className="text-sm text-suave">
              Seu navegador não exibe PDFs.{' '}
              <a href={aberto.url} className="font-semibold text-primaria underline">
                Baixe o arquivo
              </a>
              .
            </p>
          </object>
        )}
      </Modal>
    </>
  )
}
