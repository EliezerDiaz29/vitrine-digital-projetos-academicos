/** Entrada de várias palavras. */
import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

// Valores atuais, sugestões e limite.
interface TagInputProps {
  rotulo: string
  valores: string[]
  aoMudar: (valores: string[]) => void
  sugestoes?: string[]
  maximo?: number
  placeholder?: string
  erro?: string
}

/** Campo de etiquetas: Enter ou vírgula adicionam; Backspace remove a última. */
export function TagInput({ rotulo, valores, aoMudar, sugestoes = [], maximo = 15, placeholder = 'Digite e pressione Enter', erro }: TagInputProps) {
  const [texto, setTexto] = useState('')
  const id = useId()

  // Normaliza o termo antes de incluir.
  const adicionar = (bruto: string) => {
    const termo = bruto.trim().toLowerCase()
    if (termo.length < 2 || valores.length >= maximo) return
    // Termo repetido: apenas limpa o campo (não duplica a etiqueta).
    if (!valores.includes(termo)) aoMudar([...valores, termo])
    setTexto('')
  }

  // Atalhos de teclado.
  const aoTeclar = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      adicionar(texto)
    } else if (e.key === 'Backspace' && !texto && valores.length) {
      aoMudar(valores.slice(0, -1))
    }
  }

  // Sugestões já cadastradas que combinam com o texto.
  const filtradas = texto.trim().length >= 2 ? sugestoes.filter((s) => s.includes(texto.trim().toLowerCase()) && !valores.includes(s)).slice(0, 6) : []

  return (
    <div>
      <label htmlFor={id} className="rotulo">
        {rotulo} <span className="text-xs font-normal text-suave">({valores.length}/{maximo})</span>
      </label>
      <div className={`campo flex flex-wrap items-center gap-2 ${erro ? 'campo-erro' : ''}`}>
        <AnimatePresence initial={false}>
          {valores.map((v) => (
            <motion.span
              key={v}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="inline-flex items-center gap-1 rounded-full bg-laranja-100 py-0.5 pr-1 pl-2.5 text-xs font-semibold text-laranja-700 dark:bg-laranja-500/15 dark:text-laranja-300"
            >
              #{v}
              <button type="button" onClick={() => aoMudar(valores.filter((x) => x !== v))} className="grid size-4 place-items-center rounded-full hover:bg-laranja-200" aria-label={`Remover ${v}`}>
                <X className="size-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          id={id}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={aoTeclar}
          onBlur={() => texto && adicionar(texto)}
          placeholder={valores.length >= maximo ? 'Limite atingido' : placeholder}
          disabled={valores.length >= maximo}
          className="min-w-32 flex-1 bg-transparent outline-none"
        />
      </div>
      {filtradas.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filtradas.map((s) => (
            <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => adicionar(s)} className="rounded-full border border-dashed border-borda px-2.5 py-0.5 text-xs text-suave transition hover:border-laranja-400 hover:text-laranja-600">
              + {s}
            </button>
          ))}
        </div>
      )}
      {erro && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{erro}</p>}
    </div>
  )
}
