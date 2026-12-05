import { Link } from 'react-router-dom'
import { CalendarDays, FolderKanban, MapPin, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, EmptyState, Skeleton, Timeline } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { publicService } from '@/services/publicService'
import { formatarData, pluralizar } from '@/utils/formatters'

/** Edições anteriores e atual (RF45, RF46, RF47). */
export default function Edicoes() {
  useDocumentTitle('Edições')
  // Edições com a indicação de qual é a atual.
  const { dados, carregando, erro, recarregar } = useAsync(() => publicService.edicoes(), [])
  const atualId = dados?.meta.atualId

  return (
    <>
      <PageHeader
        migalhas={[{ rotulo: 'Edições' }]}
        titulo="Edições da Mostra"
        subtitulo="Todas as edições continuam disponíveis para consulta. Selecione uma edição para ver os trabalhos apresentados."
      />

      <section className="container-app max-w-4xl py-14">
        {carregando && !dados ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 rounded-lg" />
            ))}
          </div>
        ) : erro ? (
          <EmptyState titulo="Não foi possível carregar as edições" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />
        ) : !dados?.data.length ? (
          <EmptyState titulo="Nenhuma edição cadastrada" />
        ) : (
          // Uma entrada por edição, destacando a vigente.
          <Timeline
            itens={dados.data.map((e) => {
              const atual = e.id === atualId
              return {
                id: e.id,
                destaque: atual,
                marcador: <CalendarDays className="size-4" />,
                conteudo: (
                  <article className={`card group overflow-hidden transition hover:shadow-elevada ${atual ? 'border-laranja-300 ring-4 ring-laranja-500/10 dark:border-laranja-500/40' : ''}`}>
                    <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
                      <div className={`grid size-20 shrink-0 place-items-center rounded-lg font-display text-2xl font-extrabold text-white ${atual ? 'bg-gradient-to-br from-laranja-400 to-laranja-600' : 'bg-gradient-to-br from-senac-500 to-senac-800'}`}>
                        {e.ano}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold">{e.nome}</h2>
                          {atual && (
                            <Badge tom="laranja">
                              <Sparkles className="size-3" /> Edição atual
                            </Badge>
                          )}
                        </div>
                        {e.tema && <p className="mt-1 font-medium text-primaria">“{e.tema}”</p>}
                        {e.descricao && <p className="mt-2 text-sm text-suave">{e.descricao}</p>}
                        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-suave">
                          {e.data_inicio && (
                            <li className="flex items-center gap-1.5">
                              <CalendarDays className="size-4" />
                              {formatarData(e.data_inicio, { day: '2-digit', month: 'short' })} - {formatarData(e.data_fim, { day: '2-digit', month: 'short', year: 'numeric' })}
                            </li>
                          )}
                          {e.local && (
                            <li className="flex items-center gap-1.5">
                              <MapPin className="size-4" /> {e.local}
                            </li>
                          )}
                          <li className="flex items-center gap-1.5">
                            <FolderKanban className="size-4" /> {pluralizar(e.total ?? 0, 'trabalho publicado', 'trabalhos publicados')}
                          </li>
                        </ul>
                      </div>
                    </div>
                    {/* Atalho para a vitrine filtrada. */}
                    <Link
                      to={`/vitrine?edicao=${e.slug}`}
                      className="flex items-center justify-between border-t border-borda bg-superficie-2/50 px-6 py-3 text-sm font-semibold text-primaria transition group-hover:bg-senac-50 dark:group-hover:bg-senac-500/10"
                    >
                      Ver trabalhos desta edição
                    </Link>
                  </article>
                ),
              }
            })}
          />
        )}
      </section>
    </>
  )
}
