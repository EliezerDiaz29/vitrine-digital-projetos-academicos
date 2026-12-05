/** Configurações lidas do .env (com valores padrão seguros). */
export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3333/api/v1',
  appName: import.meta.env.VITE_APP_NAME || 'Vitrine Digital',
  instituicao: import.meta.env.VITE_INSTITUICAO || 'Faculdade Senac Joinville',
  contato: {
    email: import.meta.env.VITE_CONTATO_EMAIL || 'mostra@sc.senac.br',
    telefone: import.meta.env.VITE_CONTATO_TELEFONE || '',
    endereco: import.meta.env.VITE_CONTATO_ENDERECO || '',
  },
} as const
