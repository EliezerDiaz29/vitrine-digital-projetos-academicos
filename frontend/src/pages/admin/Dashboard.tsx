import { Atalho } from '@/components/admin/Atalho'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Archive, CircleCheck, Eye, FolderKanban, Mail, PencilLine, Plus, Users } from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { BarChart } from '@/components/admin/BarChart'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button, EmptyState, Skeleton, StatCard } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminService } from '@/services/adminService'
import { formatarData, formatarNumero } from '@/utils/formatters'

// Cumprimento conforme o horário.
function saudacao() {
  const hora = new Date().getHours()
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** Painel com indicadores (RF41). */
export default function Dashboard() {
  useDocumentTitle('Painel administrativo')
  const { usuario, temPapel } = useAuth()
  // Indicadores buscados ao abrir a página.
  const { dados, carregando, erro, recarregar } = useAsync(() => adminService.estatisticas(), [])
  const totais = dados?.totais

  return (
    <>
      <AdminPageHeader
        titulo={`${saudacao()}, ${usuario?.nome.split(' ')[0]}!`}
        descricao="Acompanhe os indicadores da vitrine e gerencie os trabalhos publicados."
        acoes={
          <Link to="/admin/trabalhos/novo">
            <Button icone={<Plus className="size-4" />} aria-keyshortcuts="Control+I">
              Novo trabalho <Atalho tecla="I" />
            </Button>
          </Link>
        }
      />

      {erro && !dados && <EmptyState titulo="Não foi possível carregar os indicadores" descricao={erro} acao={<Button onClick={recarregar}>Tentar novamente</Button>} />}

      {/* Cartões com os totais principais. */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {carregando && !totais ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
        ) : totais ? (
          <>
            <StatCard rotulo="Trabalhos cadastrados" valor={totais.trabalhos} icone={<FolderKanban className="size-6" />} />
            <StatCard rotulo="Publicados" valor={totais.publicados} icone={<CircleCheck className="size-6" />} tom="verde" />
            <StatCard rotulo="Rascunhos" valor={totais.rascunhos} icone={<PencilLine className="size-6" />} tom="laranja" detalhe={`${totais.arquivados} arquivados`} />
            <StatCard rotulo="Visualizações" valor={totais.visualizacoes} icone={<Eye className="size-6" />} tom="roxo" />
          </>
        ) : null}
      </div>

      {/* Gráficos e listas. */}
      {dados && (
        <div className="mt-6 grid gap-6 xl:grid-cols-3 [&>*]:min-w-0">
          <section className="card p-6 xl:col-span-2">
            <h2 className="mb-5 font-bold">Publicados por área do conhecimento</h2>
            <BarChart rotuloAcessivel="Trabalhos publicados por área" dados={dados.porArea.map((a) => ({ rotulo: a.nome, valor: a.total, cor: a.cor }))} />
          </section>

          <section className="card p-6">
            <h2 className="mb-5 font-bold">Trabalhos por edição</h2>
            <BarChart
              rotuloAcessivel="Trabalhos por edição"
              dados={dados.porEdicao.map((e) => ({
                rotulo: `${e.nome}${e.ativa ? ' (atual)' : ''}`,
                valor: e.total,
                destaque: e.ativa,
                cor: e.ativa ? 'linear-gradient(90deg, var(--color-laranja-500), var(--color-laranja-300))' : undefined,
              }))}
            />
            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-md bg-superficie-2 p-3">
                <Users className="mx-auto size-5 text-primaria" />
                <p className="mt-1 text-lg font-bold">{formatarNumero(dados.totais.autores)}</p>
                <p className="text-xs text-suave">Autores</p>
              </div>
              {temPapel('admin') ? (
                <Link to="/admin/mensagens" className="rounded-md bg-superficie-2 p-3 transition hover:bg-senac-50 dark:hover:bg-senac-500/10">
                  <Mail className="mx-auto size-5 text-laranja-500" />
                  <p className="mt-1 text-lg font-bold">{dados.totais.mensagensNaoLidas}</p>
                  <p className="text-xs text-suave">Mensagens não lidas</p>
                </Link>
              ) : (
                <div className="rounded-md bg-superficie-2 p-3">
                  <Archive className="mx-auto size-5 text-suave" />
                  <p className="mt-1 text-lg font-bold">{dados.totais.arquivados}</p>
                  <p className="text-xs text-suave">Arquivados</p>
                </div>
              )}
            </div>
          </section>

          <section className="card p-6 xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Atualizados recentemente</h2>
              <Link to="/admin/trabalhos" className="inline-flex items-center gap-1 text-sm font-semibold text-primaria hover:underline">
                Ver todos
              </Link>
            </div>
            <ul className="divide-y divide-borda">
              {dados.atualizadosRecentemente.map((t, i) => (
                <motion.li key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link to={`/admin/trabalhos/${t.id}/editar`} className="flex items-center gap-4 py-3 transition hover:opacity-80">
                    {t.capa && <img src={t.capa.miniatura_url} alt="" className="h-12 w-16 shrink-0 rounded-sm object-cover" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{t.titulo}</p>
                      <p className="text-xs text-suave">
                        {t.area.nome}, atualizado em {formatarData(t.updated_at, { dateStyle: 'short', timeStyle: 'short' })}
                      </p>
                    </div>
                    <StatusBadge situacao={t.situacao} />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 font-bold">Mais visualizados</h2>
            <ol className="space-y-3">
              {dados.maisVistos.map((t, i) => (
                <li key={t.id} className="flex items-center gap-3">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${i === 0 ? 'bg-laranja-500 text-white' : 'bg-superficie-2 text-suave'}`}>
                    {i + 1}
                  </span>
                  <Link to={`/trabalhos/${t.slug}`} target="_blank" className="min-w-0 flex-1 truncate text-sm font-medium hover:text-primaria">
                    {t.titulo}
                  </Link>
                  <span className="flex items-center gap-1 text-xs text-suave">
                    <Eye className="size-3.5" /> {formatarNumero(t.visualizacoes)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </>
  )
}
