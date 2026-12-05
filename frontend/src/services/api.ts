/** Cliente HTTP e tratamento de erros. */
import axios, { AxiosError } from 'axios'
import { config } from '@/config'
import type { ErroApi } from '@/types'

// Chave do token no navegador.
export const TOKEN_KEY = 'vitrine:token'

/** Instância do axios apontando para a API REST (VITE_API_URL). */
export const api = axios.create({
  baseURL: config.apiUrl,
  timeout: 20000,
})

// Anexa o token JWT (quando houver) em todas as requisições.
api.interceptors.request.use((requestConfig) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) requestConfig.headers.Authorization = `Bearer ${token}`
  return requestConfig
})

// Sessão expirada/inválida: avisa a aplicação para encerrar o login.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && url !== '/sessoes') {
      window.dispatchEvent(new CustomEvent('auth:expirada'))
    }
    return Promise.reject(error)
  },
)

/** Extrai uma mensagem amigável de qualquer erro de requisição. */
export function mensagemDeErro(error: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (axios.isAxiosError<ErroApi>(error)) {
    if (!error.response) return 'Não foi possível conectar ao servidor. Verifique sua conexão.'
    return error.response.data?.message || padrao
  }
  return padrao
}

/** Converte os erros de validação da API em { campo: mensagem }. */
export function errosDeCampo(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ErroApi>(error) && error.response?.data?.errors) {
    return Object.fromEntries(error.response.data.errors.map((e) => [e.field, e.message]))
  }
  return {}
}

/** Remove parâmetros vazios antes de enviar a query string. */
export function limparParametros<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as Partial<T>
}
