/** Marca clicável da plataforma. */
import { Link } from 'react-router-dom'
import { config } from '@/config'
import { LogoMarca } from './LogoMarca'

/** Logo completa ou somente o ícone. Reutilizada no cabeçalho, rodapé e painel. */
export function Logo({ compacto = false, claro = false, para = '/' }: { compacto?: boolean; claro?: boolean; para?: string }) {
  return (
    <Link to={para} aria-label={`${config.appName} - página inicial`} className="inline-flex shrink-0 items-center transition hover:opacity-80">
      {/* "claro" indica texto claro, ou seja, a marca está sobre um fundo escuro. */}
      <LogoMarca tipo={compacto ? 'icone' : 'logo'} altura={claro ? 64 : compacto ? 40 : 44} fundoEscuro={claro} />
    </Link>
  )
}
