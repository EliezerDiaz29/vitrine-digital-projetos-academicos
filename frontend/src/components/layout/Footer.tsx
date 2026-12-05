import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Logo } from './Logo'
import { LINKS_PUBLICOS } from './navegacao'
import { config } from '@/config'

const ANO_ATUAL = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-senac-950 text-senac-100">
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-senac-500 via-laranja-500 to-senac-500" />
      <div aria-hidden className="absolute -top-32 right-0 size-96 rounded-full bg-senac-600/20 blur-3xl" />
      <div className="container-app relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo claro />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-senac-200/80">
            Plataforma para apresentar, organizar, pesquisar e divulgar os projetos desenvolvidos por estudantes e
            professores da {config.instituicao}.
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold tracking-wider text-white uppercase">Navegação</h2>
          <ul className="space-y-2 text-sm">
            {[...LINKS_PUBLICOS, { para: '/favoritos', rotulo: 'Favoritos' }].map((link) => (
              <li key={link.para}>
                <Link to={link.para} className="text-senac-200/80 transition hover:text-laranja-400">
                  {link.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-bold tracking-wider text-white uppercase">Contato</h2>
          <ul className="space-y-3 text-sm text-senac-200/80">
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-laranja-400" />
              <span>{config.contato.email}</span>
            </li>
            {config.contato.telefone && (
              <li className="flex gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-laranja-400" />
                <span>{config.contato.telefone}</span>
              </li>
            )}
            {config.contato.endereco && (
              <li className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-laranja-400" />
                <span>{config.contato.endereco}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-app flex flex-col items-center justify-between gap-2 py-5 text-xs text-senac-200/60 sm:flex-row">
          <p>
            © {ANO_ATUAL} {config.instituicao}. Todos os direitos reservados.
          </p>
          <p>Dados pessoais tratados conforme a LGPD (Lei nº 13.709/2018).</p>
        </div>
      </div>
    </footer>
  )
}
