/** Seleção de vários itens, usada no cadastro de trabalhos. */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, ChevronLeft, ChevronRight, GripVertical, Search, X } from 'lucide-react'

// Uma opção da lista.
export interface OpcaoMulti {
  valor: number
  rotulo: string
  detalhe?: string
}

// Configuração do campo.
interface MultiSelectProps {
  rotulo: string
  opcoes: OpcaoMulti[]
  selecionados: number[]
  aoMudar: (valores: number[]) => void
  maximo?: number
  erro?: string
  ajuda?: ReactNode
  placeholder?: string
  /** Exibe a posição (1º, 2º...) - útil para a ordem dos autores. */
  ordenado?: boolean
  obrigatorio?: boolean
  acaoExtra?: ReactNode
}

/** Seleção múltipla pesquisável com chips, limite máximo e ordem. */
export function MultiSelect({ rotulo, opcoes, selecionados, aoMudar, maximo, erro, ajuda, placeholder = 'Pesquisar…', ordenado, obrigatorio, acaoExtra }: MultiSelectProps) {
  const [aberto, setAberto] = useState(false)
  const [busca, setBusca] = useState('')
  const container = useRef<HTMLDivElement>(null)
  const id = useId()
  const limiteAtingido = maximo !== undefined && selecionados.length >= maximo

  // Fecha a lista ao clicar fora.
  useEffect(() => {
    if (!aberto) return
    const fechar = (e: MouseEvent) => !container.current?.contains(e.target as Node) && setAberto(false)
    document.addEventListener('mousedown', fechar)
    return () => document.removeEventListener('mousedown', fechar)
  }, [aberto])

  // Filtra pelo nome ou detalhe, limitando a 50 resultados.
  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return opcoes.filter((o) => !termo || o.rotulo.toLowerCase().includes(termo) || o.detalhe?.toLowerCase().includes(termo)).slice(0, 50)
  }, [opcoes, busca])

  // Inclui ou remove, respeitando o limite.
  const alternar = (valor: number) => {
    if (selecionados.includes(valor)) aoMudar(selecionados.filter((v) => v !== valor))
    else if (!limiteAtingido) aoMudar([...selecionados, valor])
  }

  // Troca a posição de um item (ordem de autoria).
  const mover = (indice: number, passo: number) => {
    const destino = indice + passo
    if (destino < 0 || destino >= selecionados.length) return
    const copia = [...selecionados]
    ;[copia[indice], copia[destino]] = [copia[destino], copia[indice]]
    aoMudar(copia)
  }

  const nome = (v: number) => opcoes.find((o) => o.valor === v)?.rotulo ?? `#${v}`

  return (
    <div ref={container} className="relative">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span id={`${id}-rotulo`} className="text-sm font-medium">
          {rotulo}
          {obrigatorio && <span className="ml-0.5 text-laranja-600">*</span>}
          {maximo !== undefined && (
            <span className={`ml-2 text-xs ${limiteAtingido ? 'text-laranja-600' : 'text-suave'}`}>
              ({selecionados.length}/{maximo})
            </span>
          )}
        </span>
        {acaoExtra}
      </div>

      {/* Etiquetas dos itens escolhidos. */}
      {selecionados.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2" aria-label={`${rotulo} selecionados`}>
          <AnimatePresence initial={false}>
            {selecionados.map((v, i) => (
              <motion.li
                key={v}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="inline-flex items-center gap-1 rounded-full bg-senac-50 py-1 pr-1 pl-2 text-sm font-medium text-senac-800 dark:bg-senac-500/15 dark:text-senac-200"
              >
                {ordenado && (
                  <>
                    <GripVertical className="size-3.5 opacity-50" aria-hidden />
                    <span className="text-xs font-bold">{i + 1}º</span>
                  </>
                )}
                {nome(v)}
                {ordenado && selecionados.length > 1 && (
                  <span className="flex">
                    <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className="rounded px-1 text-xs disabled:opacity-30" aria-label={`Mover ${nome(v)} para cima`}>
                      <ChevronLeft className="size-3.5" aria-hidden />
                    </button>
                    <button type="button" onClick={() => mover(i, 1)} disabled={i === selecionados.length - 1} className="rounded px-1 text-xs disabled:opacity-30" aria-label={`Mover ${nome(v)} para baixo`}>
                      <ChevronRight className="size-3.5" aria-hidden />
                    </button>
                  </span>
                )}
                <button type="button" onClick={() => alternar(v)} className="grid size-5 place-items-center rounded-full hover:bg-senac-200 dark:hover:bg-senac-500/30" aria-label={`Remover ${nome(v)}`}>
                  <X className="size-3" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-labelledby={`${id}-rotulo`}
        aria-invalid={!!erro}
        className={`campo flex items-center justify-between text-left ${erro ? 'campo-erro' : ''}`}
      >
        <span className="text-suave">{limiteAtingido ? `Limite de ${maximo} atingido` : 'Selecionar…'}</span>
        <ChevronDown className={`size-4 text-suave transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>

      {/* Lista pesquisável. */}
      <AnimatePresence>
        {aberto && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="card absolute z-30 mt-2 w-full overflow-hidden p-2"
          >
            <div className="relative mb-2">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-suave" aria-hidden />
              <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={placeholder} className="campo pl-9" aria-label={`Pesquisar ${rotulo}`} />
            </div>
            <ul role="listbox" aria-multiselectable="true" className="max-h-60 overflow-y-auto">
              {filtradas.length === 0 && <li className="px-3 py-4 text-center text-sm text-suave">Nenhuma opção encontrada.</li>}
              {filtradas.map((o) => {
                const marcado = selecionados.includes(o.valor)
                const desabilitado = !marcado && limiteAtingido
                return (
                  <li key={o.valor} role="option" aria-selected={marcado} aria-disabled={desabilitado}>
                    <button
                      type="button"
                      disabled={desabilitado}
                      onClick={() => alternar(o.valor)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-superficie-2 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className={`grid size-5 shrink-0 place-items-center rounded-md border ${marcado ? 'border-senac-600 bg-senac-600 text-white' : 'border-borda'}`}>
                        {marcado && <Check className="size-3.5" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{o.rotulo}</span>
                        {o.detalhe && <span className="block truncate text-xs text-suave">{o.detalhe}</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {erro ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {erro}
        </p>
      ) : (
        ajuda && <p className="mt-1.5 text-xs text-suave">{ajuda}</p>
      )}
    </div>
  )
}
