import type { ReactNode } from 'react'

/**
 * Agrupador de conteúdo. As entradas animadas por seção foram removidas de propósito:
 * o movimento da interface fica concentrado na estante da página inicial e nas
 * respostas às ações do usuário. A API (atraso/direcao) é mantida por compatibilidade.
 */
export function Reveal({ children, className = '' }: { children: ReactNode; atraso?: number; direcao?: string; className?: string }) {
  return <div className={className}>{children}</div>
}
