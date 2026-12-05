/// <reference types="vite/client" />

// Variáveis de ambiente disponíveis no frontend.
interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_APP_NAME: string
  readonly VITE_INSTITUICAO: string
  readonly VITE_CONTATO_EMAIL: string
  readonly VITE_CONTATO_TELEFONE: string
  readonly VITE_CONTATO_ENDERECO: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
