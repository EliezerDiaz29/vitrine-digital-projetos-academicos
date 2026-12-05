/**
 * Imagens da marca Vitrine Senac. Os arquivos em public/marca são versões leves,
 * recortadas e com fundo transparente, geradas a partir dos originais em public/.
 */

/** Arquivos para fundo claro e fundo escuro, com o tamanho original de cada um. */
const ARTES = {
  logo: { claro: '/marca/logo.webp', escuro: '/marca/logo-escuro.webp' },
  icone: { claro: '/marca/icone.webp', escuro: '/marca/icone-escuro.webp' },
}

interface LogoMarcaProps {
  /** "logo" traz o nome; "icone" apenas o símbolo. */
  tipo?: keyof typeof ARTES
  /** Altura em pixels; a largura acompanha a proporção. */
  altura?: number
  /** Usa sempre a versão para fundo escuro (rodapé, por exemplo). */
  fundoEscuro?: boolean
  className?: string
}

/** As imagens são decorativas: o nome acessível fica no link ou no título ao lado. */
export function LogoMarca({ tipo = 'logo', altura = 40, fundoEscuro = false, className = '' }: LogoMarcaProps) {
  const { claro, escuro } = ARTES[tipo]
  const comum = { alt: '', draggable: false, style: { height: altura }, 'aria-hidden': true } as const

  if (fundoEscuro) return <img {...comum} src={escuro} className={`w-auto ${className}`} />

  return (
    <>
      {/* Uma imagem para cada tema; o CSS mostra somente a adequada. */}
      <img {...comum} src={claro} className={`w-auto dark:hidden ${className}`} />
      <img {...comum} src={escuro} className={`hidden w-auto dark:block ${className}`} />
    </>
  )
}
