/**
 * Campo "Autor" da vitrine: filtra enquanto se digita e permite escolher
 * um ou vários autores nas sugestões.
 */
import { useId, useState } from 'react'
import { X } from 'lucide-react'
import type { AutorPublico } from '@/types'
import { contemTexto } from '@/utils/texto'

interface SeletorAutoresProps {
  autores: AutorPublico[]
  selecionados: number[]
  texto: string
  aoDigitar: (texto: string) => void
  aoMudarSelecao: (ids: number[]) => void
}

/** Entrada de texto com sugestões e os autores escolhidos em etiquetas. */
export function SeletorAutores({ autores, selecionados, texto, aoDigitar, aoMudarSelecao }: SeletorAutoresProps) {
  const [aberto, setAberto] = useState(false)
  const id = useId()
  const escolhidos = autores.filter((a) => selecionados.includes(a.id))
  const sugestoes = autores.filter((a) => !selecionados.includes(a.id) && contemTexto(a.nome, texto)).slice(0, 8)

  /** Acrescenta o autor à seleção (o texto digitado é descartado por quem chama). */
  const escolher = (autorId: number) => {
    aoMudarSelecao([...selecionados, autorId])
    setAberto(false)
  }

  return (
    // Fecha as sugestões apenas quando o foco sai do componente inteiro.
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAberto(false)}>
      <label htmlFor={id} className="rotulo">
        Autor
      </label>
      <input
        id={id}
        className="campo"
        autoComplete="off"
        placeholder={selecionados.length ? 'Adicionar outro autor' : 'Um ou mais nomes'}
        value={texto}
        onFocus={() => setAberto(true)}
        onClick={() => setAberto(true)}
        onChange={(e) => {
          aoDigitar(e.target.value)
          setAberto(true)
        }}
        onKeyDown={(e) => e.key === 'Escape' && setAberto(false)}
      />

      {aberto && sugestoes.length > 0 && (
        <ul aria-label="Sugestões de autores" className="card absolute z-30 mt-2 max-h-64 w-full min-w-60 overflow-y-auto p-1.5 !shadow-elevada">
          {sugestoes.map((autor) => (
            <li key={autor.id}>
              <button type="button" onClick={() => escolher(autor.id)} className="flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left text-sm hover:bg-superficie-2">
                <span className="truncate font-medium">{autor.nome}</span>
                <span className="shrink-0 text-xs text-suave">{autor.total}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {escolhidos.length > 0 && (
        <ul aria-label="Autores selecionados" className="mt-2 flex flex-wrap gap-1.5">
          {escolhidos.map((autor) => (
            <li key={autor.id}>
              <button
                type="button"
                onClick={() => aoMudarSelecao(selecionados.filter((v) => v !== autor.id))}
                className="inline-flex items-center gap-1 rounded-full bg-senac-700 py-1 pr-2 pl-3 text-xs font-semibold text-white dark:bg-senac-400 dark:text-senac-950"
                aria-label={`Tirar ${autor.nome} da seleção`}
              >
                {autor.nome}
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
