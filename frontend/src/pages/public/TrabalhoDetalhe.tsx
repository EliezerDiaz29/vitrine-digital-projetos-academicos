/** Página completa de um trabalho (RF19 a RF30). */
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Building2,
  CalendarDays,
  Link2,
  Eye,
  FileText,
  GraduationCap,
  Images,
  Link as LinkIcon,
  MapPin,
  PlayCircle,
  Tags,
  UserRound,
  Star, Users,
} from 'lucide-react'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { FavoriteButton } from '@/components/trabalho/FavoriteButton'
import { ShareButtons } from '@/components/trabalho/ShareButtons'
import { QrCodeCard } from '@/components/trabalho/QrCodeCard'
import { Gallery } from '@/components/trabalho/Gallery'
import { VideoEmbed } from '@/components/trabalho/VideoEmbed'
import { DocumentList } from '@/components/trabalho/DocumentList'
import { PessoaItem } from '@/components/trabalho/PessoaItem'
import { TrabalhoGrid } from '@/components/trabalho/TrabalhoGrid'
import { ContentSection } from '@/components/ui/ContentSection'
import { AreaIcon, Badge, Button, EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { publicService } from '@/services/publicService'
import { formatarData, formatarNumero, formatarTitulacao } from '@/utils/formatters'
import type { TipoLink } from '@/types'

// Nome exibido para cada tipo de link.
const ROTULO_LINK: Record<TipoLink, string> = {
  video: 'Vídeo',
  repositorio: 'Repositório',
  site: 'Site',
  artigo: 'Artigo',
  outro: 'Link',
}

// Esqueleto exibido durante o carregamento.
function CarregandoDetalhe() {
  return (
    <div className="container-app py-12" aria-busy="true">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="mt-6 h-12 w-3/4" />
      <Skeleton className="mt-3 h-12 w-1/2" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-96 rounded-lg" />
        <Skeleton className="h-96 rounded-lg" />
      </div>
    </div>
  )
}

// Busca o trabalho pelo endereço e monta as seções disponíveis.
export default function TrabalhoDetalhe() {
  const { slug = '' } = useParams()
  const { dados: t, carregando, erro, status, recarregar } = useAsync(() => publicService.trabalho(slug), [slug])
  useDocumentTitle(t?.titulo ?? (status === 404 ? 'Trabalho não encontrado' : 'Carregando trabalho'))

  // Carregamento, erro e trabalho inexistente.
  if (carregando && !t) return <CarregandoDetalhe />

  if (!t || erro) {
    return (
      <div className="container-app py-20">
        <EmptyState
          titulo={status === 404 ? 'Trabalho não encontrado' : 'Não foi possível carregar o trabalho'}
          descricao={status === 404 ? 'Este trabalho não existe ou não está disponível para consulta pública.' : (erro ?? undefined)}
          acao={
            status === 404 ? (
              <Link to="/vitrine" className="font-semibold text-primaria hover:underline">
                Voltar para a vitrine
              </Link>
            ) : (
              <Button onClick={recarregar}>Tentar novamente</Button>
            )
          }
        />
      </div>
    )
  }

  // Dados derivados usados na página.
  const capa = t.imagens[0]
  const responsavel = t.orientadores.filter((o) => o.tipo === 'responsavel')
  const colaboradores = t.orientadores.filter((o) => o.tipo !== 'responsavel')
  const links = t.links.filter((l) => l.url !== t.video_url)
  const favorito = { ...t, autores: t.autores.map(({ id, nome }) => ({ id, nome })), capa: capa ? { url: capa.url, miniatura_url: capa.miniatura_url, texto_alternativo: capa.texto_alternativo ?? t.titulo } : null }
  const local = [t.instituicao.cidade, t.instituicao.estado].filter(Boolean).join(' - ')

  return (
    <article>
      {/* Cabeçalho com a capa desfocada ao fundo */}
      <header className="relative overflow-hidden border-b border-borda">
        {capa && (
          <motion.img
            aria-hidden
            src={capa.miniatura_url}
            alt=""
            className="absolute inset-0 -z-20 size-full scale-110 object-cover blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            transition={{ duration: 1 }}
          />
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-fundo/70 via-fundo/90 to-fundo" />

        <div className="container-app py-10 md:py-14">
          <Breadcrumbs itens={[{ rotulo: 'Vitrine', para: '/vitrine' }, { rotulo: t.area.nome, para: `/vitrine?area=${t.area.slug}` }, { rotulo: t.titulo }]} />

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/vitrine?area=${t.area.slug}`}>
                <Badge cor={t.area.cor} className="py-1">
                  <AreaIcon nome={t.area.icone} className="size-3.5" /> {t.area.nome}
                </Badge>
              </Link>
              {t.subarea && <Badge tom="cinza">{t.subarea.nome}</Badge>}
              <Link to={`/vitrine?edicao=${t.edicao.slug}`}>
                <Badge tom="laranja">{t.edicao.nome}</Badge>
              </Link>
              {t.destaque && <Badge tom="laranja"><Star className="size-3.5 fill-current" aria-hidden /> Destaque</Badge>}
            </div>

            {/* RF20 - título completo */}
            <h1 className="mt-5 max-w-4xl text-3xl leading-tight font-extrabold md:text-5xl">{t.titulo}</h1>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-suave">
              <span className="flex items-center gap-1.5">
                <Users className="size-4" /> {t.autores.map((a) => a.nome).join(', ')}
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="size-4" /> {t.instituicao.nome}
              </span>
              {t.publicado_em && (
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> Publicado em {formatarData(t.publicado_em)}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Eye className="size-4" /> {formatarNumero(t.visualizacoes)} visualizações
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <FavoriteButton trabalho={favorito} variante="completo" />
              <ShareButtons titulo={t.titulo} />
            </div>
          </motion.div>
        </div>
      </header>

      <div className="container-app grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        {/* Conteúdo principal. */}
        <div className="min-w-0 space-y-12">
          {/* RF25 - resumo */}
          <ContentSection id="resumo" titulo="Resumo" icone={<BookOpen className="size-5" />}>
            <p className="text-base leading-relaxed whitespace-pre-line text-texto/90 md:text-lg">{t.resumo}</p>
          </ContentSection>

          {/* RF26 - palavras-chave */}
          {t.palavrasChave.length > 0 && (
            <ContentSection id="palavras" titulo="Palavras-chave" icone={<Tags className="size-5" />}>
              <ul className="flex flex-wrap gap-2">
                {t.palavrasChave.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/vitrine?palavra=${encodeURIComponent(p.termo)}`}
                      className="inline-block rounded-full border border-borda bg-superficie px-3.5 py-1.5 text-sm font-medium transition hover:-translate-y-0.5 hover:border-laranja-400 hover:text-laranja-600"
                    >
                      #{p.termo}
                    </Link>
                  </li>
                ))}
              </ul>
            </ContentSection>
          )}

          {/* RF27 - imagens */}
          {t.imagens.length > 0 && (
            <ContentSection id="galeria" titulo="Galeria de imagens" icone={<Images className="size-5" />}>
              <Gallery imagens={t.imagens} />
            </ContentSection>
          )}

          {/* RF28 - vídeo */}
          {t.video_url && (
            <ContentSection id="video" titulo="Vídeo de apresentação" icone={<PlayCircle className="size-5" />}>
              <VideoEmbed url={t.video_url} titulo={t.titulo} capa={capa?.url} />
            </ContentSection>
          )}

          {/* RF29 - documentos */}
          {t.documentos.length > 0 && (
            <ContentSection id="documentos" titulo="Pôster e documentos" icone={<FileText className="size-5" />}>
              <DocumentList documentos={t.documentos} />
            </ContentSection>
          )}

          {/* RF30 - links externos */}
          {links.length > 0 && (
            <ContentSection id="links" titulo="Links relacionados" icone={<LinkIcon className="size-5" />}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {links.map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group card flex items-center gap-3 p-4 transition hover:border-senac-400"
                    >
                      <span className="grid size-10 place-items-center rounded-md bg-superficie-2 text-primaria">
                        <Link2 className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold group-hover:text-primaria">{l.titulo}</span>
                        <span className="block text-xs text-suave">{ROTULO_LINK[l.tipo]}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </ContentSection>
          )}
        </div>

        {/* Informações complementares. */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {/* RF21 - autores */}
          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-2xl">
              <Users className="size-4" /> Autores ({t.autores.length})
            </h2>
            <ul className="space-y-1">
              {t.autores.map((a) => (
                <PessoaItem key={a.id} nome={a.nome} detalhe={a.curso?.nome} />
              ))}
            </ul>
          </div>

          {/* RF22 - orientadores */}
          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-2xl">
              <UserRound className="size-4" /> Orientação
            </h2>
            <ul className="space-y-1">
              {[...responsavel, ...colaboradores].map((o) => (
                <PessoaItem
                  key={o.id}
                  nome={o.nome}
                  detalhe={formatarTitulacao(o.titulacao)}
                  selo={<Badge tom={o.tipo === 'responsavel' ? 'azul' : 'cinza'}>{o.tipo === 'responsavel' ? 'Responsável' : 'Colaborador'}</Badge>}
                />
              ))}
            </ul>
          </div>

          {/* RF23 / RF24 - instituição, curso e área */}
          <div className="card space-y-4 p-5 text-sm">
            <div className="flex gap-3">
              <Building2 className="mt-0.5 size-5 shrink-0 text-laranja-500" />
              <div>
                <p className="font-semibold">{t.instituicao.nome}</p>
                {local && (
                  <p className="flex items-center gap-1 text-suave">
                    <MapPin className="size-3.5" /> {local}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <GraduationCap className="mt-0.5 size-5 shrink-0 text-laranja-500" />
              <div>
                <p className="font-semibold">{t.curso.nome}</p>
                {t.unidade_curricular && <p className="text-suave">{t.unidade_curricular}</p>}
              </div>
            </div>
            <div className="flex gap-3">
              <AreaIcon nome={t.area.icone} className="mt-0.5 size-5 shrink-0 text-laranja-500" />
              <div>
                <p className="font-semibold">{t.area.nome}</p>
                {t.subarea && <p className="text-suave">{t.subarea.nome}</p>}
              </div>
            </div>
            <div className="flex gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-laranja-500" />
              <div>
                <p className="font-semibold">{t.edicao.nome}</p>
                <p className="text-suave">Ano {t.ano}</p>
              </div>
            </div>
          </div>

          <QrCodeCard url={window.location.href} nomeArquivo={t.slug} />
        </aside>
      </div>

      {/* Sugestões da mesma área. */}
      {!!t.relacionados?.length && (
        <section className="container-app pt-4">
          <SectionHeading titulo={`Mais trabalhos de ${t.area.nome}`} />
          <TrabalhoGrid trabalhos={t.relacionados} />
        </section>
      )}
    </article>
  )
}
