/**
 * Painéis abertos pelos cartões "Autores participantes" e "Instituições".
 * Os dados só são buscados quando a pessoa pede, o que mantém a página leve.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronRight } from 'lucide-react'
import { Button, EmptyState, SearchInput, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { publicService } from '@/services/publicService'
import { contemTexto } from '@/utils/texto'
import { pluralizar } from '@/utils/formatters'

/** Lista pesquisável de autores com seleção de um ou vários. */
export function PainelAutores() {
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.autores(), [])
  const [termo, setTermo] = useState('')
  const [escolhidos, setEscolhidos] = useState<number[]>([])
  const navigate = useNavigate()
  const lista = (dados ?? []).filter((a) => contemTexto(a.nome, termo))

  /** Marca ou desmarca um autor. */
  const alternar = (id: number) => setEscolhidos((atual) => (atual.includes(id) ? atual.filter((v) => v !== id) : [...atual, id]))

  if (erro && !dados) return <EmptyState titulo="Não foi possível carregar os autores" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput valor={termo} aoMudar={setTermo} className="flex-1" placeholder="Procurar autor" aria-label="Procurar autor" />
        <Button disabled={!escolhidos.length} onClick={() => navigate(`/vitrine?autores=${escolhidos.join(',')}`)}>
          {escolhidos.length ? `Ver trabalhos de ${pluralizar(escolhidos.length, 'autor', 'autores')}` : 'Escolha um ou mais autores'}
        </Button>
      </div>

      {carregando && !dados ? (
        <Skeleton className="mt-4 h-32" />
      ) : (
        <ul aria-label="Autores" className="mt-4 flex max-h-72 flex-wrap content-start gap-2 overflow-y-auto">
          {lista.map((autor) => {
            const marcado = escolhidos.includes(autor.id)
            return (
              <li key={autor.id}>
                <button
                  type="button"
                  aria-pressed={marcado}
                  onClick={() => alternar(autor.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                    marcado ? 'bg-senac-700 text-white dark:bg-senac-400 dark:text-senac-950' : 'bg-superficie-2 text-texto hover:bg-borda'
                  }`}
                >
                  {marcado && <Check className="size-4" aria-hidden />}
                  {autor.nome}
                  <span className="text-xs opacity-70">{autor.total}</span>
                </button>
              </li>
            )
          })}
          {!lista.length && <li className="py-4 text-sm text-suave">Nenhum autor com esse nome.</li>}
        </ul>
      )}
    </div>
  )
}

/** Lista de instituições: tocar em uma abre a vitrine já filtrada. */
export function PainelInstituicoes() {
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.instituicoes(), [])

  if (erro && !dados) return <EmptyState titulo="Não foi possível carregar as instituições" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />
  if (carregando && !dados) return <Skeleton className="h-32" />

  return (
    <ul aria-label="Instituições participantes" className="grid gap-2 sm:grid-cols-2">
      {dados?.map((i) => (
        <li key={i.id}>
          <Link to={`/vitrine?instituicao=${i.id}`} className="flex items-center justify-between gap-3 rounded-md bg-superficie-2 px-4 py-3 transition hover:bg-borda">
            <span>
              <span className="block font-semibold">{i.nome}</span>
              <span className="block text-sm text-suave">{pluralizar(i.total, 'trabalho publicado', 'trabalhos publicados')}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-suave" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
