/** Título da página. */
import { useEffect } from 'react'
import { config } from '@/config'

/** Atualiza o título da aba do navegador. */
export function useDocumentTitle(titulo?: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${config.appName}` : `${config.appName} de Projetos Acadêmicos | ${config.instituicao}`
  }, [titulo])
}
