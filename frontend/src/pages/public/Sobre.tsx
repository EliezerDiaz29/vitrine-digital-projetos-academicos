/** Página institucional sobre a mostra. */
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Lightbulb, LockKeyhole, PenSquare, Rocket, Search, ShieldCheck, Target, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SectionHeading } from '@/components/layout/SectionHeading'
import { Accordion, Reveal, Timeline } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { config } from '@/config'

// Missão, visão e valores.
const PILARES = [
  { icone: Target, titulo: 'Missão', texto: 'Divulgar a produção acadêmica de estudantes e professores, aproximando a instituição da comunidade e do mercado de trabalho.' },
  { icone: Eye, titulo: 'Visão', texto: 'Ser a principal referência de consulta aos projetos desenvolvidos nas unidades do Senac em Santa Catarina.' },
  { icone: Lightbulb, titulo: 'Valores', texto: 'Inovação, colaboração, ética, acessibilidade e valorização do conhecimento aplicado.' },
]

// Caminho de um projeto até a vitrine.
const ETAPAS = [
  { titulo: 'Desenvolvimento', texto: 'Estudantes desenvolvem projetos integradores nas unidades curriculares, com orientação de professores.' },
  { titulo: 'Cadastro', texto: 'Editores cadastram o trabalho com resumo, autores, orientadores, imagens, vídeo e pôster em PDF.' },
  { titulo: 'Revisão e publicação', texto: 'Após revisão, o trabalho é publicado e passa a aparecer na vitrine pública.' },
  { titulo: 'Divulgação', texto: 'Visitantes pesquisam, favoritam e compartilham os projetos - inclusive via QR Code nos pôsteres.' },
]

// Tipos de usuário.
const PERFIS = [
  { icone: Search, titulo: 'Visitante', texto: 'Consulta, pesquisa e visualiza os trabalhos publicados, sem necessidade de cadastro.' },
  { icone: PenSquare, titulo: 'Editor', texto: 'Cadastra, edita, publica e atualiza os trabalhos e seus materiais.' },
  { icone: ShieldCheck, titulo: 'Administrador', texto: 'Gerencia usuários, áreas do conhecimento, edições, instituições e todos os trabalhos.' },
]

// Perguntas frequentes.
const PERGUNTAS = [
  { titulo: 'Preciso me cadastrar para ver os trabalhos?', conteudo: 'Não. A vitrine é pública: qualquer pessoa pode pesquisar e visualizar os trabalhos publicados.' },
  { titulo: 'Como encontro um trabalho específico?', conteudo: 'Na Vitrine, pesquise pelo título, nome de um autor, instituição, curso ou palavra-chave. Também é possível filtrar por área do conhecimento, edição e ano.' },
  { titulo: 'As edições anteriores continuam disponíveis?', conteudo: 'Sim. Todas as edições ficam disponíveis para consulta na página Edições ou pelo seletor de edição na Vitrine.' },
  { titulo: 'Como funcionam os favoritos?', conteudo: 'Clique no coração de um trabalho para salvá-lo. A lista fica guardada no seu próprio navegador, sem necessidade de login.' },
  { titulo: 'Como meus dados são tratados?', conteudo: 'Os dados enviados pelo formulário de contato são usados apenas para responder à sua mensagem, conforme a Lei Geral de Proteção de Dados (LGPD).' },
]

// Apresentação, etapas, perfis, perguntas e convite.
export default function Sobre() {
  useDocumentTitle('Sobre a mostra')
  return (
    <>
      <PageHeader
        migalhas={[{ rotulo: 'Sobre' }]}
        titulo={
          'Sobre a Mostra de Projetos'
        }
        subtitulo={`A Mostra de Projetos Acadêmicos da ${config.instituicao} reúne, organiza e divulga os trabalhos desenvolvidos por estudantes e professores.`}
      />

      {/* Apresentação e pilares. */}
      <section className="container-app grid items-center gap-12 py-20 lg:grid-cols-2">
        <Reveal direcao="direita">
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Conhecimento que sai da sala de aula</h2>
          <div className="mt-5 space-y-4 text-suave">
            <p>
              A cada semestre, os cursos desenvolvem projetos integradores que conectam teoria e prática em problemas reais de
              empresas, organizações e da comunidade.
            </p>
            <p>
              A vitrine digital amplia o alcance da mostra presencial: os trabalhos ficam organizados por área do conhecimento e
              edição, com resumos, imagens, vídeos, pôsteres e links, disponíveis a qualquer momento e em qualquer dispositivo.
            </p>
          </div>
          <Link to="/vitrine" className="mt-8 inline-flex items-center gap-2 font-semibold text-primaria hover:underline">
            Conhecer os trabalhos
          </Link>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {PILARES.map(({ icone: Icone, titulo, texto }, i) => (
            <Reveal key={titulo} atraso={i * 0.1} direcao="esquerda">
              <motion.div whileHover={{ x: 6 }} className="card flex gap-4 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-senac-500 to-senac-700 text-white">
                  <Icone className="size-6" />
                </span>
                <div>
                  <h3 className="font-bold">{titulo}</h3>
                  <p className="mt-1 text-sm text-suave">{texto}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Etapas e perfis. */}
      <section className="bg-gradient-to-b from-transparent via-senac-50/70 to-transparent py-20 dark:via-senac-950/40">
        <div className="container-app grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading titulo="Do projeto à vitrine" />
            <Timeline
              itens={ETAPAS.map((e, i) => ({
                id: e.titulo,
                marcador: i + 1,
                destaque: i === ETAPAS.length - 1,
                conteudo: (
                  <div className="card p-5">
                    <h3 className="font-bold">{e.titulo}</h3>
                    <p className="mt-1 text-sm text-suave">{e.texto}</p>
                  </div>
                ),
              }))}
            />
          </div>
          <div>
            <SectionHeading titulo="Quem usa a plataforma" />
            <div className="space-y-4">
              {PERFIS.map(({ icone: Icone, titulo, texto }, i) => (
                <Reveal key={titulo} atraso={i * 0.1}>
                  <div className="card flex gap-4 p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-laranja-100 text-laranja-700 dark:bg-laranja-500/15 dark:text-laranja-300">
                      <Icone className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-bold">{titulo}</h3>
                      <p className="mt-1 text-sm text-suave">{texto}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
              <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primaria hover:underline">
                <LockKeyhole className="size-4" /> Acessar a área restrita
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Perguntas frequentes. */}
      <section className="container-app max-w-4xl py-20">
        <SectionHeading centralizado titulo="Perguntas frequentes" />
        <Accordion itens={PERGUNTAS} />
      </section>

      {/* Convite para participar. */}
      <section className="container-app">
        <Reveal>
          <div className="card flex flex-col items-center gap-4 p-10 text-center">
            <span className="grid size-14 place-items-center rounded-lg bg-laranja-500 text-white shadow-lg shadow-laranja-500/30">
              <Rocket className="size-7" />
            </span>
            <h2 className="text-2xl font-extrabold">Quer participar da próxima edição?</h2>
            <p className="max-w-xl text-suave">Fale com a organização da mostra e saiba como inscrever os projetos da sua turma.</p>
            <Link
              to="/contato"
              className="inline-flex h-12 items-center gap-2 rounded-md bg-senac-700 px-6 font-semibold text-white transition hover:bg-senac-800 dark:bg-senac-500"
            >
              <Users className="size-5" /> Entrar em contato
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
